import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { GameLanguage } from '../game/i18n';
import {
  DecryptedDiviWalletSecret,
  DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE,
  DIVI_WALLET_AUTO_LOCK_MS,
  DiviBalanceSummary,
  DiviGameAddressManager,
  DiviGameSecurityManager,
  DiviGameWalletManager,
  DiviUtxo,
  EncryptedDiviWalletPayload,
  PlayerDiviDepositRecord,
  PlayerDiviTransactionRecord,
  satoshisToDivi,
} from '../divi';

export interface DiviWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: GameLanguage;
  playerId: string | null;
  playerUsername: string | null;
  playerSessionToken: string | null;
  diviWalletEnabledForUsers: boolean;
  onOpenExchangeDivi?: () => void;
}

type DiviWalletTab = 'receive' | 'send' | 'history' | 'private_key' | 'settings';

interface PlayerWalletResponseDto {
  id: string;
  player_id: string;
  public_address: string;
  derivation_path: string;
  encrypted_wallet_data: EncryptedDiviWalletPayload | null;
  wallet_status: 'active' | 'replaced';
  created_at: number;
  updated_at: number;
}

export const DiviLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    aria-hidden="true"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="diviLogoGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ff5f6d" />
        <stop offset="55%" stopColor="#d9264e" />
        <stop offset="100%" stopColor="#8b1033" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#diviLogoGrad)" stroke="#fda4af" strokeWidth="2.5" />
    <path
      d="M21 17h12.5c9.2 0 15.5 6.1 15.5 15s-6.3 15-15.5 15H21V17zm7 6.2v17.6h5.3c5.4 0 8.7-3.4 8.7-8.8s-3.3-8.8-8.7-8.8H28z"
      fill="#ffffff"
    />
    <circle cx="24.5" cy="32" r="2.6" fill="#fde047" />
  </svg>
);

const formatDiviAmount = (val: number): string => {
  if (!Number.isFinite(val)) return '0.00000000';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  });
};

const shortHash = (val: string, start = 10, end = 8): string => {
  if (!val || val.length <= start + end + 3) return val;
  return `${val.slice(0, start)}...${val.slice(-end)}`;
};

export const DiviWalletModal: React.FC<DiviWalletModalProps> = ({
  isOpen,
  onClose,
  lang,
  playerId,
  playerUsername,
  playerSessionToken,
  diviWalletEnabledForUsers,
  onOpenExchangeDivi,
}) => {
  const isEn = lang === 'en';
  const walletManagerRef = useRef<DiviGameWalletManager>(new DiviGameWalletManager());

  const [activeTab, setActiveTab] = useState<DiviWalletTab>('receive');
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Estado de red DIVI Mainnet (IronDivi)
  const [networkConnected, setNetworkConnected] = useState<boolean>(false);
  const [blockHeight, setBlockHeight] = useState<number>(0);
  const [serverEnabledForUsers, setServerEnabledForUsers] = useState<boolean>(
    diviWalletEnabledForUsers
  );

  // Datos de la wallet del jugador autenticado (sin claves en claro en el servidor)
  const [walletRecord, setWalletRecord] = useState<PlayerWalletResponseDto | null>(null);
  const [balance, setBalance] = useState<DiviBalanceSummary>({
    address: '',
    confirmedSatoshis: 0,
    confirmedDivi: 0,
    pendingSatoshis: 0,
    pendingDivi: 0,
    totalDivi: 0,
    totalReceivedDivi: 0,
    blockHeight: 0,
    connected: false,
    checkedAt: 0,
  });
  const [transactions, setTransactions] = useState<PlayerDiviTransactionRecord[]>([]);
  const [deposits, setDeposits] = useState<PlayerDiviDepositRecord[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isLockedUi, setIsLockedUi] = useState<boolean>(true);

  // Onboarding: Crear nueva wallet o Recuperar/Importar
  const [onboardingMode, setOnboardingMode] = useState<'create' | 'recover'>('create');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [recoverSecretInput, setRecoverSecretInput] = useState<string>('');
  const [isCreatingOrRecovering, setIsCreatingOrRecovering] = useState<boolean>(false);
  const [freshBackupMnemonic, setFreshBackupMnemonic] = useState<string | null>(null);
  const [backupConfirmedChecked, setBackupConfirmedChecked] = useState<boolean>(false);

  // Enviar DIVI
  const [sendRecipient, setSendRecipient] = useState<string>('');
  const [sendAmount, setSendAmount] = useState<string>('');
  const [sendCustomFee, setSendCustomFee] = useState<string>('');
  const [sendPassword, setSendPassword] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [lastSentTxid, setLastSentTxid] = useState<string | null>(null);

  // Mi Clave Privada (siempre oculta hasta re-autenticar con contraseña)
  const [revealPassword, setRevealPassword] = useState<string>('');
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  const [revealedSecret, setRevealedSecret] = useState<DecryptedDiviWalletSecret | null>(null);

  // Configuración: Reemplazar / Recuperar wallet existente
  const [replaceSecretInput, setReplaceSecretInput] = useState<string>('');
  const [replacePassword, setReplacePassword] = useState<string>('');
  const [replacePasswordConfirm, setReplacePasswordConfirm] = useState<string>('');
  const [isReplacing, setIsReplacing] = useState<boolean>(false);

  const effectiveEnabled = diviWalletEnabledForUsers && serverEnabledForUsers;

  const wipeSensitiveUiState = useCallback(() => {
    setRevealedSecret((prev) => {
      if (prev) {
        prev.wif = '';
        prev.mnemonic = null;
      }
      return null;
    });
    setRevealPassword('');
    setSendPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setRecoverSecretInput('');
    setReplaceSecretInput('');
    setReplacePassword('');
    setReplacePasswordConfirm('');
  }, []);

  // Limpiar secretos automáticamente al cerrar el modal o cambiar de pestaña
  useEffect(() => {
    if (!isOpen) {
      wipeSensitiveUiState();
      setFreshBackupMnemonic(null);
      setBackupConfirmedChecked(false);
      walletManagerRef.current.lock();
      setIsLockedUi(true);
    }
  }, [isOpen, wipeSensitiveUiState]);

  useEffect(() => {
    if (activeTab !== 'private_key' && revealedSecret) {
      setRevealedSecret(null);
      setRevealPassword('');
    }
  }, [activeTab, revealedSecret]);

  // Limpiar memoria al cambiar de jugador
  useEffect(() => {
    wipeSensitiveUiState();
    setWalletRecord(null);
    setTransactions([]);
    setDeposits([]);
    setQrDataUrl(null);
    walletManagerRef.current.lock();
    setIsLockedUi(true);
  }, [playerId, wipeSensitiveUiState]);

  // Auto-bloqueo periódico (5 minutos de inactividad)
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setInterval(() => {
      const unlocked = walletManagerRef.current.isUnlocked();
      setIsLockedUi(!unlocked);
      if (!unlocked && revealedSecret) {
        setRevealedSecret(null);
        setRevealPassword('');
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isOpen, revealedSecret]);

  // Generar QR localmente cuando hay dirección pública DIVI
  useEffect(() => {
    let cancelled = false;
    const addr = walletRecord?.public_address;
    if (!addr) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(addr, {
      width: 220,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [walletRecord?.public_address]);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (playerSessionToken) {
      headers.Authorization = `Bearer ${playerSessionToken}`;
    }
    return headers;
  }, [playerSessionToken]);

  const fetchWalletAndChainData = useCallback(
    async (silent = false) => {
      if (!isOpen) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);

      try {
        // 1. Estado de DIVI Mainnet (IronDivi)
        const statusRes = await fetch('/api/divi/status', { cache: 'no-store' });
        const statusData = await statusRes.json().catch(() => ({}));
        if (statusRes.ok && statusData.ok) {
          setNetworkConnected(Boolean(statusData.connected));
          setBlockHeight(Number(statusData.blockHeight) || 0);
          setServerEnabledForUsers(Boolean(statusData.enabledForUsers));
          if (!statusData.enabledForUsers) {
            return;
          }
        }

        if (!playerSessionToken) {
          setErrorMsg(
            isEn
              ? 'Active player session required. Please log in again.'
              : 'Se requiere sesión activa del jugador. Vuelve a iniciar sesión.'
          );
          return;
        }

        // 2. Consultar wallet exclusiva del jugador autenticado
        const walletRes = await fetch('/api/divi/wallet', {
          headers: authHeaders(),
          cache: 'no-store',
        });
        const walletData = await walletRes.json().catch(() => ({}));
        if (!walletRes.ok) {
          if (walletRes.status === 403 && walletData.error) {
            setServerEnabledForUsers(false);
          }
          setErrorMsg(
            walletData.error ||
              (isEn ? 'Could not load your DIVI wallet.' : 'No se pudo cargar tu Wallet DIVI.')
          );
          return;
        }

        const loadedWallet: PlayerWalletResponseDto | null = walletData.hasWallet
          ? walletData.wallet
          : null;
        setWalletRecord(loadedWallet);

        if (loadedWallet) {
          // 3. Balance real + Historial/Depósitos en paralelo
          const [balRes, histRes] = await Promise.all([
            fetch('/api/divi/wallet/balance', { headers: authHeaders(), cache: 'no-store' }),
            fetch('/api/divi/wallet/history', { headers: authHeaders(), cache: 'no-store' }),
          ]);
          const balData = await balRes.json().catch(() => ({}));
          if (balRes.ok && balData.ok && balData.balance) {
            setBalance(balData.balance as DiviBalanceSummary);
          }
          const histData = await histRes.json().catch(() => ({}));
          if (histRes.ok && histData.ok) {
            if (Array.isArray(histData.transactions)) {
              setTransactions(histData.transactions as PlayerDiviTransactionRecord[]);
            }
            if (Array.isArray(histData.deposits)) {
              setDeposits(histData.deposits as PlayerDiviDepositRecord[]);
            }
          }
        }
      } catch (err) {
        setErrorMsg(
          (err as Error)?.message ||
            (isEn
              ? 'Network error connecting to DIVI Mainnet.'
              : 'Error de red conectando con DIVI Mainnet.')
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders, isEn, isOpen, playerSessionToken]
  );

  useEffect(() => {
    if (isOpen) {
      void fetchWalletAndChainData(false);
    }
  }, [isOpen, fetchWalletAndChainData]);

  const handleCopy = useCallback(async (text: string, fieldKey: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      window.setTimeout(() => setCopiedField((prev) => (prev === fieldKey ? null : prev)), 2200);
    } catch {
      // ignore clipboard errors
    }
  }, []);

  const handleCreateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!playerSessionToken) {
      setErrorMsg(
        isEn ? 'Missing player session token.' : 'Falta la sesión autenticada del jugador.'
      );
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg(
        isEn
          ? 'Wallet password must be at least 6 characters.'
          : 'La contraseña de tu Wallet DIVI debe tener al menos 6 caracteres.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(
        isEn ? 'Passwords do not match.' : 'Las contraseñas no coinciden.'
      );
      return;
    }

    setIsCreatingOrRecovering(true);
    try {
      const created = await walletManagerRef.current.createNewNonCustodialWallet(newPassword);
      const payload = {
        publicAddress: created.publicAddress,
        derivationPath: created.derivationPath,
        encryptedWalletData: created.encryptedWalletData,
        allowReplace: false,
      };
      // Guardia local anti-fuga: asegura que ninguna clave privada ni semilla salga al servidor
      DiviGameSecurityManager.assertNoPrivateKeyLeak(payload);

      const res = await fetch('/api/divi/wallet/register', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            (isEn ? 'Could not register DIVI wallet.' : 'No se pudo registrar la Wallet DIVI.')
        );
      }
      setWalletRecord(data.wallet as PlayerWalletResponseDto);
      setFreshBackupMnemonic(created.localMnemonicPreview);
      setBackupConfirmedChecked(false);
      setIsLockedUi(false);
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMsg(
        isEn
          ? 'Exclusive non-custodial DIVI Mainnet wallet created locally!'
          : '¡Wallet DIVI Mainnet exclusiva y non-custodial creada localmente!'
      );
      void fetchWalletAndChainData(true);
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          (isEn ? 'Failed to generate DIVI wallet.' : 'Error al generar la Wallet DIVI.')
      );
    } finally {
      setIsCreatingOrRecovering(false);
    }
  };

  const handleRecoverWallet = async (e: React.FormEvent, allowReplace: boolean) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const secretIn = allowReplace ? replaceSecretInput : recoverSecretInput;
    const passIn = allowReplace ? replacePassword : newPassword;
    const passConfirmIn = allowReplace ? replacePasswordConfirm : confirmPassword;

    if (!playerSessionToken) {
      setErrorMsg(
        isEn ? 'Missing player session token.' : 'Falta la sesión autenticada del jugador.'
      );
      return;
    }
    if (!secretIn.trim()) {
      setErrorMsg(
        isEn
          ? 'Enter your BIP39 seed phrase or DIVI Mainnet WIF private key.'
          : 'Ingresa tu frase semilla BIP39 o clave privada WIF de DIVI Mainnet.'
      );
      return;
    }
    if (passIn.length < 6) {
      setErrorMsg(
        isEn
          ? 'Wallet password must be at least 6 characters.'
          : 'La contraseña de cifrado local debe tener al menos 6 caracteres.'
      );
      return;
    }
    if (passIn !== passConfirmIn) {
      setErrorMsg(isEn ? 'Passwords do not match.' : 'Las contraseñas no coinciden.');
      return;
    }

    if (allowReplace) setIsReplacing(true);
    else setIsCreatingOrRecovering(true);

    try {
      const recovered = await walletManagerRef.current.recoverNonCustodialWallet({
        mnemonicOrWif: secretIn.trim(),
        walletPassword: passIn,
      });
      const payload = {
        publicAddress: recovered.publicAddress,
        derivationPath: recovered.derivationPath,
        encryptedWalletData: recovered.encryptedWalletData,
        allowReplace,
      };
      DiviGameSecurityManager.assertNoPrivateKeyLeak(payload);

      const res = await fetch('/api/divi/wallet/register', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            (isEn ? 'Could not import DIVI wallet.' : 'No se pudo importar la Wallet DIVI.')
        );
      }
      setWalletRecord(data.wallet as PlayerWalletResponseDto);
      setIsLockedUi(false);
      setRecoverSecretInput('');
      setReplaceSecretInput('');
      setNewPassword('');
      setConfirmPassword('');
      setReplacePassword('');
      setReplacePasswordConfirm('');
      setSuccessMsg(
        isEn
          ? `DIVI Mainnet wallet restored locally (${shortHash(recovered.publicAddress)}).`
          : `Wallet DIVI Mainnet recuperada localmente (${shortHash(recovered.publicAddress)}).`
      );
      setActiveTab('receive');
      void fetchWalletAndChainData(true);
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          (isEn ? 'Invalid seed phrase or WIF key.' : 'Frase semilla o clave privada WIF inválida.')
      );
    } finally {
      setIsReplacing(false);
      setIsCreatingOrRecovering(false);
    }
  };

  // Validación en vivo de dirección destino para Enviar DIVI
  const recipientValidation = useMemo(() => {
    const trimmed = sendRecipient.trim();
    if (!trimmed) return null;
    return DiviGameAddressManager.validateDiviMainnetAddress(trimmed);
  }, [sendRecipient]);

  const parsedSendAmount = useMemo(() => {
    const num = Number(sendAmount);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }, [sendAmount]);

  const estimatedFeeDivi = useMemo(() => {
    const custom = Number(sendCustomFee);
    if (sendCustomFee.trim() && Number.isFinite(custom) && custom > 0) {
      return custom;
    }
    // Estimación conservadora para 1-2 inputs P2PKH + 2 outputs (~260 bytes)
    const approxSat = Math.max(10000, 260 * DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE);
    return satoshisToDivi(approxSat);
  }, [sendCustomFee]);

  const remainingBalancePreview = useMemo(() => {
    return Math.max(0, Number((balance.confirmedDivi - parsedSendAmount - estimatedFeeDivi).toFixed(8)));
  }, [balance.confirmedDivi, estimatedFeeDivi, parsedSendAmount]);

  const handleSendDivi = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLastSentTxid(null);

    if (!walletRecord || !walletRecord.encrypted_wallet_data) {
      setErrorMsg(
        isEn
          ? 'Encrypted local vault not found for this wallet.'
          : 'No se encontró la bóveda cifrada local de esta wallet.'
      );
      return;
    }
    const recipCheck = DiviGameAddressManager.validateDiviMainnetAddress(sendRecipient.trim());
    if (!recipCheck.valid) {
      setErrorMsg(
        recipCheck.error ||
          (isEn ? 'Invalid DIVI Mainnet destination address.' : 'Dirección destino DIVI Mainnet inválida.')
      );
      return;
    }
    if (parsedSendAmount <= 0) {
      setErrorMsg(isEn ? 'Enter a valid DIVI amount.' : 'Ingresa una cantidad válida de DIVI.');
      return;
    }
    if (parsedSendAmount + estimatedFeeDivi > balance.confirmedDivi + 1e-8) {
      setErrorMsg(
        isEn
          ? 'Insufficient confirmed DIVI balance (including network fee).'
          : 'Saldo confirmado de DIVI insuficiente (incluyendo comisión de red).'
      );
      return;
    }
    if (!sendPassword) {
      setErrorMsg(
        isEn
          ? 'Enter your DIVI wallet password to sign locally.'
          : 'Ingresa la contraseña de tu Wallet DIVI para firmar localmente.'
      );
      return;
    }

    setIsSending(true);
    try {
      // 1. Obtener UTXOs confirmados desde DIVI Mainnet
      const utxoRes = await fetch('/api/divi/wallet/utxos', {
        headers: authHeaders(),
        cache: 'no-store',
      });
      const utxoData = await utxoRes.json().catch(() => ({}));
      if (!utxoRes.ok || !utxoData.ok) {
        throw new Error(
          utxoData.error ||
            (isEn ? 'Could not fetch spendable UTXOs.' : 'No se pudieron obtener los UTXOs gastables.')
        );
      }
      const utxos = (utxoData.utxos || []) as DiviUtxo[];
      if (utxos.length === 0) {
        throw new Error(
          isEn
            ? 'No confirmed UTXOs available yet. Wait for at least 1 block confirmation.'
            : 'Aún no tienes UTXOs confirmados disponibles. Espera al menos 1 confirmación de bloque.'
        );
      }

      // 2. Construir y firmar transacción 100% localmente en el navegador
      const customFeeNum = Number(sendCustomFee);
      const signed = await walletManagerRef.current.buildAndSignLocalSendTransaction({
        encryptedWalletData: walletRecord.encrypted_wallet_data,
        walletPassword: sendPassword,
        senderAddress: walletRecord.public_address,
        recipientAddress: sendRecipient.trim(),
        amountDivi: parsedSendAmount,
        utxos,
        customFeeDivi:
          sendCustomFee.trim() && Number.isFinite(customFeeNum) && customFeeNum > 0
            ? customFeeNum
            : undefined,
      });

      // 3. Transmitir ÚNICAMENTE rawTxHex firmado (nunca clave privada ni contraseña)
      const broadcastPayload = {
        rawTxHex: signed.rawTxHex,
        recipientAddress: sendRecipient.trim(),
        amountDivi: parsedSendAmount,
        networkFeeDivi: satoshisToDivi(signed.feeSatoshis),
        spentOutpoints: signed.spentOutpoints,
        transactionType: 'send',
      };
      DiviGameSecurityManager.assertNoPrivateKeyLeak(broadcastPayload);

      const broadcastRes = await fetch('/api/divi/wallet/broadcast', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(broadcastPayload),
      });
      const broadcastData = await broadcastRes.json().catch(() => ({}));
      if (!broadcastRes.ok || !broadcastData.ok) {
        throw new Error(
          broadcastData.error ||
            (isEn
              ? 'DIVI Mainnet rejected the transaction.'
              : 'La red DIVI Mainnet rechazó la transacción.')
        );
      }

      setLastSentTxid(broadcastData.txid);
      setSendAmount('');
      setSendRecipient('');
      setSendCustomFee('');
      setSendPassword('');
      setIsLockedUi(false);
      setSuccessMsg(
        isEn
          ? `Transaction signed locally and broadcast to DIVI Mainnet! TXID: ${shortHash(broadcastData.txid)}`
          : `¡Transacción firmada localmente y transmitida a DIVI Mainnet! TXID: ${shortHash(broadcastData.txid)}`
      );
      void fetchWalletAndChainData(true);
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          (isEn ? 'Failed to sign or broadcast transaction.' : 'No se pudo firmar o enviar la transacción.')
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleRevealPrivateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!walletRecord?.encrypted_wallet_data) {
      setErrorMsg(
        isEn
          ? 'No encrypted vault available for this wallet.'
          : 'No hay bóveda cifrada disponible para esta wallet.'
      );
      return;
    }
    if (!revealPassword) {
      setErrorMsg(
        isEn
          ? 'Enter your DIVI wallet password to reveal your private key.'
          : 'Ingresa la contraseña de tu Wallet DIVI para revelar tu clave privada.'
      );
      return;
    }
    setIsRevealing(true);
    try {
      const secret = await walletManagerRef.current.revealPrivateMaterialLocally(
        walletRecord.encrypted_wallet_data,
        revealPassword
      );
      setRevealedSecret(secret);
      setRevealPassword('');
      setIsLockedUi(false);
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          (isEn ? 'Incorrect wallet password.' : 'Contraseña de wallet incorrecta.')
      );
    } finally {
      setIsRevealing(false);
    }
  };

  const handleExportEncryptedBackup = () => {
    if (!walletRecord?.encrypted_wallet_data) return;
    const backupObj = {
      format: 'divi-mainnet-non-custodial-e2ee-v1',
      network: 'DIVI Mainnet',
      exportedAt: new Date().toISOString(),
      publicAddress: walletRecord.public_address,
      derivationPath: walletRecord.derivation_path,
      encryptedWalletData: walletRecord.encrypted_wallet_data,
    };
    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `divi-mainnet-backup-${walletRecord.public_address.slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSuccessMsg(
      isEn
        ? 'Encrypted backup JSON downloaded safely.'
        : 'Respaldo cifrado JSON descargado de forma segura.'
    );
  };

  const handleManualLock = () => {
    walletManagerRef.current.lock();
    wipeSensitiveUiState();
    setIsLockedUi(true);
    setSuccessMsg(
      isEn
        ? 'Wallet locked and sensitive memory cleared.'
        : 'Wallet bloqueada y memoria sensible limpiada.'
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className="scrollbar-divi fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="WALLET DIVI"
      data-testid="divi-wallet-modal"
    >
      <div className="w-full max-w-3xl rounded-3xl bg-gradient-to-b from-[#0b1329] via-[#080f21] to-[#050915] border-2 border-rose-400/50 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Principal */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#240b18] via-[#131936] to-[#0b1329] border-b border-rose-400/30 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <DiviLogoIcon className="w-9 h-9 shrink-0 drop-shadow-[0_0_12px_rgba(244,63,94,0.65)]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black tracking-wide text-white uppercase">
                  WALLET DIVI
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-200 border border-rose-400/40">
                  DIVI Mainnet
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    networkConnected
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                      : 'bg-amber-500/15 text-amber-200 border-amber-400/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      networkConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  {networkConnected
                    ? `IronDivi #${blockHeight.toLocaleString()}`
                    : isEn
                    ? 'Connecting...'
                    : 'Conectando...'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                {isEn
                  ? `Non-Custodial Exclusive Wallet · Commander ${playerUsername || 'Player'}`
                  : `Wallet Non-Custodial Exclusiva · Comandante ${playerUsername || 'Jugador'}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {walletRecord && (
              <button
                type="button"
                onClick={() => void fetchWalletAndChainData(true)}
                disabled={refreshing}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-sky-200 text-xs font-bold border border-sky-400/30 cursor-pointer disabled:opacity-50"
                title={isEn ? 'Refresh DIVI Mainnet data' : 'Actualizar datos de DIVI Mainnet'}
              >
                {refreshing ? '⟳ ...' : isEn ? '⟳ Sync' : '⟳ Sincronizar'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                wipeSensitiveUiState();
                walletManagerRef.current.lock();
                onClose();
              }}
              data-testid="divi-wallet-close-btn"
              className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-extrabold border border-rose-300/40 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Contenido Scrollable */}
        <div className="scrollbar-divi p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {!effectiveEnabled ? (
            <div
              data-testid="divi-wallet-disabled-banner"
              className="p-6 rounded-2xl bg-slate-900/90 border border-amber-400/40 text-center space-y-3"
            >
              <div className="flex justify-center">
                <DiviLogoIcon className="w-14 h-14 opacity-70" />
              </div>
              <h3 className="text-base font-extrabold text-amber-200">
                {isEn
                  ? 'DIVI Mainnet Wallet Currently Inactive'
                  : 'Wallet DIVI Mainnet Desactivada Temporalmente'}
              </h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                {isEn
                  ? 'The administrator has not enabled the internal DIVI Mainnet wallet and DIVI Exchange yet. Once activated from the Admin panel, you will be able to create your exclusive non-custodial DIVI wallet here.'
                  : 'El administrador todavía no ha activado la Wallet interna de DIVI Mainnet ni el Exchange con DIVI. En cuanto sea activada desde el panel de Administración, podrás crear aquí tu wallet exclusiva non-custodial.'}
              </p>
            </div>
          ) : loading ? (
            <div className="py-14 text-center space-y-2">
              <div className="inline-block w-8 h-8 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" />
              <p className="text-xs font-semibold text-slate-300">
                {isEn
                  ? 'Connecting to DIVI Mainnet (IronDivi)...'
                  : 'Conectando con DIVI Mainnet (IronDivi)...'}
              </p>
            </div>
          ) : (
            <>
              {errorMsg && (
                <div
                  role="alert"
                  data-testid="divi-wallet-error-banner"
                  className="p-3 rounded-xl bg-rose-950/90 border border-rose-400/60 text-xs text-rose-200 font-semibold"
                >
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  data-testid="divi-wallet-success-banner"
                  className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-xs text-emerald-200 font-semibold"
                >
                  {successMsg}
                </div>
              )}

              {/* Paso obligatorio de respaldo local tras crear wallet nueva */}
              {freshBackupMnemonic && (
                <div
                  data-testid="divi-wallet-seed-backup-card"
                  className="p-4 sm:p-5 rounded-2xl bg-amber-950/60 border-2 border-amber-400/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black uppercase tracking-wide text-amber-200">
                      {isEn
                        ? '⚠ Save Your 12-Word Recovery Phrase Now'
                        : '⚠ Guarda Tu Frase Semilla de 12 Palabras Ahora'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleCopy(freshBackupMnemonic, 'fresh_seed')}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-100 text-[11px] font-bold border border-amber-300/50 cursor-pointer"
                    >
                      {copiedField === 'fresh_seed'
                        ? isEn
                          ? '✓ Copied'
                          : '✓ Copiada'
                        : isEn
                        ? 'Copy Phrase'
                        : 'Copiar Frase'}
                    </button>
                  </div>
                  <p className="text-xs text-amber-100/90 leading-relaxed">
                    {isEn
                      ? 'Your wallet is 100% NON-CUSTODIAL. Neither the game server nor the administrator has access to this phrase or your private key. Write it down offline — it is the only way to recover your DIVI if you forget your wallet password.'
                      : 'Tu wallet es 100% NON-CUSTODIAL. Ni el servidor del juego ni el administrador tienen acceso a esta frase ni a tu clave privada. Anótala en un lugar seguro: es la única forma de recuperar tus DIVI si olvidas tu contraseña.'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {freshBackupMnemonic.split(' ').map((word, idx) => (
                      <div
                        key={`${idx}-${word}`}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/35 font-mono text-xs text-amber-100 flex items-center gap-2"
                      >
                        <span className="text-[10px] text-amber-400/80 font-bold w-4">
                          {idx + 1}.
                        </span>
                        <span className="font-bold">{word}</span>
                      </div>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-xs text-amber-100 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={backupConfirmedChecked}
                      onChange={(e) => setBackupConfirmedChecked(e.target.checked)}
                      className="rounded border-amber-400 accent-amber-500"
                    />
                    <span>
                      {isEn
                        ? 'I have safely saved my 12-word recovery phrase offline.'
                        : 'He guardado mi frase semilla de 12 palabras en un lugar seguro.'}
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={!backupConfirmedChecked}
                    onClick={() => {
                      setFreshBackupMnemonic(null);
                      setBackupConfirmedChecked(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wide cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isEn
                      ? 'Continue to My DIVI Wallet'
                      : 'Continuar a Mi Wallet DIVI'}
                  </button>
                </div>
              )}

              {/* Onboarding cuando el jugador todavía no tiene wallet DIVI */}
              {!walletRecord ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-900/90 border border-slate-700/80">
                    <button
                      type="button"
                      onClick={() => {
                        setOnboardingMode('create');
                        setErrorMsg(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        onboardingMode === 'create'
                          ? 'bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isEn ? 'Create New DIVI Wallet' : 'Crear Nueva Wallet DIVI'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOnboardingMode('recover');
                        setErrorMsg(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        onboardingMode === 'recover'
                          ? 'bg-gradient-to-b from-sky-500 to-indigo-700 text-white shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isEn ? 'Recover / Import Wallet' : 'Recuperar / Importar Wallet'}
                    </button>
                  </div>

                  {onboardingMode === 'create' ? (
                    <form
                      onSubmit={handleCreateWallet}
                      className="p-5 rounded-2xl bg-slate-900/85 border border-rose-400/35 space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-white">
                          {isEn
                            ? 'Generate Exclusive DIVI Mainnet Wallet (Non-Custodial)'
                            : 'Generar Wallet Exclusiva DIVI Mainnet (Non-Custodial)'}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {isEn
                            ? 'Your private key and 12-word phrase are generated 100% locally in your browser and encrypted with AES-256-GCM using your personal wallet password. The server never sees your private key.'
                            : 'Tu clave privada y frase semilla de 12 palabras se generan 100% localmente en tu navegador y se cifran con AES-256-GCM usando tu contraseña personal de wallet. El servidor jamás recibe tu clave privada.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            {isEn ? 'Wallet Password (min 6 chars)' : 'Contraseña de Wallet (mín. 6 caracteres)'}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            data-testid="divi-create-password-input"
                            placeholder="••••••••"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-400"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            {isEn ? 'Confirm Wallet Password' : 'Confirmar Contraseña'}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            data-testid="divi-create-password-confirm-input"
                            placeholder="••••••••"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-400"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isCreatingOrRecovering}
                        data-testid="divi-create-wallet-submit-btn"
                        className="w-full py-3 rounded-xl bg-gradient-to-b from-rose-500 via-rose-600 to-rose-800 hover:from-rose-400 hover:to-rose-700 text-white font-black text-xs uppercase tracking-wider border-t border-rose-300/60 border-b-[4px] border-b-rose-950 shadow-lg cursor-pointer disabled:opacity-50"
                      >
                        {isCreatingOrRecovering
                          ? isEn
                            ? 'Generating Cryptographic Keys Locally...'
                            : 'Generando Claves Criptográficas Localmente...'
                          : isEn
                          ? 'Create My Exclusive DIVI Mainnet Wallet'
                          : 'Crear Mi Wallet Exclusiva DIVI Mainnet'}
                      </button>
                    </form>
                  ) : (
                    <form
                      onSubmit={(e) => void handleRecoverWallet(e, false)}
                      className="p-5 rounded-2xl bg-slate-900/85 border border-sky-400/35 space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-white">
                          {isEn
                            ? 'Recover Existing DIVI Mainnet Wallet'
                            : 'Recuperar Wallet DIVI Mainnet Existente'}
                        </h3>
                        <p className="text-xs text-slate-300">
                          {isEn
                            ? 'Paste your 12/24-word BIP39 recovery phrase or DIVI Mainnet WIF private key. Derivation & encryption happen 100% locally.'
                            : 'Ingresa tu frase semilla BIP39 (12/24 palabras) o tu clave privada WIF de DIVI Mainnet. La derivación y el cifrado ocurren 100% localmente.'}
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">
                          {isEn ? 'BIP39 Seed Phrase or DIVI Mainnet WIF' : 'Frase Semilla BIP39 o Clave Privada WIF'}
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={recoverSecretInput}
                          onChange={(e) => setRecoverSecretInput(e.target.value)}
                          placeholder={
                            isEn
                              ? 'word1 word2 word3 ... OR Y...'
                              : 'palabra1 palabra2 palabra3 ... O clave WIF Y...'
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            {isEn ? 'New Local Password (min 6 chars)' : 'Nueva Contraseña Local (mín. 6)'}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            {isEn ? 'Confirm Local Password' : 'Confirmar Contraseña'}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isCreatingOrRecovering}
                        className="w-full py-3 rounded-xl bg-gradient-to-b from-sky-500 to-indigo-700 hover:from-sky-400 hover:to-indigo-600 text-white font-black text-xs uppercase tracking-wider border-b-[4px] border-b-indigo-950 cursor-pointer disabled:opacity-50"
                      >
                        {isCreatingOrRecovering
                          ? isEn
                            ? 'Importing Locally...'
                            : 'Importando Localmente...'
                          : isEn
                          ? 'Restore Wallet Locally'
                          : 'Recuperar Wallet Localmente'}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                /* DASHBOARD PRINCIPAL DE LA WALLET DIVI */
                <div className="space-y-4">
                  {/* Tarjeta de Balance DIVI (claramente separado de monedas internas del juego) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#1d0c1c] via-[#101835] to-[#081024] border border-rose-400/40 shadow-inner space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                          {isEn
                            ? 'Real On-Chain Balance · DIVI Mainnet (Independent from Block/Crystals)'
                            : 'Balance Real On-Chain · DIVI Mainnet (Independiente de Block/Cristales)'}
                        </div>
                        <div
                          data-testid="divi-wallet-total-balance"
                          className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5 flex items-baseline gap-2"
                        >
                          <span>{formatDiviAmount(balance.totalDivi)}</span>
                          <span className="text-sm font-extrabold text-rose-300">DIVI</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                            isLockedUi
                              ? 'bg-slate-900/90 text-slate-300 border-slate-700'
                              : 'bg-emerald-950/80 text-emerald-300 border-emerald-400/40'
                          }`}
                        >
                          {isLockedUi
                            ? isEn
                              ? '🔒 Vault Locked'
                              : '🔒 Bóveda Bloqueada'
                            : isEn
                            ? '🔓 Active Session (5m auto-lock)'
                            : '🔓 Sesión Activa (auto-bloqueo 5m)'}
                        </span>
                        {onOpenExchangeDivi && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenExchangeDivi();
                            }}
                            className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                          >
                            {isEn ? 'DIVI ⇄ Block Exchange' : 'Exchange DIVI ⇄ Block'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-2.5 rounded-xl bg-slate-950/75 border border-emerald-400/25">
                        <div className="text-[10px] font-bold uppercase text-emerald-300">
                          {isEn ? 'Confirmed Balance' : 'Balance Confirmado'}
                        </div>
                        <div
                          data-testid="divi-wallet-confirmed-balance"
                          className="text-sm font-extrabold font-mono text-white"
                        >
                          {formatDiviAmount(balance.confirmedDivi)} DIVI
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950/75 border border-amber-400/25">
                        <div className="text-[10px] font-bold uppercase text-amber-300">
                          {isEn ? 'Pending Balance (0-conf)' : 'Balance Pendiente (0-conf)'}
                        </div>
                        <div
                          data-testid="divi-wallet-pending-balance"
                          className="text-sm font-extrabold font-mono text-amber-200"
                        >
                          {formatDiviAmount(balance.pendingDivi)} DIVI
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          {isEn ? 'Your Exclusive DIVI Mainnet Address' : 'Tu Dirección Exclusiva DIVI Mainnet'}
                        </div>
                        <div
                          data-testid="divi-wallet-public-address"
                          className="text-xs sm:text-sm font-mono font-bold text-sky-200 truncate"
                        >
                          {walletRecord.public_address}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(walletRecord.public_address, 'header_addr')}
                        className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 text-xs font-extrabold border border-sky-400/40 shrink-0 cursor-pointer"
                      >
                        {copiedField === 'header_addr'
                          ? isEn
                            ? '✓ Copied'
                            : '✓ Copiada'
                          : isEn
                          ? 'Copy'
                          : 'Copiar'}
                      </button>
                    </div>
                  </div>

                  {/* Barra de Navegación de 5 Botones */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: 'receive', labelEs: 'RECIBIR', labelEn: 'RECEIVE' },
                        { id: 'send', labelEs: 'ENVIAR', labelEn: 'SEND' },
                        { id: 'history', labelEs: 'HISTORIAL', labelEn: 'HISTORY' },
                        { id: 'private_key', labelEs: 'MI CLAVE PRIVADA', labelEn: 'PRIVATE KEY' },
                        { id: 'settings', labelEs: 'CONFIGURACIÓN', labelEn: 'SETTINGS' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        data-testid={`divi-tab-${tab.id}`}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                        }}
                        className={`py-2 px-2 rounded-xl text-[11px] font-black tracking-wide transition-all cursor-pointer border ${
                          activeTab === tab.id
                            ? tab.id === 'private_key'
                              ? 'bg-rose-600 text-white border-rose-300 shadow'
                              : 'bg-sky-500 text-slate-950 border-sky-200 shadow'
                            : 'bg-slate-900/90 text-slate-300 border-slate-700/80 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        {isEn ? tab.labelEn : tab.labelEs}
                      </button>
                    ))}
                  </div>

                  {/* TAB 1: RECIBIR DIVI */}
                  {activeTab === 'receive' && (
                    <div
                      data-testid="divi-panel-receive"
                      className="p-4 sm:p-5 rounded-2xl bg-slate-900/85 border border-sky-400/30 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-center">
                        <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white shadow-inner mx-auto">
                          {qrDataUrl ? (
                            <img
                              src={qrDataUrl}
                              alt="DIVI Mainnet QR"
                              className="w-40 h-40 object-contain"
                            />
                          ) : (
                            <div className="w-40 h-40 flex items-center justify-center text-xs text-slate-500">
                              QR...
                            </div>
                          )}
                          <span className="text-[10px] font-black text-slate-800 mt-1">
                            DIVI MAINNET ONLY
                          </span>
                        </div>

                        <div className="space-y-3">
                          <h3 className="text-sm font-black text-white uppercase">
                            {isEn ? 'Receive Native DIVI' : 'Recibir DIVI Nativo'}
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {isEn
                              ? 'Send ONLY native DIVI on DIVI Mainnet to this exclusive address. Deposits are automatically detected on-chain and credited once confirmed (1+ block confirmations).'
                              : 'Envía ÚNICAMENTE DIVI nativo por la red DIVI Mainnet a esta dirección exclusiva. Los depósitos se detectan automáticamente en blockchain y se confirman al alcanzar 1+ confirmaciones.'}
                          </p>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 font-mono text-xs text-sky-200 break-all">
                            {walletRecord.public_address}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(walletRecord.public_address, 'receive_addr')
                              }
                              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                            >
                              {copiedField === 'receive_addr'
                                ? isEn
                                  ? '✓ Address Copied'
                                  : '✓ Dirección Copiada'
                                : isEn
                                ? 'Copy Address'
                                : 'Copiar Dirección'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void fetchWalletAndChainData(true)}
                              disabled={refreshing}
                              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-600 cursor-pointer disabled:opacity-50"
                            >
                              {refreshing
                                ? isEn
                                  ? 'Checking...'
                                  : 'Verificando...'
                                : isEn
                                ? 'Check Deposits'
                                : 'Verificar Depósitos'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Historial de Depósitos Verificados */}
                      <div className="pt-3 border-t border-slate-800 space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                          {isEn ? 'Detected Deposits' : 'Historial de Depósitos'}
                        </h4>
                        {deposits.length === 0 ? (
                          <p className="text-xs text-slate-400 py-2">
                            {isEn
                              ? 'No DIVI deposits detected yet for your address.'
                              : 'Todavía no se registran depósitos de DIVI en tu dirección.'}
                          </p>
                        ) : (
                          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {deposits.map((dep) => (
                              <div
                                key={dep.id}
                                className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <div className="space-y-0.5">
                                  <div className="font-mono font-bold text-emerald-300">
                                    +{formatDiviAmount(dep.amount)} DIVI
                                  </div>
                                  <div className="text-[10px] font-mono text-slate-400">
                                    TX: {shortHash(dep.txid)} (vout #{dep.output_index})
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                      dep.status === 'confirmed'
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                        : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                                    }`}
                                  >
                                    {dep.status === 'confirmed'
                                      ? `${dep.confirmations} conf.`
                                      : isEn
                                      ? 'Pending (0 conf)'
                                      : 'Pendiente (0 conf)'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: ENVIAR DIVI */}
                  {activeTab === 'send' && (
                    <form
                      onSubmit={handleSendDivi}
                      data-testid="divi-panel-send"
                      className="p-4 sm:p-5 rounded-2xl bg-slate-900/85 border border-rose-400/30 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-black text-white uppercase">
                          {isEn ? 'Send DIVI (Local Non-Custodial Signing)' : 'Enviar DIVI (Firma Local Non-Custodial)'}
                        </h3>
                        <span className="text-[11px] font-mono text-emerald-300 font-bold">
                          {isEn ? 'Available:' : 'Disponible:'} {formatDiviAmount(balance.confirmedDivi)} DIVI
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">
                          {isEn ? 'Destination Address (DIVI Mainnet D...)' : 'Dirección de Destino (DIVI Mainnet D...)'}
                        </label>
                        <input
                          type="text"
                          required
                          value={sendRecipient}
                          onChange={(e) => setSendRecipient(e.target.value)}
                          data-testid="divi-send-recipient-input"
                          placeholder="D..."
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-rose-400"
                        />
                        {recipientValidation && (
                          <div
                            className={`text-[11px] font-semibold mt-1 ${
                              recipientValidation.valid ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {recipientValidation.valid
                              ? isEn
                                ? `✓ Valid DIVI Mainnet ${recipientValidation.type?.toUpperCase()} address`
                                : `✓ Dirección DIVI Mainnet válida (${recipientValidation.type?.toUpperCase()})`
                              : `✕ ${recipientValidation.error}`}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-slate-300">
                              {isEn ? 'Amount (DIVI)' : 'Cantidad (DIVI)'}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const maxSend = Math.max(
                                  0,
                                  Number((balance.confirmedDivi - estimatedFeeDivi).toFixed(8))
                                );
                                setSendAmount(maxSend > 0 ? String(maxSend) : '0');
                              }}
                              className="text-[10px] font-extrabold text-sky-300 hover:text-sky-200 cursor-pointer"
                            >
                              MAX
                            </button>
                          </div>
                          <input
                            type="number"
                            step="any"
                            min="0.0001"
                            required
                            value={sendAmount}
                            onChange={(e) => setSendAmount(e.target.value)}
                            data-testid="divi-send-amount-input"
                            placeholder="0.00"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono font-bold text-white focus:outline-none focus:border-rose-400"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            {isEn ? 'Network Fee (Optional · Auto)' : 'Comisión de Red (Opcional · Auto)'}
                          </label>
                          <input
                            type="number"
                            step="any"
                            min="0.0001"
                            value={sendCustomFee}
                            onChange={(e) => setSendCustomFee(e.target.value)}
                            placeholder={`~${estimatedFeeDivi} DIVI`}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white focus:outline-none focus:border-rose-400"
                          />
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400">
                            {isEn ? 'Available' : 'Disponible'}
                          </div>
                          <div className="font-mono font-bold text-white">
                            {formatDiviAmount(balance.confirmedDivi)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">
                            {isEn ? 'Est. Network Fee' : 'Comisión Est.'}
                          </div>
                          <div className="font-mono font-bold text-amber-200">
                            {formatDiviAmount(estimatedFeeDivi)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">
                            {isEn ? 'Remaining Balance' : 'Saldo Restante'}
                          </div>
                          <div className="font-mono font-bold text-emerald-300">
                            {formatDiviAmount(remainingBalancePreview)}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">
                          {isEn
                            ? 'Confirm Wallet Password (Decrypts & Signs Locally Only)'
                            : 'Contraseña de Wallet (Descifra y Firma Únicamente en tu Dispositivo)'}
                        </label>
                        <input
                          type="password"
                          required
                          value={sendPassword}
                          onChange={(e) => setSendPassword(e.target.value)}
                          data-testid="divi-send-password-input"
                          placeholder="••••••••"
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSending || (recipientValidation !== null && !recipientValidation.valid)}
                        data-testid="divi-send-submit-btn"
                        className="w-full py-3 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 text-white font-black text-xs uppercase tracking-wider border-b-[4px] border-b-rose-950 cursor-pointer disabled:opacity-45"
                      >
                        {isSending
                          ? isEn
                            ? 'Signing Locally & Broadcasting...'
                            : 'Firmando Localmente y Transmitiendo...'
                          : isEn
                          ? 'Sign Locally & Send DIVI'
                          : 'Firmar Localmente y Enviar DIVI'}
                      </button>

                      {lastSentTxid && (
                        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-400/40 text-xs space-y-1">
                          <div className="font-bold text-emerald-300">
                            {isEn ? 'Transaction Broadcasted to DIVI Mainnet:' : 'Transacción Transmitida a DIVI Mainnet:'}
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-white break-all">
                              {lastSentTxid}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy(lastSentTxid, 'sent_txid')}
                              className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200 text-[10px] font-bold shrink-0 cursor-pointer"
                            >
                              {copiedField === 'sent_txid' ? '✓' : isEn ? 'Copy' : 'Copiar'}
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}

                  {/* TAB 3: HISTORIAL */}
                  {activeTab === 'history' && (
                    <div
                      data-testid="divi-panel-history"
                      className="p-4 sm:p-5 rounded-2xl bg-slate-900/85 border border-slate-700/80 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-white uppercase">
                          {isEn ? 'DIVI Mainnet Transaction History' : 'Historial de Transacciones DIVI Mainnet'}
                        </h3>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {transactions.length} {isEn ? 'records' : 'registros'}
                        </span>
                      </div>

                      {transactions.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                          {isEn
                            ? 'No transactions recorded yet for your DIVI wallet.'
                            : 'Aún no hay transacciones registradas en tu Wallet DIVI.'}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                          {transactions.map((tx) => {
                            const isIncoming =
                              tx.transaction_type === 'deposit' ||
                              tx.transaction_type === 'exchange_sell_block';
                            const typeLabel =
                              tx.transaction_type === 'deposit'
                                ? isEn
                                  ? 'Received'
                                  : 'Recibido'
                                : tx.transaction_type === 'send'
                                ? isEn
                                  ? 'Sent'
                                  : 'Enviado'
                                : tx.transaction_type === 'exchange_buy_block'
                                ? isEn
                                  ? 'Exchange (Buy Block)'
                                  : 'Exchange (Compra Block)'
                                : isEn
                                ? 'Exchange (Sell Block)'
                                : 'Exchange (Venta Block)';

                            return (
                              <div
                                key={tx.id}
                                className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5 text-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                        isIncoming
                                          ? 'bg-emerald-500/20 text-emerald-300'
                                          : 'bg-rose-500/20 text-rose-200'
                                      }`}
                                    >
                                      {typeLabel}
                                    </span>
                                    <span
                                      className={`font-mono font-black ${
                                        isIncoming ? 'text-emerald-300' : 'text-rose-300'
                                      }`}
                                    >
                                      {isIncoming ? '+' : '-'}
                                      {formatDiviAmount(tx.amount)} DIVI
                                    </span>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      tx.transaction_status === 'confirmed'
                                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                                        : tx.transaction_status === 'failed'
                                        ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                                        : 'bg-amber-950 text-amber-200 border border-amber-500/30'
                                    }`}
                                  >
                                    {tx.transaction_status === 'confirmed'
                                      ? `${tx.confirmations} conf.`
                                      : tx.transaction_status}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 font-mono">
                                  <span>TXID: {shortHash(tx.txid, 14, 10)}</span>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopy(tx.txid, `tx-${tx.id}`)}
                                    className="text-sky-300 hover:text-sky-200 font-sans font-bold cursor-pointer"
                                  >
                                    {copiedField === `tx-${tx.id}`
                                      ? isEn
                                        ? '✓ Copied'
                                        : '✓ Copiado'
                                      : isEn
                                      ? 'Copy TXID'
                                      : 'Copiar TXID'}
                                  </button>
                                </div>
                                {tx.network_fee > 0 && (
                                  <div className="text-[10px] text-slate-500 font-mono">
                                    {isEn ? 'Network fee:' : 'Comisión:'} {formatDiviAmount(tx.network_fee)} DIVI
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: MI CLAVE PRIVADA */}
                  {activeTab === 'private_key' && (
                    <div
                      data-testid="divi-panel-private-key"
                      className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border-2 border-rose-500/45 space-y-4"
                    >
                      <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-400/50 text-xs text-rose-100 space-y-1">
                        <div className="font-black text-rose-300 uppercase">
                          {isEn ? '⚠ Critical Security Warning' : '⚠ Advertencia Crítica de Seguridad'}
                        </div>
                        <p className="leading-relaxed">
                          {isEn
                            ? 'Anyone with your private key (WIF) or seed phrase can move all your DIVI permanently. Never share it with anyone — neither admins nor support will EVER ask for it. Closing this screen automatically hides and wipes it from memory.'
                            : 'Cualquier persona que tenga tu clave privada (WIF) o frase semilla puede mover todos tus DIVI permanentemente. Nunca la compartas con nadie: ni el administrador ni soporte te la pedirán JAMÁS. Al cerrar esta sección se ocultará y borrará de memoria automáticamente.'}
                        </p>
                      </div>

                      {!revealedSecret ? (
                        <form onSubmit={handleRevealPrivateKey} className="space-y-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              {isEn
                                ? 'Re-enter Your DIVI Wallet Password to Decrypt Locally'
                                : 'Reingresa Tu Contraseña de Wallet DIVI para Descifrar Localmente'}
                            </label>
                            <input
                              type="password"
                              required
                              value={revealPassword}
                              onChange={(e) => setRevealPassword(e.target.value)}
                              data-testid="divi-reveal-password-input"
                              placeholder="••••••••"
                              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="submit"
                              disabled={isRevealing}
                              data-testid="divi-reveal-submit-btn"
                              className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase cursor-pointer disabled:opacity-50"
                            >
                              {isRevealing
                                ? isEn
                                  ? 'Decrypting Locally...'
                                  : 'Descifrando Localmente...'
                                : isEn
                                ? 'Reveal My Private Key'
                                : 'Mostrar Mi Clave Privada'}
                            </button>
                            <button
                              type="button"
                              onClick={handleExportEncryptedBackup}
                              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-200 font-bold text-xs border border-sky-400/40 cursor-pointer"
                            >
                              {isEn ? 'Export Encrypted Backup' : 'Exportar Respaldo Cifrado'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-3">
                          <div className="p-3 rounded-xl bg-slate-950 border border-rose-400/50 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase text-rose-300">
                                {isEn ? 'DIVI Mainnet Private Key (WIF)' : 'Clave Privada DIVI Mainnet (WIF)'}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleCopy(revealedSecret.wif, 'priv_wif')}
                                className="px-2.5 py-1 rounded bg-rose-500/25 hover:bg-rose-500/40 text-rose-100 text-[10px] font-bold cursor-pointer"
                              >
                                {copiedField === 'priv_wif'
                                  ? isEn
                                    ? '✓ Copied'
                                    : '✓ Copiada'
                                  : isEn
                                  ? 'Copy WIF'
                                  : 'Copiar WIF'}
                              </button>
                            </div>
                            <div
                              data-testid="divi-revealed-wif"
                              className="font-mono text-xs text-amber-200 break-all select-all"
                            >
                              {revealedSecret.wif}
                            </div>
                          </div>

                          {revealedSecret.mnemonic && (
                            <div className="p-3 rounded-xl bg-slate-950 border border-amber-400/50 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase text-amber-300">
                                  {isEn ? 'BIP39 Seed Phrase (12 Words)' : 'Frase Semilla BIP39 (12 Palabras)'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleCopy(revealedSecret.mnemonic || '', 'priv_seed')
                                  }
                                  className="px-2.5 py-1 rounded bg-amber-500/25 hover:bg-amber-500/40 text-amber-100 text-[10px] font-bold cursor-pointer"
                                >
                                  {copiedField === 'priv_seed'
                                    ? isEn
                                      ? '✓ Copied'
                                      : '✓ Copiada'
                                    : isEn
                                    ? 'Copy Seed'
                                    : 'Copiar Frase'}
                                </button>
                              </div>
                              <div
                                data-testid="divi-revealed-mnemonic"
                                className="font-mono text-xs text-white break-words select-all"
                              >
                                {revealedSecret.mnemonic}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRevealedSecret(null);
                                setRevealPassword('');
                              }}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                            >
                              {isEn ? 'Hide & Clear from Screen' : 'Ocultar y Limpiar de Pantalla'}
                            </button>
                            <button
                              type="button"
                              onClick={handleExportEncryptedBackup}
                              className="py-2.5 px-4 rounded-xl bg-sky-600/80 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer"
                            >
                              {isEn ? 'Export Encrypted Backup (.json)' : 'Exportar Respaldo Cifrado (.json)'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 5: CONFIGURACIÓN */}
                  {activeTab === 'settings' && (
                    <div
                      data-testid="divi-panel-settings"
                      className="p-4 sm:p-5 rounded-2xl bg-slate-900/85 border border-slate-700/80 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                        <div>
                          <h3 className="text-sm font-black text-white uppercase">
                            {isEn ? 'Security & Wallet Configuration' : 'Seguridad y Configuración de Wallet'}
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            {isEn
                              ? `Auto-lock after ${Math.round(DIVI_WALLET_AUTO_LOCK_MS / 60000)} minutes of inactivity · Derivation ${walletRecord.derivation_path}`
                              : `Bloqueo automático tras ${Math.round(DIVI_WALLET_AUTO_LOCK_MS / 60000)} minutos de inactividad · Ruta ${walletRecord.derivation_path}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleManualLock}
                          className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 font-extrabold text-xs border border-amber-400/40 cursor-pointer"
                        >
                          {isEn ? '🔒 Lock Wallet Now' : '🔒 Bloquear Wallet Ahora'}
                        </button>
                      </div>

                      <form
                        onSubmit={(e) => void handleRecoverWallet(e, true)}
                        className="space-y-3"
                      >
                        <div>
                          <h4 className="text-xs font-extrabold uppercase text-sky-300">
                            {isEn
                              ? 'Import / Replace With Another DIVI Mainnet Wallet'
                              : 'Recuperar o Reemplazar por Otra Wallet DIVI Mainnet'}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {isEn
                              ? 'Make sure you exported your current private key first. Replacing associates the new DIVI address exclusively with your account.'
                              : 'Asegúrate de respaldar tu clave privada actual antes de reemplazarla. Esto asociará la nueva dirección DIVI exclusivamente a tu cuenta.'}
                          </p>
                        </div>

                        <textarea
                          rows={2}
                          required
                          value={replaceSecretInput}
                          onChange={(e) => setReplaceSecretInput(e.target.value)}
                          placeholder={
                            isEn
                              ? 'BIP39 12/24-word phrase OR DIVI Mainnet WIF (Y...)'
                              : 'Frase semilla BIP39 (12/24 palabras) O clave privada WIF (Y...)'
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={replacePassword}
                            onChange={(e) => setReplacePassword(e.target.value)}
                            placeholder={
                              isEn ? 'New wallet password (min 6)' : 'Nueva contraseña (mín. 6)'
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                          />
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={replacePasswordConfirm}
                            onChange={(e) => setReplacePasswordConfirm(e.target.value)}
                            placeholder={
                              isEn ? 'Confirm new password' : 'Confirmar nueva contraseña'
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isReplacing}
                          className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase cursor-pointer disabled:opacity-50"
                        >
                          {isReplacing
                            ? isEn
                              ? 'Replacing Locally...'
                              : 'Reemplazando Localmente...'
                            : isEn
                            ? 'Import & Replace My DIVI Wallet'
                            : 'Importar y Reemplazar Mi Wallet DIVI'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
