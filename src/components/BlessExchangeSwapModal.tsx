import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ethers } from 'ethers';
import {
  AdminBlockchainNetworkItem,
  AdminExchangeTokenItem,
  BLESSING_BLOCK_EXPLORER_URL,
  BLESSING_CHAIN_ID,
  BLESSING_CHAIN_ID_HEX,
  BLESSING_CURRENCY_SYMBOL,
  BLESSING_DEFAULT_RPC_URL,
  BLESSING_NETWORK_NAME,
  BLOCK_TO_WBLESS_SELL_RATE,
  DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
  DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
  IN_GAME_WALLET_ESTIMATED_TX_FEE_BLESS,
  InGameWalletWithdrawAsset,
  PlayerWalletMode,
  SwapDirection,
  WBLESS_TOKEN_CONTRACT_ADDRESS,
  WBLESS_TOKEN_DECIMALS,
  WBLESS_TOKEN_ICON_URL,
  WBLESS_TOKEN_SYMBOL,
  WBLESS_TO_BLOCK_BUY_RATE,
  calculateBlocksFromTokenBuy,
  calculateMainMenuSamePriceTokenRefund,
  calculateTokenFromBlockSell,
  canExecuteExchangeSwap,
  canWithdrawFromInGameWallet,
  getEvmNetworkMetamaskParams,
  getExchangeWalletModeButtonStates,
  isValidBlessingRpcUrl,
  isValidEvmAddress,
  resolveExchangeNetworkAndTokenIcons,
  resolveRenderableAssetIconUrl,
} from '../game/rules';
import { GAME_TRANSLATIONS, GameLanguage } from '../game/i18n';
import { BlockCoinIcon } from './GameIcons';
import { DynamicAssetIcon } from './DynamicAssetIcon';
import { DiviLogoIcon } from './DiviWalletModal';
import {
  AdminDiviConfig,
  DiviBalanceSummary,
  DiviGameSecurityManager,
  DiviGameWalletManager,
  DiviUtxo,
  EncryptedDiviWalletPayload,
  satoshisToDivi,
} from '../divi';

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

const ERC20_TRANSFER_IFACE = new ethers.Interface([
  'function transfer(address to, uint256 amount) returns (bool)',
  'function balanceOf(address owner) view returns (uint256)',
]);

interface BlessExchangeSwapModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: GameLanguage;
  playerId: string | null;
  playerBlocks: number;
  connectedWalletMasked?: string | null;
  onSwapCompleted: (updatedWorld: unknown, noticeMessage: string) => void;
  isMainMenuWaitlistExchange?: boolean;
  mainMenuPurchasedBlocks?: number;
  mainMenuPurchaseRateBlocksPerToken?: number;
  exchangeSellBlocksLocked?: boolean;
  playerSessionToken?: string | null;
  playerDiviPurchasedBlocks?: number;
  playerUnlockedSellExchangeAssetKeys?: string[];
  initialSelectDivi?: boolean;
  onOpenDiviWallet?: () => void;
}

export const BlessExchangeSwapModal: React.FC<BlessExchangeSwapModalProps> = ({
  isOpen,
  onClose,
  lang,
  playerId,
  playerBlocks,
  connectedWalletMasked,
  onSwapCompleted,
  isMainMenuWaitlistExchange = false,
  mainMenuPurchasedBlocks = 0,
  mainMenuPurchaseRateBlocksPerToken = WBLESS_TO_BLOCK_BUY_RATE,
  exchangeSellBlocksLocked = false,
  playerSessionToken = null,
  playerDiviPurchasedBlocks = 0,
  playerUnlockedSellExchangeAssetKeys = [],
  initialSelectDivi = false,
  onOpenDiviWallet,
}) => {
  const t = GAME_TRANSLATIONS[lang];
  const [direction, setDirection] = useState<SwapDirection>('wbless_to_block');

  // Estado DIVI Mainnet Nativo (solo moneda DIVI, nunca token, sin MetaMask/EVM)
  const diviWalletManagerRef = useRef<DiviGameWalletManager>(new DiviGameWalletManager());
  const [diviConfig, setDiviConfig] = useState<AdminDiviConfig | null>(null);
  const [gameDiviAddress, setGameDiviAddress] = useState<string>('');
  const [isDiviSelected, setIsDiviSelected] = useState<boolean>(false);
  const [diviDirection, setDiviDirection] = useState<'divi_to_block' | 'block_to_divi'>(
    'divi_to_block'
  );
  const [diviInputAmount, setDiviInputAmount] = useState<string>('10');
  const [diviWalletPassword, setDiviWalletPassword] = useState<string>('');
  const [diviWalletInfo, setDiviWalletInfo] = useState<{
    publicAddress: string;
    encryptedWalletData: EncryptedDiviWalletPayload | null;
  } | null>(null);
  const [diviBalance, setDiviBalance] = useState<DiviBalanceSummary | null>(null);
  const [diviPendingBuyTxid, setDiviPendingBuyTxid] = useState<string | null>(null);
  const [diviBusy, setDiviBusy] = useState<boolean>(false);
  const [diviError, setDiviError] = useState<string | null>(null);
  const [diviSuccess, setDiviSuccess] = useState<string | null>(null);
  const [serverDiviPurchasedBlocks, setServerDiviPurchasedBlocks] = useState<number>(
    playerDiviPurchasedBlocks
  );
  const [serverUnlockedSellAssetKeys, setServerUnlockedSellAssetKeys] = useState<string[]>(
    playerUnlockedSellExchangeAssetKeys
  );

  useEffect(() => {
    if (exchangeSellBlocksLocked && direction === 'block_to_wbless') {
      setDirection('wbless_to_block');
    }
    if (exchangeSellBlocksLocked && diviDirection === 'block_to_divi') {
      setDiviDirection('divi_to_block');
    }
  }, [exchangeSellBlocksLocked, direction, diviDirection]);

  useEffect(() => {
    if (!isOpen) {
      setDiviWalletPassword('');
      diviWalletManagerRef.current.lock();
    } else if (initialSelectDivi && diviConfig?.enabledForUsers) {
      setIsDiviSelected(true);
    }
  }, [isOpen, initialSelectDivi, diviConfig?.enabledForUsers]);
  const [inputAmount, setInputAmount] = useState<string>('1');
  const [walletMode, setWalletMode] = useState<PlayerWalletMode>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [inGameWalletAddress, setInGameWalletAddress] = useState<string | null>(null);
  const [externalWalletAddress, setExternalWalletAddress] = useState<string | null>(null);
  const [inGamePrivateKey, setInGamePrivateKey] = useState<string | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState<boolean>(false);
  const [nativeBlessBalance, setNativeBlessBalance] = useState<number>(0);
  const [wblessBalance, setWblessBalance] = useState<number>(0);
  const [withdrawAsset, setWithdrawAsset] = useState<InGameWalletWithdrawAsset>('BLESS');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawDestination, setWithdrawDestination] = useState<string>('');
  const [copiedField, setCopiedField] = useState<'address' | 'privkey' | null>(null);
  const [chainHex, setChainHex] = useState<string | null>(null);
  const [commonPoolAddress, setCommonPoolAddress] = useState<string | null>(null);
  const [customRpcUrl, setCustomRpcUrl] = useState<string>(BLESSING_DEFAULT_RPC_URL);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [txConfirmationStage, setTxConfirmationStage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  // Catálogo multi-red EVM y multi-token habilitado desde el Dashboard del Administrador (/admin)
  const [enabledNetworks, setEnabledNetworks] = useState<AdminBlockchainNetworkItem[]>([]);
  const [enabledTokens, setEnabledTokens] = useState<AdminExchangeTokenItem[]>([]);
  const [selectedNetworkId, setSelectedNetworkId] = useState<string>('');
  const [selectedTokenId, setSelectedTokenId] = useState<string>('');
  const [hasEnabledExchangeOptions, setHasEnabledExchangeOptions] = useState<boolean>(true);
  const [externalWalletEnabled, setExternalWalletEnabled] = useState<boolean>(true);
  const selectedNetworkIdRef = useRef<string>('');
  const selectedTokenIdRef = useRef<string>('');

  // Parámetros activos de la red y token elegidos por el jugador en el Exchange
  const [activeNetworkName, setActiveNetworkName] = useState<string>(BLESSING_NETWORK_NAME);
  const [activeChainId, setActiveChainId] = useState<number>(BLESSING_CHAIN_ID);
  const [activeChainIdHex, setActiveChainIdHex] = useState<string>(BLESSING_CHAIN_ID_HEX);
  const [activeCurrencySymbol, setActiveCurrencySymbol] = useState<string>(BLESSING_CURRENCY_SYMBOL);
  const [activeCurrencyDecimals, setActiveCurrencyDecimals] = useState<number>(18);
  const [activeExplorerUrl, setActiveExplorerUrl] = useState<string>(BLESSING_BLOCK_EXPLORER_URL);
  const [activeNetworkIconUrl, setActiveNetworkIconUrl] = useState<string>(WBLESS_TOKEN_ICON_URL);
  const [selectedNetworkDefaultRpcUrl, setSelectedNetworkDefaultRpcUrl] = useState<string>(
    BLESSING_DEFAULT_RPC_URL
  );
  const [useNativeCurrencyOnly, setUseNativeCurrencyOnly] = useState<boolean>(false);
  const [activeTokenContract, setActiveTokenContract] = useState<string>(WBLESS_TOKEN_CONTRACT_ADDRESS);
  const [activeTokenName, setActiveTokenName] = useState<string>('Wrapped Bless');
  const [activeTokenSymbol, setActiveTokenSymbol] = useState<string>(WBLESS_TOKEN_SYMBOL);
  const [activeTokenDecimals, setActiveTokenDecimals] = useState<number>(WBLESS_TOKEN_DECIMALS);
  const [activeTokenIconUrl, setActiveTokenIconUrl] = useState<string>(WBLESS_TOKEN_ICON_URL);
  const [blocksPerToken, setBlocksPerToken] = useState<number>(WBLESS_TO_BLOCK_BUY_RATE);
  const [tokensPerBlock, setTokensPerBlock] = useState<number>(BLOCK_TO_WBLESS_SELL_RATE);
  const [minBlockToTokenSwap, setMinBlockToTokenSwap] = useState<number>(
    DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP
  );
  const [minTokenToBlockSwap, setMinTokenToBlockSwap] = useState<number>(
    DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP
  );
  const activeExchangeAssetSymbol = useNativeCurrencyOnly ? activeCurrencySymbol : activeTokenSymbol;
  const resolvedActiveIcons = resolveExchangeNetworkAndTokenIcons({
    network: {
      chainId: activeChainId,
      currencySymbol: activeCurrencySymbol,
      iconUrl: activeNetworkIconUrl,
    },
    token: {
      symbol: activeTokenSymbol,
      isNativeCurrency: useNativeCurrencyOnly,
      iconUrl: activeTokenIconUrl,
    },
    useNativeCurrencyOnly,
  });
  const activeExchangeAssetIconUrl = resolvedActiveIcons.exchangeAssetIconUrl;
  const resolvedNetworkLogoUrl = resolvedActiveIcons.networkIconUrl;
  const resolvedTokenLogoUrl = resolvedActiveIcons.tokenIconUrl;
  const activeExchangeAssetLabel = useNativeCurrencyOnly
    ? activeCurrencySymbol
    : activeTokenName && activeTokenName.toUpperCase() !== activeTokenSymbol.toUpperCase()
    ? `${activeTokenSymbol} (${activeTokenName})`
    : activeTokenSymbol;

  const tokensForSelectedNetwork = enabledTokens.filter(
    (tok) => !selectedNetworkId || tok.networkId === selectedNetworkId
  );

  // Lista completa de tokens existentes priorizando los de la red seleccionada, permitiendo elegir cualquier token existente y asumir su red automáticamente
  const selectableTokensCatalog = [
    ...tokensForSelectedNetwork,
    ...enabledTokens.filter((tok) => selectedNetworkId && tok.networkId !== selectedNetworkId),
  ];

  const applyNetworkAndTokenSelection = useCallback(
    (net: AdminBlockchainNetworkItem, tok: AdminExchangeTokenItem, preserveRpcIfSameNet = false) => {
      const sameNet = selectedNetworkIdRef.current === net.id;
      selectedNetworkIdRef.current = net.id;
      selectedTokenIdRef.current = tok.id;
      setSelectedNetworkId(net.id);
      setSelectedTokenId(tok.id);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            `bless_exchange_selected_pair_${playerId || 'guest'}`,
            JSON.stringify({ networkId: net.id, tokenId: tok.id })
          );
        } catch {
          // Ignorar error de localStorage
        }
      }
      setActiveNetworkName(net.networkName);
      setActiveChainId(net.chainId);
      setActiveChainIdHex(net.chainIdHex || '0x' + net.chainId.toString(16));
      setActiveCurrencySymbol(net.currencySymbol);
      setActiveCurrencyDecimals(net.currencyDecimals || 18);
      setActiveExplorerUrl(net.blockExplorerUrl || '');
      const isNative = Boolean(tok.isNativeCurrency);
      const resolvedIcons = resolveExchangeNetworkAndTokenIcons({
        network: net,
        token: tok,
        useNativeCurrencyOnly: isNative,
      });
      setActiveNetworkIconUrl(resolvedIcons.networkIconUrl);
      setSelectedNetworkDefaultRpcUrl(net.rpcUrl);
      if ((!preserveRpcIfSameNet || !sameNet) && isValidBlessingRpcUrl(net.rpcUrl)) {
        setCustomRpcUrl(net.rpcUrl);
      }
      setUseNativeCurrencyOnly(isNative);
      if (isNative) {
        setWithdrawAsset('BLESS');
      }
      setActiveTokenContract(isNative ? '' : tok.contractAddress || '');
      setActiveTokenName(tok.name || tok.symbol);
      setActiveTokenSymbol(tok.symbol);
      setActiveTokenDecimals(tok.decimals || 18);
      setActiveTokenIconUrl(resolvedIcons.tokenIconUrl);
      setBlocksPerToken(
        typeof tok.blocksPerToken === 'number' && tok.blocksPerToken > 0
          ? tok.blocksPerToken
          : WBLESS_TO_BLOCK_BUY_RATE
      );
      setTokensPerBlock(
        typeof tok.tokensPerBlock === 'number' && tok.tokensPerBlock > 0
          ? tok.tokensPerBlock
          : BLOCK_TO_WBLESS_SELL_RATE
      );
      setMinBlockToTokenSwap(
        typeof tok.minBlockToTokenSwap === 'number' && tok.minBlockToTokenSwap > 0
          ? tok.minBlockToTokenSwap
          : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP
      );
      setMinTokenToBlockSwap(
        typeof tok.minTokenToBlockSwap === 'number' && tok.minTokenToBlockSwap > 0
          ? tok.minTokenToBlockSwap
          : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP
      );
    },
    [playerId]
  );

  const persistDefaultWalletModeLocally = useCallback(
    (mode: PlayerWalletMode) => {
      if (!playerId || typeof window === 'undefined') return;
      try {
        if (mode === 'external' || mode === 'ingame') {
          window.localStorage.setItem(`bless_default_wallet_mode_${playerId}`, mode);
        }
      } catch {
        // Ignorar errores de localStorage
      }
    },
    [playerId]
  );

  const loadLocalPermanentInGameWallet = useCallback((): {
    address?: string;
    privateKey?: string;
  } | null => {
    if (!playerId || typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(`bless_permanent_ingame_wallet_v1_${playerId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { address?: string; privateKey?: string };
      if (parsed && typeof parsed.address === 'string' && isValidEvmAddress(parsed.address)) {
        return parsed;
      }
    } catch {
      // Ignorar errores de lectura de localStorage
    }
    return null;
  }, [playerId]);

  const saveLocalPermanentInGameWallet = useCallback(
    (address?: string | null, privateKey?: string | null) => {
      if (!playerId || typeof window === 'undefined') return;
      if (!address || !isValidEvmAddress(address)) return;
      try {
        const existing = loadLocalPermanentInGameWallet();
        const merged = {
          address,
          privateKey:
            typeof privateKey === 'string' && privateKey.startsWith('0x') && privateKey.length === 66
              ? privateKey
              : existing?.privateKey,
        };
        window.localStorage.setItem(
          `bless_permanent_ingame_wallet_v1_${playerId}`,
          JSON.stringify(merged)
        );
      } catch {
        // Ignorar errores de escritura de localStorage
      }
    },
    [loadLocalPermanentInGameWallet, playerId]
  );

  /**
   * Consulta directamente en la red configurada (`rpcUrl`, ej. http://192.168.100.42:3000/api/rpc/aurora/797966)
   * los saldos reales de moneda nativa (`BLESS`) y del token (`WBLESS`) según la dirección indicada.
   * Nunca inventa ni retiene cantidades que no existan realmente en la red para esa dirección.
   */
  const queryRealBalancesFromConfiguredRpc = useCallback(
    async (
      targetAddr: string,
      rpcEndpoint: string
    ): Promise<{
      nativeBless: number | undefined;
      wbless: number | undefined;
    }> => {
      if (!targetAddr || !isValidEvmAddress(targetAddr)) {
        return { nativeBless: undefined, wbless: undefined };
      }

      let nativeBless: number | undefined = undefined;
      let wbless: number | undefined = undefined;
      const cleanEndpoint = rpcEndpoint.trim();

      // 1. Consultar primero directamente el nodo RPC HTTP/HTTPS configurado (JSON-RPC estándar)
      if (isValidBlessingRpcUrl(cleanEndpoint)) {
        try {
          const balRes = await fetch(cleanEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: 1,
              method: 'eth_getBalance',
              params: [targetAddr, 'latest'],
            }),
          });
          if (balRes.ok) {
            const balJson = await balRes.json();
            const rawHex = balJson?.result;
            if (typeof rawHex === 'string' && rawHex.startsWith('0x')) {
              const parsed = Number(Number(ethers.formatEther(BigInt(rawHex))).toFixed(6));
              if (Number.isFinite(parsed) && parsed >= 0) {
                nativeBless = parsed;
              }
            }
          }
        } catch {
          // Intentar respaldo por Web3 si está en la misma red Blessing
        }

        if (!useNativeCurrencyOnly && activeTokenContract && isValidEvmAddress(activeTokenContract)) {
          try {
            const callData = ERC20_TRANSFER_IFACE.encodeFunctionData('balanceOf', [targetAddr]);
            const tokRes = await fetch(cleanEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                jsonrpc: '2.0',
                id: 2,
                method: 'eth_call',
                params: [
                  {
                    to: activeTokenContract,
                    data: callData,
                  },
                  'latest',
                ],
              }),
            });
            if (tokRes.ok) {
              const tokJson = await tokRes.json();
              const rawTokenHex = tokJson?.result;
              if (typeof rawTokenHex === 'string' && rawTokenHex.startsWith('0x')) {
                const safeHex = rawTokenHex === '0x' ? '0x0' : rawTokenHex;
                const parsedWbless = Number(
                  Number(ethers.formatUnits(BigInt(safeHex), activeTokenDecimals)).toFixed(6)
                );
                if (Number.isFinite(parsedWbless) && parsedWbless >= 0) {
                  wbless = parsedWbless;
                }
              }
            }
          } catch {
            // Intentar respaldo por Web3 si está en la misma red configurada
          }
        }
      }

      // 2. Si el navegador usa MetaMask/Web3 conectado a la red configurada, consultar allí
      if ((nativeBless === undefined || (!useNativeCurrencyOnly && wbless === undefined)) && window.ethereum) {
        try {
          const currentChainHex = (await window.ethereum.request({
            method: 'eth_chainId',
          })) as string;
          const isOnConfiguredChain =
            typeof currentChainHex === 'string' && Number(currentChainHex) === activeChainId;

          if (isOnConfiguredChain) {
            if (nativeBless === undefined) {
              try {
                const rawHexBal = (await window.ethereum.request({
                  method: 'eth_getBalance',
                  params: [targetAddr, 'latest'],
                })) as string;
                if (typeof rawHexBal === 'string' && rawHexBal.startsWith('0x')) {
                  const parsedNative = Number(
                    Number(ethers.formatEther(BigInt(rawHexBal))).toFixed(6)
                  );
                  if (Number.isFinite(parsedNative) && parsedNative >= 0) {
                    nativeBless = parsedNative;
                  }
                }
              } catch {
                // Ignorar error de lectura Web3
              }
            }

            if (!useNativeCurrencyOnly && wbless === undefined && activeTokenContract) {
              try {
                const rawTokenHex = (await window.ethereum.request({
                  method: 'eth_call',
                  params: [
                    {
                      to: activeTokenContract,
                      data: ERC20_TRANSFER_IFACE.encodeFunctionData('balanceOf', [targetAddr]),
                    },
                    'latest',
                  ],
                })) as string;
                if (typeof rawTokenHex === 'string' && rawTokenHex.startsWith('0x')) {
                  const safeHex = rawTokenHex === '0x' ? '0x0' : rawTokenHex;
                  const parsedWbless = Number(
                    Number(ethers.formatUnits(BigInt(safeHex), activeTokenDecimals)).toFixed(6)
                  );
                  if (Number.isFinite(parsedWbless) && parsedWbless >= 0) {
                    wbless = parsedWbless;
                  }
                }
              } catch {
                // Ignorar error de lectura Web3
              }
            }
          }
        } catch {
          // Ignorar si Web3 no responde
        }
      }

      return { nativeBless, wbless };
    },
    [activeChainId, activeTokenContract, activeTokenDecimals, useNativeCurrencyOnly]
  );

  const handleRefreshInGameBalances = useCallback(
    async (silent = false, addressOverride?: string | null, modeOverride?: PlayerWalletMode) => {
      if (!playerId) return;
      const effectiveMode = modeOverride ?? walletMode;
      const targetAddr = addressOverride || walletAddress;
      if (!effectiveMode && !targetAddr) return;
      if (!silent) {
        setErrorMsg(null);
      }

      const { nativeBless: clientObservedNativeBless, wbless: clientObservedWbless } =
        targetAddr && isValidEvmAddress(targetAddr)
          ? await queryRealBalancesFromConfiguredRpc(targetAddr, customRpcUrl)
          : { nativeBless: undefined, wbless: undefined };

      if (typeof clientObservedNativeBless === 'number') {
        setNativeBlessBalance(clientObservedNativeBless);
      }
      if (typeof clientObservedWbless === 'number') {
        setWblessBalance(clientObservedWbless);
      }

      try {
        const res = await fetch('/api/wallet/ingame-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            rpcUrl: customRpcUrl.trim(),
            networkId: selectedNetworkIdRef.current || undefined,
            tokenId: selectedTokenIdRef.current || undefined,
            walletAddressOverride: targetAddr || undefined,
            walletModeOverride: effectiveMode || undefined,
            clientObservedNativeBless,
            clientObservedWbless,
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          if (typeof data.inGameWalletAddress === 'string' && isValidEvmAddress(data.inGameWalletAddress)) {
            setInGameWalletAddress(data.inGameWalletAddress);
          }
          if (typeof data.externalWalletAddress === 'string' && isValidEvmAddress(data.externalWalletAddress)) {
            setExternalWalletAddress(data.externalWalletAddress);
          }
          if (typeof data.walletAddress === 'string' && isValidEvmAddress(data.walletAddress)) {
            setWalletAddress(data.walletAddress);
          }
          if (typeof data.nativeBlessBalance === 'number') {
            setNativeBlessBalance(data.nativeBlessBalance);
          }
          if (typeof data.wblessBalance === 'number') {
            setWblessBalance(data.wblessBalance);
          }
        }
      } catch {
        // Ignorar en sondeo periódico
      }
    },
    [customRpcUrl, playerId, queryRealBalancesFromConfiguredRpc, walletAddress, walletMode]
  );

  const fetchExchangeConfig = useCallback(
    (silentCatalogSync = false) => {
      if (!isOpen) return;
      const qs = new URLSearchParams();
      if (playerId) qs.set('playerId', playerId);
      if (selectedNetworkIdRef.current) qs.set('networkId', selectedNetworkIdRef.current);
      if (selectedTokenIdRef.current) qs.set('tokenId', selectedTokenIdRef.current);
      const queryStr = qs.toString() ? `?${qs.toString()}` : '';

      fetch(`/api/exchange/config${queryStr}`)
        .then((r) => r.json())
        .then(async (data) => {
          if (!data) return;
          if (typeof data.commonPoolAddress === 'string') {
            setCommonPoolAddress(data.commonPoolAddress);
          }
          if (data.diviConfig) {
            setDiviConfig(data.diviConfig as AdminDiviConfig);
            if (!data.diviConfig.enabledForUsers) {
              setIsDiviSelected(false);
            } else if (initialSelectDivi) {
              setIsDiviSelected(true);
            }
          }
          if (typeof data.gameDiviAddress === 'string') {
            setGameDiviAddress(data.gameDiviAddress);
          }
          if (typeof data.playerDiviPurchasedBlocks === 'number') {
            setServerDiviPurchasedBlocks(data.playerDiviPurchasedBlocks);
          }
          if (Array.isArray(data.playerUnlockedSellExchangeAssetKeys)) {
            setServerUnlockedSellAssetKeys(data.playerUnlockedSellExchangeAssetKeys as string[]);
          }

          // 1. Sincronizar catálogo multi-red y multi-token habilitado por el Admin (silenciosamente)
          const srvEnabledNetworks: AdminBlockchainNetworkItem[] = Array.isArray(
            data.enabledNetworks
          )
            ? data.enabledNetworks
            : [];
          const srvEnabledTokens: AdminExchangeTokenItem[] = Array.isArray(data.enabledTokens)
            ? data.enabledTokens
            : [];
          setEnabledNetworks(srvEnabledNetworks);
          setEnabledTokens(srvEnabledTokens);
          const hasOpts =
            typeof data.hasEnabledExchangeOptions === 'boolean'
              ? data.hasEnabledExchangeOptions
              : srvEnabledNetworks.length > 0 && srvEnabledTokens.length > 0;
          setHasEnabledExchangeOptions(hasOpts);

          if (srvEnabledNetworks.length > 0 && srvEnabledTokens.length > 0) {
            let savedNetId = '';
            let savedTokId = '';
            if (typeof window !== 'undefined') {
              try {
                const rawPair = window.localStorage.getItem(
                  `bless_exchange_selected_pair_${playerId || 'guest'}`
                );
                if (rawPair) {
                  const parsedPair = JSON.parse(rawPair) as {
                    networkId?: string;
                    tokenId?: string;
                  };
                  if (typeof parsedPair?.networkId === 'string') savedNetId = parsedPair.networkId;
                  if (typeof parsedPair?.tokenId === 'string') savedTokId = parsedPair.tokenId;
                }
              } catch {
                // Ignorar error de lectura localStorage
              }
            }
            const preferredNetId =
              selectedNetworkIdRef.current || savedNetId || data.activeNetworkId;
            const preferredTokId =
              selectedTokenIdRef.current || savedTokId || data.activeTokenId;
            const directChosenTok = srvEnabledTokens.find((t) => t.id === preferredTokId);
            const resolvedNet =
              srvEnabledNetworks.find((n) => n.id === preferredNetId) ||
              (directChosenTok
                ? srvEnabledNetworks.find((n) => n.id === directChosenTok.networkId)
                : undefined) ||
              srvEnabledNetworks.find((n) => n.id === data.activeNetworkId) ||
              srvEnabledNetworks[0];
            const netTokens = srvEnabledTokens.filter((t) => t.networkId === resolvedNet.id);
            const resolvedTok =
              netTokens.find((t) => t.id === preferredTokId) ||
              netTokens.find((t) => t.id === data.activeTokenId) ||
              netTokens[0] ||
              srvEnabledTokens[0];
            if (resolvedNet && resolvedTok) {
              applyNetworkAndTokenSelection(resolvedNet, resolvedTok, silentCatalogSync);
            }
          } else {
            // Fallback por si el servidor devolvió campos directos
            if (typeof data.networkName === 'string' && data.networkName.trim()) {
              setActiveNetworkName(data.networkName.trim());
            }
            if (typeof data.chainId === 'number' && data.chainId > 0) {
              setActiveChainId(data.chainId);
              setActiveChainIdHex('0x' + data.chainId.toString(16));
            }
            if (typeof data.currencySymbol === 'string' && data.currencySymbol.trim()) {
              setActiveCurrencySymbol(data.currencySymbol.trim());
            }
            if (typeof data.blockExplorerUrl === 'string') {
              setActiveExplorerUrl(data.blockExplorerUrl);
            }
            if (typeof data.networkIconUrl === 'string') {
              setActiveNetworkIconUrl(data.networkIconUrl);
            }
            if (typeof data.useNativeCurrencyOnly === 'boolean') {
              setUseNativeCurrencyOnly(data.useNativeCurrencyOnly);
              if (data.useNativeCurrencyOnly) {
                setWithdrawAsset('BLESS');
              }
            }
            if (typeof data.tokenContractAddress === 'string') {
              setActiveTokenContract(data.tokenContractAddress);
            }
            if (typeof data.tokenName === 'string' && data.tokenName.trim()) {
              setActiveTokenName(data.tokenName.trim());
            }
            if (typeof data.tokenSymbol === 'string' && data.tokenSymbol.trim()) {
              setActiveTokenSymbol(data.tokenSymbol.trim());
            }
            if (typeof data.tokenDecimals === 'number' && data.tokenDecimals > 0) {
              setActiveTokenDecimals(data.tokenDecimals);
            }
            if (typeof data.tokenIconUrl === 'string') {
              setActiveTokenIconUrl(data.tokenIconUrl);
            }
            if (typeof data.blocksPerToken === 'number' && data.blocksPerToken > 0) {
              setBlocksPerToken(data.blocksPerToken);
            }
            if (typeof data.tokensPerBlock === 'number' && data.tokensPerBlock > 0) {
              setTokensPerBlock(data.tokensPerBlock);
            }
            if (typeof data.minBlockToTokenSwap === 'number' && data.minBlockToTokenSwap > 0) {
              setMinBlockToTokenSwap(data.minBlockToTokenSwap);
            }
            if (typeof data.minTokenToBlockSwap === 'number' && data.minTokenToBlockSwap > 0) {
              setMinTokenToBlockSwap(data.minTokenToBlockSwap);
            }
            if (
              !silentCatalogSync &&
              typeof data.rpcUrl === 'string' &&
              isValidBlessingRpcUrl(data.rpcUrl)
            ) {
              setCustomRpcUrl(data.rpcUrl);
              setSelectedNetworkDefaultRpcUrl(data.rpcUrl);
            }
          }

          const srvExternalWalletEnabled =
            typeof data.externalWalletEnabled === 'boolean' ? data.externalWalletEnabled : true;
          setExternalWalletEnabled(srvExternalWalletEnabled);

          if (silentCatalogSync) {
            if (!srvExternalWalletEnabled) {
              setWalletMode('ingame');
            }
            return;
          }

          const localPermWallet = loadLocalPermanentInGameWallet();
          const serverInGameAddr =
            typeof data.inGameWalletAddress === 'string' &&
            isValidEvmAddress(data.inGameWalletAddress)
              ? data.inGameWalletAddress
              : localPermWallet?.address && isValidEvmAddress(localPermWallet.address)
              ? localPermWallet.address
              : null;
          const serverExtAddr =
            typeof data.externalWalletAddress === 'string' &&
            isValidEvmAddress(data.externalWalletAddress)
              ? data.externalWalletAddress
              : null;

          if (serverInGameAddr) {
            setInGameWalletAddress(serverInGameAddr);
            saveLocalPermanentInGameWallet(serverInGameAddr, localPermWallet?.privateKey);
          }
          if (serverExtAddr) {
            setExternalWalletAddress(serverExtAddr);
          }

          let storedLocalMode: PlayerWalletMode = null;
          if (playerId && typeof window !== 'undefined') {
            try {
              const rawLocal = window.localStorage.getItem(`bless_default_wallet_mode_${playerId}`);
              if (rawLocal === 'external' || rawLocal === 'ingame') {
                storedLocalMode = rawLocal;
              }
            } catch {
              // Ignorar error de lectura localStorage
            }
          }

          const resolvedMode: PlayerWalletMode = !srvExternalWalletEnabled
            ? 'ingame'
            : data.walletMode === 'external' || data.walletMode === 'ingame'
            ? data.walletMode
            : storedLocalMode;

          setWalletMode(resolvedMode);
          if (resolvedMode) {
            persistDefaultWalletModeLocally(resolvedMode);
          }

          const resolvedAddr =
            resolvedMode === 'ingame'
              ? serverInGameAddr ||
                (typeof data.boundWalletAddress === 'string' &&
                isValidEvmAddress(data.boundWalletAddress)
                  ? data.boundWalletAddress
                  : null)
              : resolvedMode === 'external'
              ? serverExtAddr ||
                (typeof data.boundWalletAddress === 'string' &&
                isValidEvmAddress(data.boundWalletAddress)
                  ? data.boundWalletAddress
                  : null)
              : typeof data.boundWalletAddress === 'string' &&
                isValidEvmAddress(data.boundWalletAddress)
              ? data.boundWalletAddress
              : serverInGameAddr || serverExtAddr || null;

          if (resolvedAddr) {
            setWalletAddress(resolvedAddr);
          }
          if (typeof data.nativeBlessBalance === 'number') {
            setNativeBlessBalance(data.nativeBlessBalance);
          }
          if (typeof data.wblessBalance === 'number') {
            setWblessBalance(data.wblessBalance);
          }

          // Si el jugador tiene seleccionada por defecto su dirección interna o tiene una dirección permanente guardada, sincronizarla automáticamente
          if (
            (resolvedMode === 'ingame' && !data.inGameWalletAddress && playerId) ||
            (localPermWallet?.address && !data.inGameWalletAddress && playerId)
          ) {
            try {
              const createRes = await fetch('/api/wallet/create-ingame', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  playerId,
                  rpcUrl: customRpcUrl.trim(),
                  preferredWallet: localPermWallet || undefined,
                }),
              });
              const createData = await createRes.json();
              if (createRes.ok && createData.ok && typeof createData.walletAddress === 'string') {
                setInGameWalletAddress(createData.walletAddress);
                saveLocalPermanentInGameWallet(createData.walletAddress, createData.privateKey);
                if (resolvedMode === 'ingame' || !resolvedMode) {
                  setWalletAddress(createData.walletAddress);
                }
                if (typeof createData.nativeBlessBalance === 'number') {
                  setNativeBlessBalance(createData.nativeBlessBalance);
                }
                if (typeof createData.wblessBalance === 'number') {
                  setWblessBalance(createData.wblessBalance);
                }
              }
            } catch {
              // Ignorar error transitorio
            }
          } else if (resolvedAddr) {
            void handleRefreshInGameBalances(true, resolvedAddr, resolvedMode);
          }
        })
        .catch(() => {
          // Ignorar errores de red transitorios
        });
    },
    [
      applyNetworkAndTokenSelection,
      customRpcUrl,
      handleRefreshInGameBalances,
      isOpen,
      loadLocalPermanentInGameWallet,
      persistDefaultWalletModeLocally,
      playerId,
      saveLocalPermanentInGameWallet,
    ]
  );

  const refreshPlayerDiviExchangeWallet = useCallback(async () => {
    if (!playerSessionToken || !diviConfig?.enabledForUsers) return;
    try {
      const headers = { Authorization: `Bearer ${playerSessionToken}` };
      const wRes = await fetch('/api/divi/wallet', { headers, cache: 'no-store' });
      const wData = await wRes.json().catch(() => ({}));
      if (wRes.ok && wData.ok && wData.hasWallet && wData.wallet) {
        setDiviWalletInfo({
          publicAddress: wData.wallet.public_address,
          encryptedWalletData: wData.wallet.encrypted_wallet_data || null,
        });
        const bRes = await fetch('/api/divi/wallet/balance', { headers, cache: 'no-store' });
        const bData = await bRes.json().catch(() => ({}));
        if (bRes.ok && bData.ok && bData.balance) {
          setDiviBalance(bData.balance as DiviBalanceSummary);
        }
      } else {
        setDiviWalletInfo(null);
        setDiviBalance(null);
      }
    } catch {
      // ignore transient DIVI balance poll errors
    }
  }, [diviConfig?.enabledForUsers, playerSessionToken]);

  useEffect(() => {
    if (isOpen && isDiviSelected && diviConfig?.enabledForUsers) {
      void refreshPlayerDiviExchangeWallet();
    }
  }, [isOpen, isDiviSelected, diviConfig?.enabledForUsers, refreshPlayerDiviExchangeWallet]);

  const handleSelectDiviMainnet = useCallback(() => {
    if (!diviConfig?.enabledForUsers) return;
    setIsDiviSelected(true);
    setDiviError(null);
    setDiviSuccess(null);
    setDiviInputAmount(
      diviDirection === 'divi_to_block'
        ? String(diviConfig.minDiviToBlockSwap || 10)
        : String(diviConfig.minBlockToDiviSwap || 10000)
    );
    void refreshPlayerDiviExchangeWallet();
  }, [diviConfig, diviDirection, refreshPlayerDiviExchangeWallet]);

  const handleVerifyDiviBuyTxConfirmation = useCallback(
    async (txidToVerify: string) => {
      if (!playerSessionToken || !txidToVerify) return;
      setDiviBusy(true);
      setDiviError(null);
      try {
        const res = await fetch('/api/divi/exchange/buy-block', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${playerSessionToken}`,
          },
          body: JSON.stringify({ txid: txidToVerify }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 202 && data.pendingConfirmation) {
          setDiviPendingBuyTxid(txidToVerify);
          setDiviSuccess(
            lang === 'en'
              ? `TX ${txidToVerify.slice(0, 14)}... detected in mempool (${data.confirmations || 0} conf.). Click "Verify Confirmation" once 1 block is mined to credit Block.`
              : `TX ${txidToVerify.slice(0, 14)}... detectada en mempool (${data.confirmations || 0} conf.). Pulsa "Verificar Confirmación" al alcanzar 1 bloque para acreditar tus Block.`
          );
          return;
        }
        if (!res.ok || !data.ok) {
          throw new Error(
            data.error ||
              (lang === 'en'
                ? 'Could not confirm DIVI deposit yet.'
                : 'No se pudo confirmar el depósito DIVI todavía.')
          );
        }
        setDiviPendingBuyTxid(null);
        const msg =
          lang === 'en'
            ? `DIVI Exchange confirmed! +${Number(data.blocksCredited || 0).toLocaleString()} Block credited.`
            : `¡Exchange DIVI confirmado! +${Number(data.blocksCredited || 0).toLocaleString()} Block acreditados.`;
        setDiviSuccess(msg);
        onSwapCompleted(data.world, msg);
        void refreshPlayerDiviExchangeWallet();
      } catch (err) {
        setDiviError(
          (err as Error)?.message ||
            (lang === 'en'
              ? 'Error verifying DIVI transaction.'
              : 'Error verificando la transacción DIVI.')
        );
      } finally {
        setDiviBusy(false);
      }
    },
    [lang, onSwapCompleted, playerSessionToken, refreshPlayerDiviExchangeWallet]
  );

  const handleExecuteDiviSwap = useCallback(async () => {
    setDiviError(null);
    setDiviSuccess(null);
    if (!diviConfig?.enabledForUsers) {
      setDiviError(
        lang === 'en'
          ? 'DIVI Mainnet Exchange is currently disabled by the administrator.'
          : 'El Exchange DIVI Mainnet está desactivado por el administrador.'
      );
      return;
    }
    if (!playerSessionToken) {
      setDiviError(
        lang === 'en' ? 'Active player session required.' : 'Se requiere sesión activa del jugador.'
      );
      return;
    }
    if (!diviWalletInfo) {
      setDiviError(
        lang === 'en'
          ? 'Create or import your internal DIVI Mainnet wallet first.'
          : 'Primero crea o importa tu Wallet DIVI Mainnet interna.'
      );
      return;
    }
    const amt = Number(diviInputAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setDiviError(lang === 'en' ? 'Enter a valid amount.' : 'Ingresa una cantidad válida.');
      return;
    }

    setDiviBusy(true);
    try {
      if (diviDirection === 'divi_to_block') {
        if (amt + 1e-9 < diviConfig.minDiviToBlockSwap) {
          throw new Error(
            lang === 'en'
              ? `Minimum DIVI to buy Block is ${diviConfig.minDiviToBlockSwap} DIVI.`
              : `El mínimo de DIVI para comprar Block es ${diviConfig.minDiviToBlockSwap} DIVI.`
          );
        }
        if (!diviWalletInfo.encryptedWalletData) {
          throw new Error(
            lang === 'en'
              ? 'Local encrypted DIVI vault missing.'
              : 'Falta la bóveda cifrada local de tu Wallet DIVI.'
          );
        }
        if (!diviWalletPassword) {
          throw new Error(
            lang === 'en'
              ? 'Enter your DIVI wallet password to sign locally.'
              : 'Ingresa la contraseña de tu Wallet DIVI para firmar localmente.'
          );
        }
        if (!gameDiviAddress) {
          throw new Error(
            lang === 'en'
              ? 'Game DIVI pool address unavailable.'
              : 'Dirección DIVI del juego no disponible.'
          );
        }

        const utxoRes = await fetch('/api/divi/wallet/utxos', {
          headers: { Authorization: `Bearer ${playerSessionToken}` },
          cache: 'no-store',
        });
        const utxoData = await utxoRes.json().catch(() => ({}));
        if (!utxoRes.ok || !utxoData.ok) {
          throw new Error(utxoData.error || 'No se pudieron obtener los UTXOs de DIVI Mainnet.');
        }
        const utxos = (utxoData.utxos || []) as DiviUtxo[];
        if (utxos.length === 0) {
          throw new Error(
            lang === 'en'
              ? 'No confirmed DIVI UTXOs available yet.'
              : 'No tienes UTXOs de DIVI confirmados disponibles todavía.'
          );
        }

        const signed = await diviWalletManagerRef.current.buildAndSignLocalSendTransaction({
          encryptedWalletData: diviWalletInfo.encryptedWalletData,
          walletPassword: diviWalletPassword,
          senderAddress: diviWalletInfo.publicAddress,
          recipientAddress: gameDiviAddress,
          amountDivi: amt,
          utxos,
        });

        const broadcastPayload = {
          rawTxHex: signed.rawTxHex,
          recipientAddress: gameDiviAddress,
          amountDivi: amt,
          networkFeeDivi: satoshisToDivi(signed.feeSatoshis),
          spentOutpoints: signed.spentOutpoints,
          transactionType: 'exchange_buy_block',
        };
        DiviGameSecurityManager.assertNoPrivateKeyLeak(broadcastPayload);

        const bRes = await fetch('/api/divi/wallet/broadcast', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${playerSessionToken}`,
          },
          body: JSON.stringify(broadcastPayload),
        });
        const bData = await bRes.json().catch(() => ({}));
        if (!bRes.ok || !bData.ok) {
          throw new Error(bData.error || 'DIVI Mainnet rechazó la transacción firmada.');
        }

        setDiviWalletPassword('');
        setDiviPendingBuyTxid(bData.txid);
        await handleVerifyDiviBuyTxConfirmation(bData.txid);
      } else {
        if (exchangeSellBlocksLocked) {
          throw new Error(
            lang === 'en'
              ? 'Selling Block is locked on Free Base accounts until your first Block purchase.'
              : 'Vender Block está bloqueado en cuentas de Base Gratis hasta que compres Block por primera vez.'
          );
        }
        const intBlocks = Math.floor(amt);
        if (intBlocks < diviConfig.minBlockToDiviSwap) {
          throw new Error(
            lang === 'en'
              ? `Minimum Block to swap for DIVI is ${diviConfig.minBlockToDiviSwap.toLocaleString()} Block.`
              : `El mínimo de Block para cambiar por DIVI es ${diviConfig.minBlockToDiviSwap.toLocaleString()} Block.`
          );
        }
        if (intBlocks > playerBlocks) {
          throw new Error(
            lang === 'en' ? 'Insufficient Block balance.' : 'Saldo insuficiente de Block.'
          );
        }

        const sellRes = await fetch('/api/divi/exchange/sell-block', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${playerSessionToken}`,
          },
          body: JSON.stringify({ blockAmount: intBlocks }),
        });
        const sellData = await sellRes.json().catch(() => ({}));
        if (!sellRes.ok || !sellData.ok) {
          throw new Error(
            sellData.error ||
              (lang === 'en'
                ? 'Could not complete Block → DIVI payout.'
                : 'No se pudo completar el envío de DIVI.')
          );
        }
        const msg =
          lang === 'en'
            ? `Swapped ${intBlocks.toLocaleString()} Block for ${sellData.diviSent} DIVI! TXID: ${String(sellData.txid || '').slice(0, 14)}...`
            : `¡Cambiaste ${intBlocks.toLocaleString()} Block por ${sellData.diviSent} DIVI! TXID: ${String(sellData.txid || '').slice(0, 14)}...`;
        setDiviSuccess(msg);
        onSwapCompleted(sellData.world, msg);
        void refreshPlayerDiviExchangeWallet();
      }
    } catch (err) {
      setDiviError(
        (err as Error)?.message ||
          (lang === 'en' ? 'DIVI exchange error.' : 'Error en el intercambio con DIVI.')
      );
    } finally {
      setDiviBusy(false);
    }
  }, [
    diviConfig,
    diviDirection,
    diviInputAmount,
    diviWalletInfo,
    diviWalletPassword,
    exchangeSellBlocksLocked,
    gameDiviAddress,
    handleVerifyDiviBuyTxConfirmation,
    lang,
    onSwapCompleted,
    playerBlocks,
    playerSessionToken,
    refreshPlayerDiviExchangeWallet,
  ]);

  const handleSelectExchangeNetwork = useCallback(
    (nextNetworkId: string) => {
      if (nextNetworkId === '__DIVI_MAINNET__') {
        handleSelectDiviMainnet();
        return;
      }
      setIsDiviSelected(false);
      const targetNet = enabledNetworks.find((n) => n.id === nextNetworkId);
      if (!targetNet) return;
      const netTokens = enabledTokens.filter((t) => t.networkId === targetNet.id);
      const nextTok = netTokens[0];
      if (!nextTok) return;
      applyNetworkAndTokenSelection(targetNet, nextTok, false);
      setErrorMsg(null);
      setSuccessMsg(null);
      setNativeBlessBalance(0);
      setWblessBalance(0);
      if (direction === 'wbless_to_block') {
        setInputAmount(String(nextTok.minTokenToBlockSwap || 1));
      } else if (!isMainMenuWaitlistExchange) {
        setInputAmount(String(nextTok.minBlockToTokenSwap || DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP));
      }
      if (walletAddress && playerId) {
        setTimeout(() => {
          void handleRefreshInGameBalances(true, walletAddress, walletMode);
        }, 60);
      }
    },
    [
      applyNetworkAndTokenSelection,
      direction,
      enabledNetworks,
      enabledTokens,
      handleRefreshInGameBalances,
      handleSelectDiviMainnet,
      isMainMenuWaitlistExchange,
      playerId,
      walletAddress,
      walletMode,
    ]
  );

  const handleSelectExchangeToken = useCallback(
    (nextTokenId: string) => {
      setIsDiviSelected(false);
      const targetTok = enabledTokens.find((t) => t.id === nextTokenId);
      if (!targetTok) return;
      const targetNet =
        enabledNetworks.find((n) => n.id === targetTok.networkId) || enabledNetworks[0];
      if (!targetNet) return;
      applyNetworkAndTokenSelection(targetNet, targetTok, true);
      setErrorMsg(null);
      setSuccessMsg(null);
      setWblessBalance(0);
      if (direction === 'wbless_to_block') {
        setInputAmount(String(targetTok.minTokenToBlockSwap || 1));
      } else if (!isMainMenuWaitlistExchange) {
        setInputAmount(String(targetTok.minBlockToTokenSwap || DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP));
      }
      if (walletAddress && playerId) {
        setTimeout(() => {
          void handleRefreshInGameBalances(true, walletAddress, walletMode);
        }, 60);
      }
    },
    [
      applyNetworkAndTokenSelection,
      direction,
      enabledNetworks,
      enabledTokens,
      handleRefreshInGameBalances,
      isMainMenuWaitlistExchange,
      playerId,
      walletAddress,
      walletMode,
    ]
  );

  useEffect(() => {
    if (!isOpen) {
      setShowPrivateKey(false);
      return;
    }
    fetchExchangeConfig(false);
  }, [fetchExchangeConfig, isOpen]);

  // Sincronización silenciosa con cambios guardados por el Admin en /admin (sin avisar al usuario)
  useEffect(() => {
    if (!isOpen) return;
    const syncTimer = setInterval(() => {
      fetchExchangeConfig(true);
    }, 8000);
    return () => clearInterval(syncTimer);
  }, [fetchExchangeConfig, isOpen]);

  // Actualizar automáticamente el saldo verdadero según la red y token activos mientras esté abierta la ventana
  useEffect(() => {
    if (!isOpen || !walletMode || !playerId) return;
    const interval = setInterval(() => {
      handleRefreshInGameBalances(true);
    }, 4500);
    return () => clearInterval(interval);
  }, [handleRefreshInGameBalances, isOpen, playerId, walletMode]);

  const handleCopyText = useCallback((text: string, field: 'address' | 'privkey') => {
    if (!text) return;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  }, []);

  /**
   * Conecta o cambia a la red EVM seleccionada por el jugador en el Exchange aceptando HTTP y HTTPS.
   */
  const ensureBlessingChainInWallet = useCallback(
    async (eth: EthereumProvider, rpcOverride?: string) => {
      const targetChainId = activeChainId || BLESSING_CHAIN_ID;
      const targetChainIdHex = activeChainIdHex || '0x' + targetChainId.toString(16);
      const targetRpc =
        rpcOverride && isValidBlessingRpcUrl(rpcOverride)
          ? rpcOverride.trim()
          : isValidBlessingRpcUrl(customRpcUrl)
          ? customRpcUrl.trim()
          : selectedNetworkDefaultRpcUrl || BLESSING_DEFAULT_RPC_URL;

      try {
        const currentChain = (await eth.request({ method: 'eth_chainId' })) as string;
        if (
          typeof currentChain === 'string' &&
          (currentChain.toLowerCase() === targetChainIdHex.toLowerCase() ||
            parseInt(currentChain, 16) === targetChainId)
        ) {
          setChainHex(targetChainIdHex);
          return;
        }
      } catch {
        // Continuar al switch de red
      }

      try {
        await eth.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: targetChainIdHex }],
        });
        setChainHex(targetChainIdHex);
        return;
      } catch (switchErr: unknown) {
        const code = (switchErr as { code?: number })?.code;
        if (code === 4001) {
          throw switchErr;
        }

        const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
        const mixedParams = getEvmNetworkMetamaskParams({
          chainId: targetChainId,
          networkName: activeNetworkName,
          currencySymbol: activeCurrencySymbol,
          currencyDecimals: activeCurrencyDecimals,
          rpcUrl: targetRpc,
          blockExplorerUrl: activeExplorerUrl,
          runtimeOrigin: origin,
          httpsOnlyForMetamask: false,
        });

        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [mixedParams],
          });
          setChainHex(targetChainIdHex);
          return;
        } catch (addErr1: unknown) {
          const errMsg1 = String((addErr1 as Error)?.message || addErr1 || '');
          const addCode1 = (addErr1 as { code?: number })?.code;
          if (addCode1 === 4001) {
            throw addErr1;
          }

          if (
            errMsg1.toLowerCase().includes('https') ||
            errMsg1.toLowerCase().includes('rpcurls') ||
            addCode1 === -32602 ||
            addCode1 === -32603
          ) {
            try {
              const httpsCompatibleParams = getEvmNetworkMetamaskParams({
                chainId: targetChainId,
                networkName: activeNetworkName,
                currencySymbol: activeCurrencySymbol,
                currencyDecimals: activeCurrencyDecimals,
                rpcUrl: targetRpc,
                blockExplorerUrl: activeExplorerUrl,
                runtimeOrigin: origin,
                httpsOnlyForMetamask: true,
              });
              await eth.request({
                method: 'wallet_addEthereumChain',
                params: [httpsCompatibleParams],
              });
              setChainHex(targetChainIdHex);
              return;
            } catch (addErr2: unknown) {
              const addCode2 = (addErr2 as { code?: number })?.code;
              if (addCode2 === 4001) {
                throw addErr2;
              }
              setChainHex(targetChainIdHex);
              return;
            }
          }

          setChainHex(targetChainIdHex);
        }
      }
    },
    [
      activeChainId,
      activeChainIdHex,
      activeCurrencyDecimals,
      activeCurrencySymbol,
      activeExplorerUrl,
      activeNetworkName,
      customRpcUrl,
      selectedNetworkDefaultRpcUrl,
    ]
  );

  const handleAddWblessTokenToWallet = useCallback(async () => {
    if (useNativeCurrencyOnly || !activeTokenContract) return;
    const eth = window.ethereum;
    if (!eth) return;
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const resolvedIcon = resolveRenderableAssetIconUrl(activeTokenIconUrl) || WBLESS_TOKEN_ICON_URL;
      const fullIconUrl =
        resolvedIcon.startsWith('/') && origin ? `${origin}${resolvedIcon}` : resolvedIcon;
      await eth.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: activeTokenContract,
            symbol: activeTokenSymbol,
            decimals: activeTokenDecimals,
            image: fullIconUrl,
          },
        } as unknown as unknown[],
      });
    } catch {
      // Ignorar si la wallet no soporta wallet_watchAsset
    }
  }, [activeTokenContract, activeTokenDecimals, activeTokenIconUrl, activeTokenSymbol, useNativeCurrencyOnly]);

  /**
   * MODO 1: Seleccionar / Conectar con MetaMask u otra wallet externa.
   * Queda guardada como opción por defecto hasta que el jugador seleccione la dirección interna.
   */
  const handleConnectWallet = useCallback(async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!playerId) {
      setErrorMsg(
        lang === 'en'
          ? 'Please log in with your Commander account first.'
          : 'Por favor inicia sesión primero con tu cuenta de Comandante.'
      );
      return;
    }

    if (!isValidBlessingRpcUrl(customRpcUrl)) {
      setErrorMsg(
        lang === 'en'
          ? 'RPC URL must be a valid HTTP or HTTPS URL.'
          : 'La URL RPC debe ser una dirección HTTP o HTTPS válida.'
      );
      return;
    }

    const eth = window.ethereum;

    // Si el usuario estaba usando la dirección interna y ya tenía una wallet externa vinculada y no hay proveedor inyectado, cambiar modo por defecto a la externa guardada
    if (walletMode !== 'external' && externalWalletAddress && isValidEvmAddress(externalWalletAddress) && !eth) {
      setIsBusy(true);
      try {
        const resp = await fetch('/api/wallet/select-mode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            walletMode: 'external',
            rpcUrl: customRpcUrl.trim(),
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          throw new Error(
            data.error ||
              (lang === 'en'
                ? 'Could not select external wallet mode.'
                : 'No se pudo seleccionar el modo de wallet externa.')
          );
        }
        const activeExt = data.walletAddress || externalWalletAddress;
        setWalletMode('external');
        persistDefaultWalletModeLocally('external');
        setWalletAddress(activeExt);
        if (typeof data.nativeBlessBalance === 'number') {
          setNativeBlessBalance(data.nativeBlessBalance);
        }
        if (typeof data.wblessBalance === 'number') {
          setWblessBalance(data.wblessBalance);
        }
        void handleRefreshInGameBalances(true, activeExt, 'external');
        if (data.world) {
          onSwapCompleted(
            data.world,
            lang === 'en'
              ? `External wallet ${data.maskedWallet || activeExt} selected as default.`
              : `Wallet externa ${data.maskedWallet || activeExt} seleccionada por defecto.`
          );
        }
        setSuccessMsg(
          lang === 'en'
            ? `External wallet selected as default: ${activeExt.slice(0, 6)}...${activeExt.slice(-4)}`
            : `Wallet externa seleccionada por defecto: ${activeExt.slice(0, 6)}...${activeExt.slice(-4)}`
        );
      } catch (err: unknown) {
        setErrorMsg(
          (err as Error)?.message ||
            (lang === 'en' ? 'Failed to select external wallet.' : 'Error al seleccionar la wallet externa.')
        );
      } finally {
        setIsBusy(false);
      }
      return;
    }

    if (!eth) {
      setErrorMsg(
        lang === 'en'
          ? 'MetaMask or a compatible EVM wallet was not detected in your browser. Please install or unlock MetaMask to connect.'
          : 'No se detectó MetaMask u otra wallet EVM compatible en tu navegador. Instala o desbloquea MetaMask para conectar.'
      );
      return;
    }

    setIsBusy(true);
    try {
      const accounts = (await eth.request({
        method: 'eth_requestAccounts',
      })) as string[];
      const picked = Array.isArray(accounts) && accounts[0] ? accounts[0].trim() : '';
      if (!isValidEvmAddress(picked)) {
        throw new Error(
          lang === 'en'
            ? 'No valid wallet address returned from MetaMask.'
            : 'MetaMask no devolvió una dirección de wallet válida.'
        );
      }

      try {
        await ensureBlessingChainInWallet(eth, customRpcUrl);
      } catch {
        // Permitir continuar incluso si el usuario pospone el cambio automático de red
      }

      const currentChain = (await eth
        .request({ method: 'eth_chainId' })
        .catch(() => activeChainIdHex)) as string;
      setChainHex(currentChain || activeChainIdHex);

      const resp = await fetch('/api/wallet/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          walletAddress: picked,
          chainId: activeChainId,
          rpcUrl: customRpcUrl.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(
          data.error ||
            (lang === 'en'
              ? 'Could not bind wallet to your account.'
              : 'No se pudo vincular la wallet a tu cuenta.')
        );
      }

      const boundExt = data.walletAddress || picked;
      setWalletMode('external');
      persistDefaultWalletModeLocally('external');
      setExternalWalletAddress(boundExt);
      setWalletAddress(boundExt);
      if (typeof data.inGameWalletAddress === 'string' && isValidEvmAddress(data.inGameWalletAddress)) {
        setInGameWalletAddress(data.inGameWalletAddress);
      }
      if (typeof data.nativeBlessBalance === 'number') {
        setNativeBlessBalance(data.nativeBlessBalance);
      }
      if (typeof data.wblessBalance === 'number') {
        setWblessBalance(data.wblessBalance);
      }
      void handleRefreshInGameBalances(true, boundExt, 'external');
      if (data.world) {
        onSwapCompleted(
          data.world,
          lang === 'en'
            ? `External wallet ${data.maskedWallet || boundExt} connected and set as default.`
            : `Wallet externa ${data.maskedWallet || boundExt} conectada y seleccionada por defecto.`
        );
      }
      setSuccessMsg(
        lang === 'en'
          ? `MetaMask / External wallet connected and set as default: ${boundExt.slice(0, 6)}...${boundExt.slice(-4)}`
          : `MetaMask / Wallet externa conectada y seleccionada por defecto: ${boundExt.slice(0, 6)}...${boundExt.slice(-4)}`
      );
    } catch (err: unknown) {
      setErrorMsg(
        (err as Error)?.message ||
          (lang === 'en' ? 'Failed to connect wallet.' : 'Error al conectar la wallet.')
      );
    } finally {
      setIsBusy(false);
    }
  }, [
    activeChainId,
    activeChainIdHex,
    customRpcUrl,
    ensureBlessingChainInWallet,
    externalWalletAddress,
    handleRefreshInGameBalances,
    lang,
    onSwapCompleted,
    persistDefaultWalletModeLocally,
    playerId,
    walletMode,
  ]);

  /**
   * MODO 2: Seleccionar / Crear la dirección interna única del usuario en el juego.
   * Queda guardada como opción por defecto hasta que el jugador seleccione MetaMask u otra wallet externa.
   */
  const handleCreateInGameWallet = useCallback(async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!playerId) {
      setErrorMsg(
        lang === 'en'
          ? 'Please log in with your Commander account first.'
          : 'Por favor inicia sesión primero con tu cuenta de Comandante.'
      );
      return;
    }

    setIsBusy(true);
    try {
      const localPermWallet = loadLocalPermanentInGameWallet();
      const resp = await fetch('/api/wallet/create-ingame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          rpcUrl: customRpcUrl.trim(),
          preferredWallet: localPermWallet || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(
          data.error ||
            (lang === 'en'
              ? 'Could not create or select your unique in-game wallet.'
              : 'No se pudo crear o seleccionar tu dirección interna en el juego.')
        );
      }

      setWalletMode('ingame');
      persistDefaultWalletModeLocally('ingame');
      setInGameWalletAddress(data.walletAddress);
      setWalletAddress(data.walletAddress);
      saveLocalPermanentInGameWallet(data.walletAddress, data.privateKey);
      if (typeof data.externalWalletAddress === 'string' && isValidEvmAddress(data.externalWalletAddress)) {
        setExternalWalletAddress(data.externalWalletAddress);
      }
      if (typeof data.privateKey === 'string') {
        setInGamePrivateKey(data.privateKey);
      }
      if (typeof data.nativeBlessBalance === 'number') {
        setNativeBlessBalance(data.nativeBlessBalance);
      }
      if (typeof data.wblessBalance === 'number') {
        setWblessBalance(data.wblessBalance);
      }
      void handleRefreshInGameBalances(true, data.walletAddress, 'ingame');

      if (data.world) {
        onSwapCompleted(
          data.world,
          lang === 'en'
            ? `In-game address ${data.maskedWallet || data.walletAddress} selected as default!`
            : `¡Dirección interna en el juego ${data.maskedWallet || data.walletAddress} seleccionada por defecto!`
        );
      }
      setSuccessMsg(
        data.createdNew
          ? lang === 'en'
            ? `Unique In-Game Wallet created and selected as default: ${data.walletAddress}.`
            : `Dirección interna única creada y seleccionada por defecto: ${data.walletAddress}.`
          : lang === 'en'
          ? `Unique In-Game Wallet selected as default: ${data.walletAddress}.`
          : `Dirección interna en el juego seleccionada por defecto: ${data.walletAddress}.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        (err as Error)?.message ||
          (lang === 'en'
            ? 'Failed to select or create in-game wallet.'
            : 'Error al seleccionar o crear la wallet en el juego.')
      );
    } finally {
      setIsBusy(false);
    }
  }, [
    customRpcUrl,
    handleRefreshInGameBalances,
    lang,
    loadLocalPermanentInGameWallet,
    onSwapCompleted,
    persistDefaultWalletModeLocally,
    playerId,
    saveLocalPermanentInGameWallet,
  ]);

  /**
   * Revela la clave privada única del jugador autenticado (ningún otro usuario puede accederla).
   */
  const handleToggleRevealPrivateKey = useCallback(async () => {
    if (showPrivateKey) {
      setShowPrivateKey(false);
      return;
    }
    if (inGamePrivateKey) {
      setShowPrivateKey(true);
      return;
    }
    if (!playerId) return;
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/wallet/reveal-private-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          requesterPlayerId: playerId,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok || typeof data.privateKey !== 'string') {
        throw new Error(
          data.error ||
            (lang === 'en'
              ? 'Could not access your private key.'
              : 'No se pudo acceder a tu clave privada.')
        );
      }
      setInGamePrivateKey(data.privateKey);
      saveLocalPermanentInGameWallet(data.walletAddress || inGameWalletAddress, data.privateKey);
      setShowPrivateKey(true);
    } catch (err: unknown) {
      setErrorMsg(
        (err as Error)?.message ||
          (lang === 'en'
            ? 'Could not retrieve private key.'
            : 'No se pudo obtener la clave privada.')
      );
    }
  }, [inGamePrivateKey, inGameWalletAddress, lang, playerId, saveLocalPermanentInGameWallet, showPrivateKey]);

  const waitForTransactionConfirmation = useCallback(
    async (eth: EthereumProvider, txHash: string): Promise<void> => {
      for (let attempt = 0; attempt < 25; attempt++) {
        try {
          const receipt = (await eth.request({
            method: 'eth_getTransactionReceipt',
            params: [txHash],
          })) as { status?: string } | null;
          if (receipt) {
            if (receipt.status === '0x0') {
              throw new Error(
                lang === 'en'
                  ? 'Transaction reverted on the Blessing blockchain.'
                  : 'La transacción fue revertida en la red Blessing.'
              );
            }
            return;
          }
        } catch (err) {
          if (
            (err as Error)?.message?.includes('reverted') ||
            (err as Error)?.message?.includes('revertida')
          ) {
            throw err;
          }
        }
        await new Promise((r) => setTimeout(r, 1000));
      }
    },
    [lang]
  );

  const sendOrSignBlessTransaction = useCallback(
    async (
      eth: EthereumProvider,
      txParams: { from: string; to: string; value: string; data: string },
      fallbackSignMessage: string
    ): Promise<string> => {
      try {
        const txHash = (await eth.request({
          method: 'eth_sendTransaction',
          params: [txParams],
        })) as string;
        if (typeof txHash === 'string' && txHash.startsWith('0x')) {
          await waitForTransactionConfirmation(eth, txHash);
          return txHash;
        }
      } catch (txErr: unknown) {
        const code = (txErr as { code?: number })?.code;
        const msg = String((txErr as Error)?.message || txErr || '');
        if (
          code === 4001 ||
          msg.toLowerCase().includes('user rejected') ||
          msg.toLowerCase().includes('user denied')
        ) {
          throw txErr;
        }
        const hexMsg = ethers.hexlify(ethers.toUtf8Bytes(fallbackSignMessage));
        const signature = (await eth.request({
          method: 'personal_sign',
          params: [hexMsg, txParams.from],
        })) as string;
        return ethers.keccak256(ethers.toUtf8Bytes(`${fallbackSignMessage}:${signature}`));
      }
      throw new Error(
        lang === 'en'
          ? 'Transaction could not be broadcast.'
          : 'No se pudo transmitir la transacción.'
      );
    },
    [lang, waitForTransactionConfirmation]
  );

  const numericAmount = Number(inputAmount);
  const isValidAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const eligibleSamePriceBlocks = isMainMenuWaitlistExchange
    ? Math.max(0, Math.floor(mainMenuPurchasedBlocks || 0))
    : 0;
  const samePriceRate =
    Number.isFinite(mainMenuPurchaseRateBlocksPerToken) && mainMenuPurchaseRateBlocksPerToken > 0
      ? mainMenuPurchaseRateBlocksPerToken
      : blocksPerToken;
  const isUsingMainMenuSamePriceRefund =
    Boolean(isMainMenuWaitlistExchange) &&
    direction === 'block_to_wbless' &&
    eligibleSamePriceBlocks > 0 &&
    isValidAmount &&
    Math.floor(numericAmount) <= eligibleSamePriceBlocks;

  const samePriceRefundCalc = isUsingMainMenuSamePriceRefund
    ? calculateMainMenuSamePriceTokenRefund({
        requestedBlocksToExchange: Math.floor(numericAmount),
        mainMenuPurchasedBlocks: eligibleSamePriceBlocks,
        playerAvailableBlocks: playerBlocks,
        purchaseRateBlocksPerToken: samePriceRate,
      })
    : null;

  const estimatedOutput =
    direction === 'wbless_to_block'
      ? calculateBlocksFromTokenBuy(numericAmount, blocksPerToken)
      : isUsingMainMenuSamePriceRefund && samePriceRefundCalc?.allowed
      ? samePriceRefundCalc.tokenToReceive
      : isUsingMainMenuSamePriceRefund
      ? Number((Math.floor(numericAmount) / samePriceRate).toFixed(6))
      : calculateTokenFromBlockSell(numericAmount, tokensPerBlock);

  const effectiveMinBlockToTokenSwap =
    isMainMenuWaitlistExchange && eligibleSamePriceBlocks > 0
      ? 1
      : minBlockToTokenSwap;

  // Regla cruzada DIVI: si el jugador compró Block con DIVI, no puede vender Block por otra moneda/token hasta comprar Block primero con esa moneda/token
  const effectiveDiviPurchasedBlocks = Math.max(
    playerDiviPurchasedBlocks || 0,
    serverDiviPurchasedBlocks || 0
  );
  const effectiveUnlockedSellAssetKeys = Array.from(
    new Set([...(playerUnlockedSellExchangeAssetKeys || []), ...(serverUnlockedSellAssetKeys || [])])
  );
  const currentEvmAssetKey = `${String(selectedNetworkId || 'default').trim().toLowerCase()}:${
    useNativeCurrencyOnly
      ? 'native'
      : String(selectedTokenId || 'default').trim().toLowerCase()
  }`;
  const isCrossCurrencySellLocked =
    !isDiviSelected &&
    effectiveDiviPurchasedBlocks > 0 &&
    !effectiveUnlockedSellAssetKeys.includes(currentEvmAssetKey);
  const effectiveEvmSellLocked = exchangeSellBlocksLocked || isCrossCurrencySellLocked;

  const modeButtonStates = getExchangeWalletModeButtonStates(walletMode, externalWalletEnabled);
  const swapGate = canExecuteExchangeSwap({
    walletMode,
    externalWalletEnabled,
    isValidAmount,
    isBusy,
    nativeBlessBalance,
    wblessBalance,
    hasExternalWalletConnected: Boolean(
      walletMode === 'external' && (walletAddress || externalWalletAddress || connectedWalletMasked)
    ),
    direction,
    inputAmount: numericAmount,
    playerBlocks,
    estimatedTxFeeBless: IN_GAME_WALLET_ESTIMATED_TX_FEE_BLESS,
    useNativeCurrencyOnly,
    currencySymbol: activeCurrencySymbol,
    tokenSymbol: activeTokenSymbol,
    minBlockToTokenSwap: effectiveMinBlockToTokenSwap,
    minTokenToBlockSwap,
    exchangeSellBlocksLocked: effectiveEvmSellLocked,
  });

  const numericWithdrawAmount = Number(withdrawAmount);
  const effectiveWithdrawAsset: InGameWalletWithdrawAsset = useNativeCurrencyOnly
    ? 'BLESS'
    : withdrawAsset;
  const withdrawGate = canWithdrawFromInGameWallet({
    walletMode,
    hasCreatedInGameWallet: Boolean(walletMode === 'ingame' && walletAddress),
    asset: effectiveWithdrawAsset,
    amount: numericWithdrawAmount,
    destinationAddress: withdrawDestination,
    sourceAddress: walletAddress,
    nativeBlessBalance,
    wblessBalance,
    isBusy,
  });

  /**
   * Firma, transmite y espera la confirmación real en el nodo RPC configurado (`customRpcUrl`)
   * desde el navegador para la wallet interna del jugador, devolviendo siempre el hash confirmado
   * cuando la transacción ya fue transmitida para que el servidor jamás re-valide contra el saldo post-transferencia.
   */
  const executeBrowserInGameWalletOnChainTx = useCallback(
    async (params: {
      txType: 'withdraw_bless' | 'withdraw_wbless' | 'swap_wbless_to_block' | 'swap_block_to_wbless';
      amount: number;
      toAddress: string;
    }): Promise<{
      confirmedTxHash?: string;
      actualFeeBless?: number;
      postTxNativeBless?: number;
      postTxWbless?: number;
    }> => {
      if (!playerId || !walletAddress || !isValidBlessingRpcUrl(customRpcUrl)) {
        return {};
      }

      let privKey = inGamePrivateKey;
      if (!privKey) {
        try {
          const pkRes = await fetch('/api/wallet/reveal-private-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId, requesterPlayerId: playerId }),
          });
          const pkData = await pkRes.json();
          if (pkRes.ok && pkData.ok && typeof pkData.privateKey === 'string') {
            privKey = pkData.privateKey;
          }
        } catch {
          return {};
        }
      }
      if (!privKey) return {};

      const cleanRpc = customRpcUrl.trim();
      const network = new ethers.Network(activeNetworkName, activeChainId);
      const browserProvider = new ethers.JsonRpcProvider(cleanRpc, network, {
        staticNetwork: network,
      });
      const signer = new ethers.Wallet(privKey, browserProvider);

      let txHash: string | undefined = undefined;
      try {
        let txResponse: ethers.TransactionResponse;
        if (
          params.txType === 'withdraw_bless' ||
          (useNativeCurrencyOnly && params.txType === 'swap_wbless_to_block')
        ) {
          txResponse = await signer.sendTransaction({
            to: params.toAddress,
            value: ethers.parseEther(params.amount.toFixed(6)),
          });
        } else if (params.txType === 'withdraw_wbless' || params.txType === 'swap_wbless_to_block') {
          const contract = new ethers.Contract(
            activeTokenContract || WBLESS_TOKEN_CONTRACT_ADDRESS,
            ERC20_TRANSFER_IFACE,
            signer
          );
          const units = ethers.parseUnits(params.amount.toFixed(6), activeTokenDecimals);
          txResponse = await contract.transfer(params.toAddress, units);
        } else {
          txResponse = await signer.sendTransaction({
            to: params.toAddress,
            value: 0n,
            data: ethers.hexlify(
              ethers.toUtf8Bytes(`BLESS_INGAME_SELL_BLOCK:${playerId}:${params.amount}:${Date.now()}`)
            ),
          });
        }
        txHash = txResponse?.hash;
      } catch (broadcastErr: unknown) {
        const msg = String((broadcastErr as Error)?.message || broadcastErr || '');
        if (
          msg.toLowerCase().includes('insufficient') ||
          msg.toLowerCase().includes('reverted') ||
          msg.toLowerCase().includes('revert') ||
          msg.toLowerCase().includes('gas') ||
          msg.toLowerCase().includes('balance')
        ) {
          throw new Error(
            lang === 'en'
              ? `Transaction rejected before broadcast by Blessing network: ${msg}`
              : `La red Blessing rechazó la transacción antes de enviarla: ${msg}`
          );
        }
        return {};
      }

      if (!txHash || !txHash.startsWith('0x')) {
        return {};
      }

      // Esperar recibo directamente por JSON-RPC para evitar que wrappers estrictos descarten txHash ya transmitido
      let actualFeeBless: number | undefined = undefined;
      for (let attempt = 0; attempt < 30; attempt++) {
        try {
          const recRes = await fetch(cleanRpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: 80 + attempt,
              method: 'eth_getTransactionReceipt',
              params: [txHash],
            }),
          });
          if (recRes.ok) {
            const recJson = await recRes.json();
            const rawReceipt = recJson?.result;
            if (rawReceipt && typeof rawReceipt === 'object') {
              const statusVal = rawReceipt.status;
              if (statusVal === '0x0' || statusVal === 0 || statusVal === '0') {
                throw new Error(
                  lang === 'en'
                    ? 'Transaction reverted on the Blessing network.'
                    : 'La transacción fue revertida por la red Blessing.'
                );
              }
              try {
                const gasUsed = rawReceipt.gasUsed ? BigInt(rawReceipt.gasUsed) : 0n;
                const effGasPrice = rawReceipt.effectiveGasPrice
                  ? BigInt(rawReceipt.effectiveGasPrice)
                  : rawReceipt.gasPrice
                  ? BigInt(rawReceipt.gasPrice)
                  : 0n;
                if (gasUsed > 0n && effGasPrice > 0n) {
                  actualFeeBless = Number(
                    Number(ethers.formatEther(gasUsed * effGasPrice)).toFixed(6)
                  );
                }
              } catch {
                actualFeeBless = undefined;
              }
              break;
            }
          }
        } catch (err) {
          if (
            (err as Error)?.message?.includes('reverted') ||
            (err as Error)?.message?.includes('revertida')
          ) {
            throw err;
          }
        }
        await new Promise((r) => setTimeout(r, 1000));
      }

      const postBalances = await queryRealBalancesFromConfiguredRpc(walletAddress, customRpcUrl);
      return {
        confirmedTxHash: txHash,
        actualFeeBless,
        postTxNativeBless: postBalances.nativeBless,
        postTxWbless: postBalances.wbless,
      };
    },
    [
      activeChainId,
      activeNetworkName,
      activeTokenContract,
      activeTokenDecimals,
      customRpcUrl,
      inGamePrivateKey,
      lang,
      playerId,
      queryRealBalancesFromConfiguredRpc,
      useNativeCurrencyOnly,
      walletAddress,
    ]
  );

  /**
   * Retira moneda nativa (`BLESS`) o token (`WBLESS`) SOLAMENTE desde la dirección creada por el usuario en el juego.
   * Valida estrictamente el saldo real ANTES de transmitir la transacción.
   */
  const handleWithdrawFromInGameWallet = useCallback(async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLastTxHash(null);

    if (!playerId) {
      setErrorMsg(
        lang === 'en'
          ? 'Please log in with your Commander account first.'
          : 'Por favor inicia sesión primero con tu cuenta de Comandante.'
      );
      return;
    }

    if (walletMode !== 'ingame' || !walletAddress) {
      setErrorMsg(
        lang === 'en'
          ? 'You can only withdraw from your own created in-game address, if created and selected.'
          : 'Solamente puedes retirar desde tu propia dirección creada en el juego cuando está seleccionada.'
      );
      return;
    }

    if (!withdrawGate.allowed) {
      setErrorMsg(
        withdrawGate.reason ||
          (lang === 'en'
            ? 'Please check the destination address, asset, and withdrawal amount.'
            : 'Verifica la dirección de destino, el activo y la cantidad a retirar.')
      );
      return;
    }

    setIsBusy(true);
    setTxConfirmationStage(
      lang === 'en'
        ? 'Validating real on-chain balance & gas fee before broadcasting withdrawal...'
        : 'Validando saldo real en la red y costo de gas antes de enviar el retiro...'
    );
    try {
      // 1. Validación estrictamente ANTES de enviar la transacción a la red
      const liveBalances = await queryRealBalancesFromConfiguredRpc(walletAddress, customRpcUrl);
      const effectiveNative =
        typeof liveBalances.nativeBless === 'number' ? liveBalances.nativeBless : nativeBlessBalance;
      const effectiveWbless =
        typeof liveBalances.wbless === 'number' ? liveBalances.wbless : wblessBalance;

      const liveCheck = canWithdrawFromInGameWallet({
        walletMode,
        hasCreatedInGameWallet: true,
        asset: withdrawAsset,
        amount: numericWithdrawAmount,
        destinationAddress: withdrawDestination,
        sourceAddress: walletAddress,
        nativeBlessBalance: effectiveNative,
        wblessBalance: effectiveWbless,
      });
      if (!liveCheck.allowed) {
        setNativeBlessBalance(effectiveNative);
        setWblessBalance(effectiveWbless);
        throw new Error(
          liveCheck.reason ||
            (lang === 'en'
              ? `Insufficient real balance on ${activeNetworkName} to cover withdrawal and transaction fee.`
              : `Saldo real insuficiente en ${activeNetworkName} para cubrir el retiro y el costo de transacción.`)
        );
      }

      setTxConfirmationStage(
        lang === 'en'
          ? `Pre-validation passed. Broadcasting withdrawal and waiting for ${activeNetworkName} confirmation...`
          : `Validación previa aprobada. Enviando retiro y esperando confirmación de ${activeNetworkName}...`
      );

      // 2. Transmitir la transacción solo después de haber aprobado la validación previa
      const browserTx = await executeBrowserInGameWalletOnChainTx({
        txType: withdrawAsset === 'BLESS' ? 'withdraw_bless' : 'withdraw_wbless',
        amount: numericWithdrawAmount,
        toAddress: withdrawDestination.trim(),
      });

      const res = await fetch('/api/wallet/ingame-withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          requesterPlayerId: playerId,
          asset: withdrawAsset,
          amount: numericWithdrawAmount,
          destinationAddress: withdrawDestination.trim(),
          rpcUrl: customRpcUrl.trim(),
          networkId: selectedNetworkIdRef.current || undefined,
          tokenId: selectedTokenIdRef.current || undefined,
          clientObservedNativeBless: effectiveNative,
          clientObservedWbless: effectiveWbless,
          clientConfirmedTxHash: browserTx.confirmedTxHash,
          clientActualFeeBless: browserTx.actualFeeBless,
          clientPostTxNativeBless: browserTx.postTxNativeBless,
          clientPostTxWbless: browserTx.postTxWbless,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            (lang === 'en'
              ? 'Could not process withdrawal from your created in-game address.'
              : 'No se pudo procesar el retiro desde tu dirección creada en el juego.')
        );
      }

      if (typeof data.nativeBlessBalance === 'number') {
        setNativeBlessBalance(data.nativeBlessBalance);
      }
      if (typeof data.wblessBalance === 'number') {
        setWblessBalance(data.wblessBalance);
      }
      setWithdrawAmount('');
      setLastTxHash(data.txHash || null);
      void handleRefreshInGameBalances(true, walletAddress, 'ingame');

      const feeUsed =
        typeof data.networkFeeBless === 'number' ? data.networkFeeBless : withdrawGate.requiredFeeBless;
      const withdrawnAssetLabel =
        data.asset === 'WBLESS' ? activeTokenSymbol : activeCurrencySymbol;
      const msg =
        lang === 'en'
          ? `Withdrawal confirmed by ${activeNetworkName}! Sent ${data.amountSent} ${withdrawnAssetLabel} (Network fee: ${feeUsed} ${activeCurrencySymbol}) from ${walletAddress.slice(0, 8)}... to ${data.destinationAddress}.`
          : `¡Retiro confirmado por ${activeNetworkName}! Enviaste ${data.amountSent} ${withdrawnAssetLabel} (Costo de red: ${feeUsed} ${activeCurrencySymbol}) desde ${walletAddress.slice(0, 8)}... hacia ${data.destinationAddress}.`;

      setSuccessMsg(msg);
      if (data.world) {
        onSwapCompleted(data.world, msg);
      }
    } catch (err: unknown) {
      setErrorMsg(
        (err as Error)?.message ||
          (lang === 'en'
            ? 'Withdrawal from created address failed.'
            : 'Falló el retiro desde tu dirección creada.')
      );
    } finally {
      setIsBusy(false);
      setTxConfirmationStage(null);
    }
  }, [
    activeCurrencySymbol,
    activeNetworkName,
    activeTokenSymbol,
    customRpcUrl,
    executeBrowserInGameWalletOnChainTx,
    handleRefreshInGameBalances,
    lang,
    nativeBlessBalance,
    numericWithdrawAmount,
    onSwapCompleted,
    playerId,
    queryRealBalancesFromConfiguredRpc,
    walletAddress,
    walletMode,
    wblessBalance,
    withdrawAsset,
    withdrawDestination,
    withdrawGate.allowed,
    withdrawGate.reason,
    withdrawGate.requiredFeeBless,
  ]);

  const handleExecuteSwap = useCallback(async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLastTxHash(null);

    if (!playerId) {
      setErrorMsg(
        lang === 'en'
          ? 'Please log in first to perform token swaps.'
          : 'Inicia sesión primero para realizar intercambios.'
      );
      return;
    }
    if (!isValidAmount) {
      setErrorMsg(
        lang === 'en'
          ? 'Enter a valid amount greater than 0.'
          : 'Ingresa una cantidad válida mayor que 0.'
      );
      return;
    }
    if (!hasEnabledExchangeOptions) {
      setErrorMsg(
        lang === 'en'
          ? 'No EVM networks or tokens are currently enabled for exchange by the administrator.'
          : 'No hay redes EVM o tokens habilitados actualmente por el administrador para intercambiar.'
      );
      return;
    }
    if (!isValidBlessingRpcUrl(customRpcUrl)) {
      setErrorMsg(
        lang === 'en'
          ? 'Please enter a valid HTTP or HTTPS RPC URL.'
          : 'Ingresa una URL RPC válida con http:// o https://.'
      );
      return;
    }

    // MODO 2: Intercambio usando la Dirección Interna seleccionada en el juego
    if (walletMode === 'ingame') {
      if (!swapGate.allowed) {
        setErrorMsg(
          swapGate.reason ||
            (lang === 'en'
              ? `Insufficient balance in your internal address to cover the swap and network fee.`
              : `Saldo insuficiente en tu dirección interna para cubrir el intercambio y el costo de red.`)
        );
        return;
      }

      setIsBusy(true);
      setTxConfirmationStage(
        lang === 'en'
          ? 'Validating real on-chain balance before broadcasting swap transaction...'
          : 'Validando saldo real en la red antes de enviar la transacción de intercambio...'
      );
      try {
        // 1. Validación estrictamente ANTES de enviar la transacción a la red
        const liveBalances = walletAddress
          ? await queryRealBalancesFromConfiguredRpc(walletAddress, customRpcUrl)
          : { nativeBless: undefined, wbless: undefined };
        const effectiveNative =
          typeof liveBalances.nativeBless === 'number' ? liveBalances.nativeBless : nativeBlessBalance;
        const effectiveWbless =
          typeof liveBalances.wbless === 'number' ? liveBalances.wbless : wblessBalance;

        const preTxSwapCheck = canExecuteExchangeSwap({
          walletMode: 'ingame',
          isValidAmount: true,
          isBusy: false,
          nativeBlessBalance: effectiveNative,
          wblessBalance: effectiveWbless,
          hasExternalWalletConnected: false,
          direction,
          inputAmount: numericAmount,
          playerBlocks,
          estimatedTxFeeBless: IN_GAME_WALLET_ESTIMATED_TX_FEE_BLESS,
          useNativeCurrencyOnly,
          currencySymbol: activeCurrencySymbol,
          tokenSymbol: activeTokenSymbol,
          minBlockToTokenSwap: effectiveMinBlockToTokenSwap,
          minTokenToBlockSwap,
          exchangeSellBlocksLocked,
        });

        if (!preTxSwapCheck.allowed) {
          setNativeBlessBalance(effectiveNative);
          setWblessBalance(effectiveWbless);
          throw new Error(
            preTxSwapCheck.reason ||
              (lang === 'en'
                ? `Insufficient real balance on ${activeNetworkName} before transaction (${effectiveNative} ${activeCurrencySymbol}, ${effectiveWbless} ${activeTokenSymbol}).`
                : `Saldo real insuficiente en ${activeNetworkName} antes de la transacción (${effectiveNative} ${activeCurrencySymbol}, ${effectiveWbless} ${activeTokenSymbol}).`)
          );
        }

        setTxConfirmationStage(
          lang === 'en'
            ? `Pre-validation passed. Broadcasting transaction and waiting for ${activeNetworkName} confirmation...`
            : `Validación previa aprobada. Transmitiendo transacción y esperando confirmación de ${activeNetworkName}...`
        );

        // 2. Transmitir la transacción solo después de haber aprobado la validación previa
        const browserTx =
          commonPoolAddress && isValidEvmAddress(commonPoolAddress)
            ? await executeBrowserInGameWalletOnChainTx({
                txType:
                  direction === 'wbless_to_block' ? 'swap_wbless_to_block' : 'swap_block_to_wbless',
                amount:
                  direction === 'wbless_to_block'
                    ? numericAmount
                    : estimatedOutput,
                toAddress: commonPoolAddress,
              })
            : {};

        const res = await fetch('/api/exchange/ingame-swap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            direction,
            amount: numericAmount,
            rpcUrl: customRpcUrl.trim(),
            networkId: selectedNetworkIdRef.current || undefined,
            tokenId: selectedTokenIdRef.current || undefined,
            clientObservedNativeBless: effectiveNative,
            clientObservedWbless: effectiveWbless,
            clientConfirmedTxHash: browserTx.confirmedTxHash,
            clientActualFeeBless: browserTx.actualFeeBless,
            clientPostTxNativeBless: browserTx.postTxNativeBless,
            clientPostTxWbless: browserTx.postTxWbless,
            isMainMenuWaitlistExchange: Boolean(isMainMenuWaitlistExchange),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(
            data.error ||
              (lang === 'en'
                ? 'Could not complete swap with your in-game wallet.'
                : 'No se pudo completar el intercambio con tu wallet en el juego.')
          );
        }

        if (typeof data.nativeBlessBalance === 'number') {
          setNativeBlessBalance(data.nativeBlessBalance);
        }
        if (typeof data.wblessBalance === 'number') {
          setWblessBalance(data.wblessBalance);
        }
        setLastTxHash(data.txHash || null);
        void handleRefreshInGameBalances(true, walletAddress, 'ingame');

        const msg =
          direction === 'wbless_to_block'
            ? lang === 'en'
              ? `Swap confirmed on ${activeNetworkName}! Sent ${numericAmount} ${activeExchangeAssetSymbol} and received +${data.blocksCredited ?? estimatedOutput} Block.`
              : `¡Intercambio confirmado en ${activeNetworkName}! Enviaste ${numericAmount} ${activeExchangeAssetSymbol} y recibiste +${data.blocksCredited ?? estimatedOutput} Block.`
            : lang === 'en'
            ? `Swap confirmed on ${activeNetworkName}! Exchanged ${numericAmount} Block and received +${data.wblessSent ?? estimatedOutput} ${activeExchangeAssetSymbol} in your In-Game Wallet.`
            : `¡Intercambio confirmado en ${activeNetworkName}! Cambiaste ${numericAmount} Block y recibiste +${data.wblessSent ?? estimatedOutput} ${activeExchangeAssetSymbol} en tu Wallet del Juego.`;

        setSuccessMsg(msg);
        if (data.world) {
          onSwapCompleted(data.world, msg);
        }
      } catch (err: unknown) {
        setErrorMsg(
          (err as Error)?.message ||
            (lang === 'en'
              ? 'In-game wallet swap failed.'
              : 'Falló el intercambio con la wallet del juego.')
        );
      } finally {
        setIsBusy(false);
        setTxConfirmationStage(null);
      }
      return;
    }

    // MODO 1: Intercambio usando MetaMask u otra wallet externa conectada y seleccionada
    const eth = window.ethereum;
    if (!eth) {
      setErrorMsg(
        lang === 'en'
          ? 'Please connect MetaMask or a compatible EVM wallet to sign the transaction.'
          : 'Debes conectar MetaMask u otra wallet compatible para firmar y pagar la transacción.'
      );
      return;
    }

    setIsBusy(true);
    setTxConfirmationStage(
      lang === 'en'
        ? 'Validating real on-chain balance before requesting wallet signature...'
        : 'Validando saldo real en la red antes de solicitar firma en tu wallet...'
    );
    try {
      let activeAddr = walletAddress || externalWalletAddress;
      if (!activeAddr) {
        const accounts = (await eth.request({
          method: 'eth_requestAccounts',
        })) as string[];
        activeAddr = Array.isArray(accounts) && accounts[0] ? accounts[0].trim() : null;
        if (!activeAddr || !isValidEvmAddress(activeAddr)) {
          throw new Error(
            lang === 'en'
              ? 'Please connect your MetaMask wallet first.'
              : 'Conecta primero tu wallet MetaMask.'
          );
        }
        setExternalWalletAddress(activeAddr);
        setWalletAddress(activeAddr);
      }

      // 1. Validación estrictamente ANTES de enviar la transacción en MetaMask
      const liveExtBalances = await queryRealBalancesFromConfiguredRpc(activeAddr, customRpcUrl);
      if (typeof liveExtBalances.nativeBless === 'number') {
        setNativeBlessBalance(liveExtBalances.nativeBless);
      }
      if (typeof liveExtBalances.wbless === 'number') {
        setWblessBalance(liveExtBalances.wbless);
      }

      if (
        direction === 'wbless_to_block' &&
        !useNativeCurrencyOnly &&
        typeof liveExtBalances.wbless === 'number' &&
        liveExtBalances.wbless + 1e-9 < numericAmount
      ) {
        throw new Error(
          lang === 'en'
            ? `Insufficient real ${activeTokenSymbol} balance before transaction: you requested ${numericAmount} ${activeTokenSymbol} but your address has ${liveExtBalances.wbless} ${activeTokenSymbol}.`
            : `Saldo real insuficiente de ${activeTokenSymbol} antes de la transacción: intentas intercambiar ${numericAmount} ${activeTokenSymbol} pero tu dirección tiene ${liveExtBalances.wbless} ${activeTokenSymbol}.`
        );
      }
      if (
        direction === 'wbless_to_block' &&
        useNativeCurrencyOnly &&
        typeof liveExtBalances.nativeBless === 'number' &&
        liveExtBalances.nativeBless + 1e-9 < numericAmount
      ) {
        throw new Error(
          lang === 'en'
            ? `Insufficient real ${activeCurrencySymbol} balance before transaction: you requested ${numericAmount} ${activeCurrencySymbol} but your address has ${liveExtBalances.nativeBless} ${activeCurrencySymbol}.`
            : `Saldo real insuficiente de moneda nativa ${activeCurrencySymbol} antes de la transacción: intentas intercambiar ${numericAmount} ${activeCurrencySymbol} pero tu dirección tiene ${liveExtBalances.nativeBless} ${activeCurrencySymbol}.`
        );
      }
      if (
        typeof liveExtBalances.nativeBless === 'number' &&
        liveExtBalances.nativeBless <= 0
      ) {
        throw new Error(
          lang === 'en'
            ? `Insufficient native ${activeCurrencySymbol} balance to pay the network fee.`
            : `Saldo real insuficiente de moneda nativa ${activeCurrencySymbol} para pagar el fee de la red.`
        );
      }
      if (direction === 'wbless_to_block' && numericAmount + 1e-9 < minTokenToBlockSwap) {
        throw new Error(
          lang === 'en'
            ? `The minimum ${activeExchangeAssetSymbol} to exchange for Block is ${minTokenToBlockSwap} ${activeExchangeAssetSymbol}.`
            : `El mínimo de ${activeExchangeAssetSymbol} para intercambiar por Block es de ${minTokenToBlockSwap} ${activeExchangeAssetSymbol}.`
        );
      }
      if (direction === 'block_to_wbless' && exchangeSellBlocksLocked) {
        throw new Error(
          lang === 'en'
            ? 'Your account claimed a Free Base: selling Block is disabled until you buy Block for the first time. Once you buy Block, selling is unlocked permanently.'
            : 'Tu cuenta obtuvo una Base Gratis: vender Block en el Exchange está deshabilitado hasta que compres Block por primera vez. Al comprar Block se habilitará para siempre.'
        );
      }
      if (direction === 'block_to_wbless' && numericAmount + 1e-9 < effectiveMinBlockToTokenSwap) {
        throw new Error(
          lang === 'en'
            ? `The minimum Block to exchange for ${activeExchangeAssetSymbol} is ${effectiveMinBlockToTokenSwap.toLocaleString()} Block.`
            : `El mínimo de Block para intercambiar por ${activeExchangeAssetSymbol} es de ${effectiveMinBlockToTokenSwap.toLocaleString()} Block.`
        );
      }
      if (direction === 'block_to_wbless' && numericAmount > playerBlocks) {
        throw new Error(
          lang === 'en'
            ? `Insufficient Block balance (${Math.round(playerBlocks)} Block available).`
            : `Saldo insuficiente de Block (tienes ${Math.round(playerBlocks)} Block).`
        );
      }

      await ensureBlessingChainInWallet(eth, customRpcUrl);

      setTxConfirmationStage(
        lang === 'en'
          ? 'Waiting for wallet signature and network confirmation...'
          : 'Esperando firma en tu wallet y confirmación de la red...'
      );

      let poolAddr = commonPoolAddress;
      if (!poolAddr || !isValidEvmAddress(poolAddr)) {
        const cfgRes = await fetch(`/api/exchange/config?playerId=${encodeURIComponent(playerId)}`);
        const cfgData = await cfgRes.json();
        poolAddr = cfgData.commonPoolAddress;
        setCommonPoolAddress(poolAddr);
      }
      if (!poolAddr || !isValidEvmAddress(poolAddr)) {
        throw new Error(
          lang === 'en'
            ? 'System common pool address is unavailable.'
            : 'La dirección de fondo común del sistema no está disponible.'
        );
      }

      if (direction === 'wbless_to_block') {
        let txHash: string;
        if (useNativeCurrencyOnly) {
          const weiAmount = ethers.parseEther(numericAmount.toFixed(6));
          txHash = await sendOrSignBlessTransaction(
            eth,
            {
              from: activeAddr,
              to: poolAddr,
              value: '0x' + weiAmount.toString(16),
              data: '0x',
            },
            `BLESS_BUY_BLOCK_NATIVE:${activeChainId}:${activeAddr}->${poolAddr}:${numericAmount}:${Date.now()}`
          );
        } else {
          const targetTokenContract = activeTokenContract || WBLESS_TOKEN_CONTRACT_ADDRESS;
          const weiAmount = ethers.parseUnits(numericAmount.toFixed(6), activeTokenDecimals);
          const callData = ERC20_TRANSFER_IFACE.encodeFunctionData('transfer', [
            poolAddr,
            weiAmount,
          ]);

          txHash = await sendOrSignBlessTransaction(
            eth,
            {
              from: activeAddr,
              to: targetTokenContract,
              value: '0x0',
              data: callData,
            },
            `BLESS_BUY_BLOCK:${activeChainId}:${targetTokenContract}:${activeAddr}->${poolAddr}:${numericAmount}:${Date.now()}`
          );
        }

        const confirmRes = await fetch('/api/exchange/confirm-buy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            walletAddress: activeAddr,
            wblessAmount: numericAmount,
            txHash,
            rpcUrl: customRpcUrl.trim(),
            networkId: selectedNetworkIdRef.current || undefined,
            tokenId: selectedTokenIdRef.current || undefined,
            isMainMenuWaitlistExchange: Boolean(isMainMenuWaitlistExchange),
          }),
        });
        const confirmData = await confirmRes.json();
        if (!confirmRes.ok || !confirmData.ok) {
          throw new Error(
            confirmData.error ||
              (lang === 'en'
                ? `Could not confirm ${activeExchangeAssetSymbol} deposit.`
                : `No se pudo confirmar el depósito de ${activeExchangeAssetSymbol}.`)
          );
        }

        if (typeof confirmData.nativeBlessBalance === 'number') {
          setNativeBlessBalance(confirmData.nativeBlessBalance);
        }
        if (typeof confirmData.wblessBalance === 'number') {
          setWblessBalance(confirmData.wblessBalance);
        }
        void handleRefreshInGameBalances(true, activeAddr, 'external');

        setLastTxHash(txHash);
        const blocksCredited = confirmData.blocksCredited ?? estimatedOutput;
        const msg =
          lang === 'en'
            ? `Swap confirmed on ${activeNetworkName}! You sent ${numericAmount} ${activeExchangeAssetSymbol} and received +${blocksCredited} Block.`
            : `¡Intercambio confirmado en ${activeNetworkName}! Enviaste ${numericAmount} ${activeExchangeAssetSymbol} y recibiste +${blocksCredited} Block.`;
        setSuccessMsg(msg);
        if (confirmData.world) {
          onSwapCompleted(confirmData.world, msg);
        }
      } else {
        const claimPayloadText = `BLESS_SWAP_BLOCK_TO_TOKEN:${activeChainId}:${activeExchangeAssetSymbol}:${playerId}:${numericAmount}:${estimatedOutput}:${Date.now()}`;
        const claimPayloadHex = ethers.hexlify(ethers.toUtf8Bytes(claimPayloadText));

        const gasTxHash = await sendOrSignBlessTransaction(
          eth,
          {
            from: activeAddr,
            to: poolAddr,
            value: '0x0',
            data: claimPayloadHex,
          },
          claimPayloadText
        );

        const sellRes = await fetch('/api/exchange/confirm-sell', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            walletAddress: activeAddr,
            blockAmount: numericAmount,
            playerGasTxHash: gasTxHash,
            rpcUrl: customRpcUrl.trim(),
            networkId: selectedNetworkIdRef.current || undefined,
            tokenId: selectedTokenIdRef.current || undefined,
            isMainMenuWaitlistExchange: Boolean(isMainMenuWaitlistExchange),
          }),
        });
        const sellData = await sellRes.json();
        if (!sellRes.ok || !sellData.ok) {
          throw new Error(
            sellData.error ||
              (lang === 'en'
                ? `Could not complete Block to ${activeExchangeAssetSymbol} swap.`
                : `No se pudo completar el intercambio de Block por ${activeExchangeAssetSymbol}.`)
          );
        }

        if (typeof sellData.nativeBlessBalance === 'number') {
          setNativeBlessBalance(sellData.nativeBlessBalance);
        }
        if (typeof sellData.wblessBalance === 'number') {
          setWblessBalance(sellData.wblessBalance);
        }
        void handleRefreshInGameBalances(true, activeAddr, 'external');

        setLastTxHash(sellData.settlementTxHash || gasTxHash);
        const wblessSent = sellData.wblessSent ?? estimatedOutput;
        const msg =
          lang === 'en'
            ? `Swap confirmed on ${activeNetworkName}! You exchanged ${numericAmount} Block and the game wallet sent ${wblessSent} ${activeExchangeAssetSymbol} to your wallet.`
            : `¡Intercambio confirmado en ${activeNetworkName}! Cambiaste ${numericAmount} Block y la wallet del juego envió ${wblessSent} ${activeExchangeAssetSymbol} a tu dirección.`;
        setSuccessMsg(msg);
        if (sellData.world) {
          onSwapCompleted(sellData.world, msg);
        }
      }
    } catch (err: unknown) {
      setErrorMsg(
        (err as Error)?.message ||
          (lang === 'en'
            ? 'Swap transaction failed or was rejected in MetaMask.'
            : 'La transacción de intercambio falló o fue rechazada en MetaMask.')
      );
    } finally {
      setIsBusy(false);
      setTxConfirmationStage(null);
    }
  }, [
    activeChainId,
    activeCurrencySymbol,
    activeExchangeAssetSymbol,
    activeNetworkName,
    activeTokenContract,
    activeTokenDecimals,
    activeTokenSymbol,
    commonPoolAddress,
    customRpcUrl,
    direction,
    effectiveMinBlockToTokenSwap,
    ensureBlessingChainInWallet,
    estimatedOutput,
    executeBrowserInGameWalletOnChainTx,
    externalWalletAddress,
    handleRefreshInGameBalances,
    hasEnabledExchangeOptions,
    isMainMenuWaitlistExchange,
    isValidAmount,
    lang,
    minTokenToBlockSwap,
    nativeBlessBalance,
    numericAmount,
    onSwapCompleted,
    playerBlocks,
    playerId,
    queryRealBalancesFromConfiguredRpc,
    sendOrSignBlessTransaction,
    swapGate.allowed,
    swapGate.reason,
    useNativeCurrencyOnly,
    walletAddress,
    walletMode,
    wblessBalance,
  ]);

  if (!isOpen) return null;

  const displayMaskedWallet =
    walletAddress && isValidEvmAddress(walletAddress)
      ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
      : connectedWalletMasked || null;

  return (
    <div
      data-testid="bless-wbless-swap-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/75 backdrop-blur-sm pointer-events-auto select-text"
    >
      {/* Contenedor 2.5D de la Ventana de Exchange (WBLESS <-> Block) */}
      <div className="relative w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#101c3b] via-[#0a1228] to-[#060a17] border-t-2 border-t-sky-300/75 border-x-2 border-x-sky-500/45 border-b-[7px] border-b-[#02040a] shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden text-white">
        {/* Encabezado 2.5D con Icono Dinámico del Token y Red Seleccionados */}
        <header className="flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-b from-[#172a57] to-[#0d1836] border-b-[3px] border-b-[#040814]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#071026] border border-sky-400/50 border-b-[3px] border-b-slate-950 flex items-center justify-center p-1 shadow-inner">
              <DynamicAssetIcon
                iconUrl={activeExchangeAssetIconUrl}
                symbol={activeExchangeAssetSymbol}
                alt={activeExchangeAssetLabel}
                className="w-9 h-9"
                testId="exchange-header-token-icon"
              />
            </div>
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-sky-300 flex items-center gap-1.5">
                <DynamicAssetIcon
                  iconUrl={resolvedNetworkLogoUrl}
                  symbol={activeCurrencySymbol}
                  alt={activeNetworkName}
                  className="w-4 h-4"
                  testId="exchange-header-network-icon"
                />
                <span>
                  {activeNetworkName} · Chain ID {activeChainId}
                </span>
              </div>
              <h2
                data-testid="exchange-dynamic-title"
                className="font-display text-lg md:text-xl font-extrabold text-white tracking-wide flex items-center gap-2"
              >
                <span>
                  {hasEnabledExchangeOptions
                    ? lang === 'en'
                      ? `Exchange ${activeExchangeAssetSymbol} ⇄ Block`
                      : `Exchange ${activeExchangeAssetSymbol} ⇄ Block`
                    : t.exchangeModalTitle}
                </span>
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-wbless-swap-modal-btn"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-slate-700 to-slate-900 hover:from-slate-600 hover:to-slate-800 text-slate-100 font-extrabold text-xs border-t border-t-slate-400/50 border-b-[3px] border-b-slate-950 cursor-pointer"
          >
            {t.exchangeCloseBtn}
          </button>
        </header>

        <div className="scrollbar-amber p-5 space-y-4 max-h-[84vh] overflow-y-auto">
          {/* Selector de Red Blockchain (EVM) y Token a Utilizar (Configurados y Habilitados por el Admin) */}
          <div
            data-testid="exchange-network-token-selector-panel"
            className="p-3.5 rounded-2xl bg-gradient-to-b from-[#0c1a3a] to-[#070f24] border border-indigo-400/45 border-b-[4px] border-b-[#02050d] space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300">
                {lang === 'en'
                  ? 'Select Blockchain Network & Token to Exchange'
                  : 'Elegir Red Blockchain y Token a Utilizar'}
              </div>
              {hasEnabledExchangeOptions && (
                <span
                  data-testid="exchange-selected-pair-badge"
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-extrabold text-indigo-100"
                >
                  <DynamicAssetIcon
                    iconUrl={activeExchangeAssetIconUrl}
                    symbol={activeExchangeAssetSymbol}
                    alt={activeExchangeAssetLabel}
                    className="w-3.5 h-3.5"
                  />
                  <span>{activeExchangeAssetLabel} ⇄ BLOCK</span>
                </span>
              )}
            </div>

            {hasEnabledExchangeOptions || diviConfig?.enabledForUsers ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-300 mb-1">
                      {lang === 'en' ? 'Blockchain Network' : 'Red Blockchain'}
                    </label>
                    <div className="flex items-center gap-2">
                      {isDiviSelected ? (
                        <DiviLogoIcon className="w-7 h-7 shrink-0" />
                      ) : (
                        <DynamicAssetIcon
                          iconUrl={resolvedNetworkLogoUrl}
                          symbol={activeCurrencySymbol}
                          alt={activeNetworkName}
                          className="w-7 h-7"
                          testId="exchange-selected-network-icon"
                        />
                      )}
                      <select
                        data-testid="exchange-network-select"
                        value={isDiviSelected ? '__DIVI_MAINNET__' : selectedNetworkId}
                        onChange={(e) => handleSelectExchangeNetwork(e.target.value)}
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#040a18] border border-sky-400/45 text-xs font-bold text-white focus:outline-none focus:border-sky-300 cursor-pointer"
                      >
                        {enabledNetworks.map((net) => (
                          <option key={net.id} value={net.id}>
                            {net.networkName} (ID {net.chainId} · {net.currencySymbol})
                          </option>
                        ))}
                        {diviConfig?.enabledForUsers && (
                          <option value="__DIVI_MAINNET__">
                            DIVI Mainnet (DIVI · {lang === 'en' ? 'Native Coin Only' : 'Solo Moneda Nativa'})
                          </option>
                        )}
                      </select>
                    </div>
                  </div>

                  {!isDiviSelected ? (
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-300 mb-1">
                        {lang === 'en' ? 'Token to Exchange with Block' : 'Token a Intercambiar por Block'}
                      </label>
                      <div className="flex items-center gap-2">
                        <DynamicAssetIcon
                          iconUrl={activeExchangeAssetIconUrl}
                          symbol={activeExchangeAssetSymbol}
                          alt={activeExchangeAssetLabel}
                          className="w-7 h-7"
                          testId="exchange-selected-token-icon"
                        />
                        <select
                          data-testid="exchange-token-select"
                          value={selectedTokenId}
                          onChange={(e) => handleSelectExchangeToken(e.target.value)}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#040a18] border border-amber-400/45 text-xs font-bold text-amber-200 focus:outline-none focus:border-amber-300 cursor-pointer"
                        >
                          {selectableTokensCatalog.map((tok) => {
                            const parentNet = enabledNetworks.find((n) => n.id === tok.networkId);
                            return (
                              <option key={tok.id} value={tok.id}>
                                {tok.symbol} — {tok.name}
                                {parentNet ? ` · ${parentNet.networkName}` : ''}
                                {tok.isNativeCurrency
                                  ? lang === 'en'
                                    ? ' (Native)'
                                    : ' (Nativa)'
                                  : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wide text-rose-300 mb-1">
                        {lang === 'en' ? 'Selected Coin (Native Only)' : 'Moneda Seleccionada (Solo Nativa)'}
                      </label>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#190814] border border-rose-400/50 text-xs font-extrabold text-rose-200">
                        <DiviLogoIcon className="w-5 h-5 shrink-0" />
                        <span>DIVI · DIVI Mainnet (IronDivi · {lang === 'en' ? 'No Token' : 'Sin Token'})</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tarjetas / Botones Visuales con el Logo de Cada Red y Cada Token Existente */}
                <div className="space-y-2 pt-1.5 border-t border-indigo-400/20">
                  <div
                    data-testid="exchange-network-logo-pills"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 mr-1">
                      {lang === 'en' ? 'Networks:' : 'Redes:'}
                    </span>
                    {enabledNetworks.map((net) => {
                      const isNetSelected = !isDiviSelected && net.id === selectedNetworkId;
                      const netIcons = resolveExchangeNetworkAndTokenIcons({
                        network: net,
                        useNativeCurrencyOnly: true,
                      });
                      return (
                        <button
                          key={net.id}
                          type="button"
                          data-testid={`exchange-network-pill-${net.id}`}
                          onClick={() => handleSelectExchangeNetwork(net.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                            isNetSelected
                              ? 'bg-sky-500/25 border-sky-300 text-white shadow-[0_0_12px_rgba(56,189,248,0.35)]'
                              : 'bg-[#050b1a] border-slate-700/80 text-slate-300 hover:border-sky-400/60 hover:text-white'
                          }`}
                        >
                          <DynamicAssetIcon
                            iconUrl={netIcons.networkIconUrl}
                            symbol={net.currencySymbol}
                            alt={net.networkName}
                            className="w-4 h-4"
                          />
                          <span>{net.networkName}</span>
                        </button>
                      );
                    })}

                    {diviConfig?.enabledForUsers && (
                      <button
                        type="button"
                        data-testid="exchange-network-pill-divi-mainnet"
                        onClick={handleSelectDiviMainnet}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                          isDiviSelected
                            ? 'bg-rose-500/30 border-rose-300 text-white shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                            : 'bg-[#170914] border-rose-500/45 text-rose-200 hover:border-rose-300 hover:text-white'
                        }`}
                      >
                        <DiviLogoIcon className="w-4 h-4" />
                        <span>DIVI Mainnet (DIVI)</span>
                      </button>
                    )}
                  </div>

                  {!isDiviSelected && enabledTokens.length > 0 && (
                    <div
                      data-testid="exchange-token-logo-pills"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mr-1">
                        {lang === 'en' ? 'Tokens:' : 'Tokens:'}
                      </span>
                      {enabledTokens.map((tok) => {
                        const isTokSelected = !isDiviSelected && tok.id === selectedTokenId;
                        const parentNet = enabledNetworks.find((n) => n.id === tok.networkId);
                        const tokIcons = resolveExchangeNetworkAndTokenIcons({
                          network: parentNet,
                          token: tok,
                          useNativeCurrencyOnly: Boolean(tok.isNativeCurrency),
                        });
                        return (
                          <button
                            key={tok.id}
                            type="button"
                            data-testid={`exchange-token-pill-${tok.id}`}
                            onClick={() => handleSelectExchangeToken(tok.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                              isTokSelected
                                ? 'bg-amber-500/25 border-amber-300 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                                : 'bg-[#050b1a] border-slate-700/80 text-slate-300 hover:border-amber-400/60 hover:text-amber-200'
                            }`}
                          >
                            <DynamicAssetIcon
                              iconUrl={tokIcons.tokenIconUrl}
                              symbol={tok.symbol}
                              alt={tok.name}
                              className="w-4 h-4"
                            />
                            <span>{tok.symbol}</span>
                            {parentNet && (
                              <span className="text-[9px] text-slate-400 font-semibold">
                                ({parentNet.networkName})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div
                data-testid="exchange-no-enabled-options-banner"
                className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs text-amber-200 font-semibold"
              >
                {lang === 'en'
                  ? 'No blockchain networks or tokens are currently enabled for exchange by the administrator.'
                  : 'Actualmente no hay redes blockchain ni tokens habilitados para intercambio por el administrador.'}
              </div>
            )}
          </div>

          {isDiviSelected && diviConfig?.enabledForUsers ? (
            /* PANEL EXCHANGE NATIVO DIVI MAINNET (Sin MetaMask, Sin EVM, Solo Moneda Nativa DIVI) */
            <div
              data-testid="exchange-divi-mainnet-panel"
              className="space-y-3.5"
            >
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1f0a17] via-[#0e1530] to-[#070d1e] border border-rose-400/45 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <DiviLogoIcon className="w-7 h-7 shrink-0" />
                    <div>
                      <div className="text-xs font-black uppercase text-white">
                        DIVI Mainnet ⇄ BLOCK ({lang === 'en' ? 'Native DIVI Only' : 'Solo DIVI Nativo'})
                      </div>
                      <div className="text-[11px] font-mono text-rose-200">
                        1 DIVI = {diviConfig.blocksPerDivi.toLocaleString()} Block · 1 Block ={' '}
                        {diviConfig.diviPerBlock} DIVI
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshPlayerDiviExchangeWallet()}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 text-[11px] font-bold border border-sky-400/35 cursor-pointer"
                  >
                    ⟳ {lang === 'en' ? 'Refresh DIVI' : 'Actualizar DIVI'}
                  </button>
                </div>

                {!diviWalletInfo ? (
                  <div className="p-3.5 rounded-xl bg-amber-950/70 border border-amber-400/50 space-y-2.5">
                    <p className="text-xs text-amber-100 font-semibold">
                      {lang === 'en'
                        ? 'You need to create or import your internal non-custodial DIVI Mainnet wallet before exchanging DIVI ⇄ Block.'
                        : 'Primero crea o importa tu Wallet interna non-custodial de DIVI Mainnet para intercambiar DIVI ⇄ Block.'}
                    </p>
                    {onOpenDiviWallet && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDiviWallet();
                        }}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase cursor-pointer"
                      >
                        {lang === 'en' ? 'Open WALLET DIVI' : 'Abrir WALLET DIVI'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="sm:col-span-2 min-w-0">
                      <div className="text-[10px] uppercase text-slate-400 font-bold">
                        {lang === 'en' ? 'Your Internal DIVI Wallet' : 'Tu Wallet DIVI Interna'}
                      </div>
                      <div className="font-mono text-sky-200 font-bold truncate">
                        {diviWalletInfo.publicAddress}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-emerald-300 font-bold">
                        {lang === 'en' ? 'Confirmed DIVI' : 'DIVI Confirmado'}
                      </div>
                      <div className="font-mono font-black text-white">
                        {(diviBalance?.confirmedDivi ?? 0).toFixed(4)} DIVI
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-indigo-950/60 border border-indigo-400/35 text-[11px] text-indigo-100">
                  {lang === 'en'
                    ? 'Note: Block purchased with DIVI can be exchanged back for DIVI, or for another currency/token only after you first buy Block with that other currency/token.'
                    : 'Nota: Los Block comprados con DIVI pueden cambiarse por DIVI, pero no podrán venderse por otra moneda o token hasta que primero compres Block usando esa otra moneda o token.'}
                </div>
              </div>

              {/* Selector Comprar Block con DIVI vs Cambiar Block por DIVI */}
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#070d1e] border border-rose-500/30">
                <button
                  type="button"
                  data-testid="divi-swap-tab-buy"
                  onClick={() => {
                    setDiviDirection('divi_to_block');
                    setDiviInputAmount(String(diviConfig.minDiviToBlockSwap || 10));
                    setDiviError(null);
                    setDiviSuccess(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    diviDirection === 'divi_to_block'
                      ? 'bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow'
                      : 'bg-[#0d1730] text-slate-300 hover:text-white'
                  }`}
                >
                  <DiviLogoIcon className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Buy Block with DIVI' : 'Comprar Block con DIVI'}</span>
                </button>
                <button
                  type="button"
                  data-testid="divi-swap-tab-sell"
                  disabled={exchangeSellBlocksLocked}
                  onClick={() => {
                    if (exchangeSellBlocksLocked) return;
                    setDiviDirection('block_to_divi');
                    setDiviInputAmount(String(diviConfig.minBlockToDiviSwap || 10000));
                    setDiviError(null);
                    setDiviSuccess(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 ${
                    exchangeSellBlocksLocked
                      ? 'bg-slate-900/70 text-slate-500 opacity-55 cursor-not-allowed'
                      : diviDirection === 'block_to_divi'
                      ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-slate-950 shadow cursor-pointer'
                      : 'bg-[#0d1730] text-slate-300 hover:text-white cursor-pointer'
                  }`}
                >
                  <BlockCoinIcon className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Swap Block for DIVI' : 'Cambiar Block por DIVI'}</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-b from-[#111936] to-[#080f24] border border-rose-400/35 space-y-3">
                <div className="p-3 rounded-xl bg-[#050a18] border border-slate-700/80 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-bold">
                      {diviDirection === 'divi_to_block'
                        ? lang === 'en'
                          ? 'You Pay (DIVI)'
                          : 'Tú Envías (DIVI)'
                        : lang === 'en'
                        ? 'You Pay (Block)'
                        : 'Tú Envías (Block)'}
                    </span>
                    <span className="font-mono text-[11px] text-sky-300">
                      {diviDirection === 'divi_to_block'
                        ? `Min: ${diviConfig.minDiviToBlockSwap} DIVI`
                        : `${lang === 'en' ? 'Balance:' : 'Saldo:'} ${Math.floor(playerBlocks).toLocaleString()} Block (Min: ${diviConfig.minBlockToDiviSwap.toLocaleString()})`}
                    </span>
                  </div>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={diviInputAmount}
                    onChange={(e) => setDiviInputAmount(e.target.value)}
                    data-testid="divi-exchange-amount-input"
                    className="w-full bg-transparent text-2xl font-extrabold font-mono text-white focus:outline-none"
                    placeholder="0.0"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#050a18] border border-emerald-500/30 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {lang === 'en' ? 'You Receive (Estimated):' : 'Recibes (Estimado):'}
                  </span>
                  <span className="text-lg font-black font-mono text-emerald-300">
                    {diviDirection === 'divi_to_block'
                      ? `${Math.floor((Number(diviInputAmount) || 0) * diviConfig.blocksPerDivi).toLocaleString()} BLOCK`
                      : `${((Math.floor(Number(diviInputAmount) || 0)) * diviConfig.diviPerBlock).toFixed(6)} DIVI`}
                  </span>
                </div>

                {diviDirection === 'divi_to_block' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      {lang === 'en'
                        ? 'Your DIVI Wallet Password (Signs Locally Only)'
                        : 'Contraseña de tu Wallet DIVI (Firma Local Únicamente)'}
                    </label>
                    <input
                      type="password"
                      value={diviWalletPassword}
                      onChange={(e) => setDiviWalletPassword(e.target.value)}
                      data-testid="divi-exchange-password-input"
                      placeholder="••••••••"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-400"
                    />
                  </div>
                )}

                {diviError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-950/90 border border-rose-500/60 text-xs text-rose-200 font-semibold"
                  >
                    {diviError}
                  </div>
                )}

                {diviSuccess && (
                  <div
                    role="status"
                    className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-xs text-emerald-200 font-semibold"
                  >
                    {diviSuccess}
                  </div>
                )}

                {diviPendingBuyTxid && (
                  <button
                    type="button"
                    disabled={diviBusy}
                    onClick={() => void handleVerifyDiviBuyTxConfirmation(diviPendingBuyTxid)}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase cursor-pointer disabled:opacity-50"
                  >
                    {diviBusy
                      ? lang === 'en'
                        ? 'Checking Blockchain...'
                        : 'Verificando Blockchain...'
                      : lang === 'en'
                      ? 'Verify Confirmation (1+ conf.) & Credit Block'
                      : 'Verificar Confirmación (1+ conf.) y Acreditar Block'}
                  </button>
                )}

                <button
                  type="button"
                  data-testid="divi-exchange-submit-btn"
                  disabled={diviBusy || !diviWalletInfo}
                  onClick={() => void handleExecuteDiviSwap()}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-rose-500 via-rose-600 to-rose-800 hover:from-rose-400 hover:to-rose-700 text-white font-black text-sm tracking-wide border-t border-rose-200/50 border-b-[4px] border-b-rose-950 shadow-lg cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <DiviLogoIcon className="w-5 h-5" />
                  <span>
                    {diviBusy
                      ? lang === 'en'
                        ? 'Processing on DIVI Mainnet...'
                        : 'Procesando en DIVI Mainnet...'
                      : diviDirection === 'divi_to_block'
                      ? lang === 'en'
                        ? 'Sign Locally & Buy Block with DIVI'
                        : 'Firmar Localmente y Comprar Block con DIVI'
                      : lang === 'en'
                      ? 'Swap Block for Native DIVI'
                      : 'Cambiar Block por DIVI Nativo'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <>
          {/* Selección de Modo de Wallet (El usuario puede usar tanto su dirección interna como MetaMask/otra wallet, quedando por defecto la seleccionada) */}
          <div className="p-3.5 rounded-2xl bg-[#080f22] border border-sky-500/35 border-b-[4px] border-b-[#02050d] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400">
                  {walletMode === 'ingame'
                    ? lang === 'en'
                      ? 'Selected Default: Internal In-Game Address'
                      : 'Seleccionada por Defecto: Dirección Interna en el Juego'
                    : walletMode === 'external'
                    ? lang === 'en'
                      ? 'Selected Default: MetaMask / Connected Wallet'
                      : 'Seleccionada por Defecto: MetaMask / Wallet Conectada'
                    : lang === 'en'
                    ? 'Select Which Wallet to Use (Stays as Default)'
                    : 'Selecciona qué Wallet Utilizar (Se queda por defecto)'}
                </div>
                <div
                  data-testid="swap-connected-wallet-readout"
                  className="text-xs font-mono-num font-bold text-slate-100"
                >
                  {displayMaskedWallet
                    ? `${displayMaskedWallet} · ${activeNetworkName} (${activeChainId})`
                    : lang === 'en'
                    ? 'Not selected — Select MetaMask/External Wallet or Internal In-Game Address'
                    : 'Sin wallet seleccionada — Elige MetaMask/Otra Wallet o tu Dirección Interna'}
                </div>
              </div>

              {walletMode !== 'ingame' && !useNativeCurrencyOnly && (
                <button
                  type="button"
                  data-testid="swap-watch-wbless-btn"
                  onClick={handleAddWblessTokenToWallet}
                  className="px-2.5 py-1.5 rounded-xl bg-[#0d1938] hover:bg-[#142552] text-sky-200 font-extrabold text-[11px] border border-sky-400/40 border-b-[3px] border-b-slate-950 flex items-center gap-1.5 cursor-pointer"
                  title={
                    lang === 'en'
                      ? `Add ${activeTokenSymbol} token & icon to MetaMask`
                      : `Agregar token e icono ${activeTokenSymbol} a MetaMask`
                  }
                >
                  <DynamicAssetIcon
                    iconUrl={activeTokenIconUrl}
                    symbol={activeTokenSymbol}
                    className="w-4 h-4"
                  />
                  <span>+{activeTokenSymbol}</span>
                </button>
              )}
            </div>

            {/* Ambos modos disponibles para seleccionar: la opción elegida queda guardada por defecto hasta que seleccione la otra */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="swap-connect-wallet-btn"
                disabled={isBusy || !modeButtonStates.canConnectExternalWallet}
                onClick={handleConnectWallet}
                className={`px-3.5 py-2.5 rounded-xl font-extrabold text-xs border-t border-b-[3px] shadow transition-all ${
                  !modeButtonStates.canConnectExternalWallet
                    ? 'bg-slate-900/70 text-slate-500 border-t-slate-700 border-b-slate-950 opacity-60 cursor-not-allowed'
                    : modeButtonStates.isExternalSelected
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 border-t-amber-100 border-b-amber-950 ring-2 ring-amber-300/80 cursor-pointer'
                    : 'bg-gradient-to-b from-slate-800 to-slate-900 hover:from-amber-400/90 hover:to-amber-600/90 text-amber-200 hover:text-slate-950 border-t-amber-400/40 border-b-slate-950 cursor-pointer'
                }`}
              >
                {!externalWalletEnabled
                  ? lang === 'en'
                    ? 'MetaMask / External Wallet Disabled by Admin'
                    : 'MetaMask / Otra Wallet Desactivada por Admin'
                  : modeButtonStates.isExternalSelected
                  ? lang === 'en'
                    ? 'MetaMask / Wallet (Default ✓)'
                    : 'MetaMask / Otra Wallet (Por Defecto ✓)'
                  : externalWalletAddress
                  ? lang === 'en'
                    ? 'Use MetaMask / Connected Wallet'
                    : 'Usar MetaMask / Wallet Conectada'
                  : lang === 'en'
                  ? 'Connect & Use MetaMask / Wallet'
                  : 'Conectar y Usar MetaMask / Wallet'}
              </button>

              <button
                type="button"
                data-testid="swap-create-ingame-wallet-btn"
                disabled={isBusy || !modeButtonStates.canCreateInGameWallet}
                onClick={handleCreateInGameWallet}
                className={`px-3.5 py-2.5 rounded-xl font-extrabold text-xs border-t border-b-[3px] shadow transition-all cursor-pointer ${
                  modeButtonStates.isInGameSelected
                    ? 'bg-gradient-to-b from-emerald-300 to-teal-500 text-slate-950 border-t-emerald-100 border-b-teal-950 ring-2 ring-emerald-300/80'
                    : 'bg-gradient-to-b from-slate-800 to-slate-900 hover:from-emerald-400/90 hover:to-teal-600/90 text-emerald-200 hover:text-slate-950 border-t-emerald-400/40 border-b-slate-950'
                }`}
              >
                {modeButtonStates.isInGameSelected
                  ? lang === 'en'
                    ? 'Internal Address (Default ✓)'
                    : 'Dirección Interna (Por Defecto ✓)'
                  : inGameWalletAddress
                  ? lang === 'en'
                    ? 'Use Internal In-Game Address'
                    : 'Usar Dirección Interna del Juego'
                  : lang === 'en'
                  ? 'Create & Use Internal Address'
                  : 'Crear y Usar Dirección Interna'}
              </button>
            </div>

            {/* Panel de Saldo Verdadero cuando usa Wallet Externa (MetaMask u otra wallet) */}
            {walletMode === 'external' && walletAddress && (
              <div
                data-testid="external-wallet-balances-panel"
                className="p-2.5 rounded-xl bg-[#050b19] border border-sky-500/35 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-3 font-mono-num">
                  <span className="text-slate-300 flex items-center gap-1">
                    <DynamicAssetIcon
                      iconUrl={resolvedNetworkLogoUrl}
                      symbol={activeCurrencySymbol}
                      className="w-3.5 h-3.5"
                    />
                    <span>{activeCurrencySymbol}:</span>
                    <strong className="text-white">{nativeBlessBalance}</strong>
                  </span>
                  {!useNativeCurrencyOnly && (
                    <span className="text-slate-300 flex items-center gap-1">
                      <DynamicAssetIcon
                        iconUrl={resolvedTokenLogoUrl}
                        symbol={activeTokenSymbol}
                        className="w-3.5 h-3.5"
                      />
                      <span>{activeTokenSymbol}:</span>
                      <strong className="text-sky-300">{wblessBalance}</strong>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  data-testid="swap-refresh-external-balances-btn"
                  onClick={() => handleRefreshInGameBalances(false)}
                  className="px-2 py-1 rounded-lg bg-sky-900/70 hover:bg-sky-800 border border-sky-400/40 text-sky-200 text-[10px] font-extrabold cursor-pointer"
                >
                  {lang === 'en' ? 'Sync Balance ↻' : 'Actualizar Saldo ↻'}
                </button>
              </div>
            )}

            {/* Panel Exclusivo de la Wallet Creada en el Juego: Dirección Única, Clave Privada, Depósito y Retiro (BLESS + WBLESS) */}
            {walletMode === 'ingame' && (
              <div
                data-testid="ingame-wallet-details-panel"
                className="p-3 rounded-xl bg-[#050b19] border border-emerald-500/40 space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                    {lang === 'en'
                      ? 'Your Unique In-Game Deposit Address (Exclusive to You)'
                      : 'Tu Dirección Única en el Juego (Exclusiva para tu Usuario)'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {walletAddress && (
                      <button
                        type="button"
                        data-testid="swap-copy-ingame-address-btn"
                        onClick={() => handleCopyText(walletAddress, 'address')}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-[10px] font-extrabold cursor-pointer"
                      >
                        {copiedField === 'address'
                          ? lang === 'en'
                            ? 'Copied!'
                            : '¡Copiada!'
                          : lang === 'en'
                          ? 'Copy Address'
                          : 'Copiar Dirección'}
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="swap-reveal-private-key-btn"
                      onClick={handleToggleRevealPrivateKey}
                      className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold cursor-pointer"
                    >
                      {showPrivateKey
                        ? lang === 'en'
                          ? 'Hide Private Key'
                          : 'Ocultar Clave Privada'
                        : lang === 'en'
                        ? 'View Private Key'
                        : 'Ver Clave Privada'}
                    </button>
                  </div>
                </div>

                <div
                  data-testid="ingame-wallet-full-address"
                  className="px-2.5 py-1.5 rounded-lg bg-[#030711] border border-slate-800 font-mono-num text-[11px] text-sky-200 break-all flex items-center justify-between gap-2"
                >
                  <span>
                    {walletAddress ||
                      (lang === 'en'
                        ? 'Synchronizing your unique internal address...'
                        : 'Sincronizando tu dirección interna única...')}
                  </span>
                  {!walletAddress && (
                    <button
                      type="button"
                      onClick={handleCreateInGameWallet}
                      className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-extrabold text-[10px] cursor-pointer"
                    >
                      {lang === 'en' ? 'Load Address' : 'Cargar Dirección'}
                    </button>
                  )}
                </div>

                {showPrivateKey && inGamePrivateKey && (
                  <div
                    data-testid="swap-private-key-panel"
                    className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase text-amber-300">
                        {lang === 'en'
                          ? 'Private Key (Exclusive & Confidential — Do Not Share)'
                          : 'Clave Privada (Exclusiva y Confidencial — Ningún Otro Usuario Tiene Acceso)'}
                      </span>
                      <button
                        type="button"
                        data-testid="swap-copy-private-key-btn"
                        onClick={() => handleCopyText(inGamePrivateKey, 'privkey')}
                        className="px-2 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 text-[10px] font-extrabold cursor-pointer"
                      >
                        {copiedField === 'privkey'
                          ? lang === 'en'
                            ? 'Copied!'
                            : '¡Copiada!'
                          : lang === 'en'
                          ? 'Copy Private Key'
                          : 'Copiar Clave Privada'}
                      </button>
                    </div>
                    <div
                      data-testid="swap-private-key-readout"
                      className="font-mono-num text-[11px] text-amber-100 break-all bg-black/50 px-2 py-1 rounded"
                    >
                      {inGamePrivateKey}
                    </div>
                  </div>
                )}

                {/* Estado de Depósito de Moneda Nativa (y Token si no está en modo solo moneda nativa) */}
                <div className={`grid grid-cols-1 ${useNativeCurrencyOnly ? '' : 'sm:grid-cols-2'} gap-2 pt-1`}>
                  <div
                    data-testid="ingame-wallet-native-balance-card"
                    className={`p-2 rounded-lg border ${
                      swapGate.hasNativeDeposit
                        ? 'bg-emerald-950/35 border-emerald-500/50'
                        : 'bg-rose-950/30 border-rose-500/45'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-300 font-bold flex items-center gap-1">
                        <DynamicAssetIcon
                          iconUrl={resolvedNetworkLogoUrl}
                          symbol={activeCurrencySymbol}
                          className="w-3.5 h-3.5"
                        />
                        <span>
                          {useNativeCurrencyOnly
                            ? lang === 'en'
                              ? `Native Currency (${activeCurrencySymbol} · Exchange & Fee)`
                              : `Moneda Nativa (${activeCurrencySymbol} · Exchange y Fee)`
                            : lang === 'en'
                            ? `Native (${activeCurrencySymbol} · Network Fee)`
                            : `Moneda Nativa (${activeCurrencySymbol} · Fee Red)`}
                        </span>
                      </span>
                      <span
                        className={`font-extrabold ${
                          swapGate.hasNativeDeposit ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {swapGate.hasNativeDeposit
                          ? lang === 'en'
                            ? 'READY ✓'
                            : 'LISTO ✓'
                          : lang === 'en'
                          ? 'DEPOSIT REQUIRED'
                          : 'FALTA DEPOSITAR'}
                      </span>
                    </div>
                    <div className="font-mono-num font-extrabold text-sm text-white mt-0.5">
                      {nativeBlessBalance} {activeCurrencySymbol}
                    </div>
                  </div>

                  {!useNativeCurrencyOnly && (
                    <div
                      data-testid="ingame-wallet-wbless-balance-card"
                      className={`p-2 rounded-lg border ${
                        swapGate.hasWblessDeposit
                          ? 'bg-emerald-950/35 border-emerald-500/50'
                          : 'bg-rose-950/30 border-rose-500/45'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-300 font-bold flex items-center gap-1">
                          <DynamicAssetIcon
                            iconUrl={resolvedTokenLogoUrl}
                            symbol={activeTokenSymbol}
                            className="w-3.5 h-3.5"
                          />
                          <span>
                            {lang === 'en'
                              ? `Token (${activeTokenSymbol} · Exchange)`
                              : `Token (${activeTokenSymbol} · Exchange)`}
                          </span>
                        </span>
                        <span
                          className={`font-extrabold ${
                            swapGate.hasWblessDeposit ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {swapGate.hasWblessDeposit
                            ? lang === 'en'
                              ? 'READY ✓'
                              : 'LISTO ✓'
                            : lang === 'en'
                            ? 'DEPOSIT REQUIRED'
                            : 'FALTA DEPOSITAR'}
                        </span>
                      </div>
                      <div className="font-mono-num font-extrabold text-sm text-white mt-0.5">
                        {wblessBalance} {activeTokenSymbol}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <span
                    className={`text-[11px] font-semibold ${
                      swapGate.hasBothRequiredDeposits ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {useNativeCurrencyOnly
                      ? swapGate.hasNativeDeposit
                        ? lang === 'en'
                          ? `Native ${activeCurrencySymbol} is deposited — Swap button enabled (no token needed)!`
                          : `Tienes depositada la moneda nativa ${activeCurrencySymbol} — ¡Botón de intercambio habilitado (sin necesidad de token)!`
                        : lang === 'en'
                        ? `Deposit native ${activeCurrencySymbol} in this address to enable the swap button.`
                        : `Deposita la moneda nativa (${activeCurrencySymbol}) en esta dirección para habilitar el botón de intercambio (modo solo moneda nativa).`
                      : swapGate.hasBothRequiredDeposits
                      ? lang === 'en'
                        ? `Both ${activeCurrencySymbol} (network fee) and ${activeTokenSymbol} are deposited — Swap button enabled!`
                        : `Tienes depositados tanto ${activeCurrencySymbol} (fee de la red) como ${activeTokenSymbol} — ¡Botón de intercambio habilitado!`
                      : lang === 'en'
                      ? `Deposit both native ${activeCurrencySymbol} (to pay network fee) and ${activeTokenSymbol} token in this address to enable the swap button.`
                      : `En esta dirección debes depositar tanto de la moneda nativa (${activeCurrencySymbol}, para pagar el fee de la red) como del token ${activeTokenSymbol}. Al tener de ambas se habilita el botón de intercambio.`}
                  </span>
                  <button
                    type="button"
                    data-testid="swap-refresh-ingame-balances-btn"
                    onClick={() => handleRefreshInGameBalances(false)}
                    className="px-2.5 py-1 rounded-lg bg-sky-900/70 hover:bg-sky-800 border border-sky-400/40 text-sky-200 text-[10px] font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    {lang === 'en' ? 'Check Deposits ↻' : 'Verificar Depósitos ↻'}
                  </button>
                </div>

                {/* Sección de Retiro Exclusiva desde la Dirección Creada por el Usuario */}
                <div
                  data-testid="ingame-wallet-withdraw-section"
                  className="pt-2.5 mt-2 border-t border-emerald-500/30 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                      {useNativeCurrencyOnly
                        ? lang === 'en'
                          ? `Withdraw from Your Created Address (Native ${activeCurrencySymbol})`
                          : `Retirar de tu Dirección Creada (Moneda Nativa ${activeCurrencySymbol})`
                        : lang === 'en'
                        ? `Withdraw from Your Created Address (${activeCurrencySymbol} or ${activeTokenSymbol})`
                        : `Retirar de tu Dirección Creada (Moneda Nativa ${activeCurrencySymbol} o Token ${activeTokenSymbol})`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="ingame-withdraw-asset-bless-btn"
                        onClick={() => setWithdrawAsset('BLESS')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border flex items-center gap-1 cursor-pointer transition-all ${
                          effectiveWithdrawAsset === 'BLESS'
                            ? 'bg-emerald-500 text-slate-950 border-emerald-200 shadow'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        <DynamicAssetIcon
                          iconUrl={resolvedNetworkLogoUrl}
                          symbol={activeCurrencySymbol}
                          className="w-3.5 h-3.5"
                        />
                        <span>
                          {lang === 'en'
                            ? `Native ${activeCurrencySymbol}`
                            : `Moneda Nativa (${activeCurrencySymbol})`}
                        </span>
                      </button>
                      {!useNativeCurrencyOnly && (
                        <button
                          type="button"
                          data-testid="ingame-withdraw-asset-wbless-btn"
                          onClick={() => setWithdrawAsset('WBLESS')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border flex items-center gap-1 cursor-pointer transition-all ${
                            effectiveWithdrawAsset === 'WBLESS'
                              ? 'bg-sky-400 text-slate-950 border-sky-100 shadow'
                              : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                          }`}
                        >
                          <DynamicAssetIcon
                            iconUrl={resolvedTokenLogoUrl}
                            symbol={activeTokenSymbol}
                            className="w-3.5 h-3.5"
                          />
                          <span>
                            {lang === 'en'
                              ? `Token ${activeTokenSymbol}`
                              : `Token (${activeTokenSymbol})`}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-7">
                      <input
                        type="text"
                        data-testid="ingame-withdraw-destination-input"
                        value={withdrawDestination}
                        onChange={(e) => setWithdrawDestination(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'Destination address (0x...)'
                            : 'Dirección de destino para retirar (0x...)'
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#030711] border border-sky-500/35 text-slate-100 font-mono-num text-[11px] focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    <div className="sm:col-span-5 flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        data-testid="ingame-withdraw-amount-input"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? `Amount (${withdrawAsset})`
                            : `Cantidad (${withdrawAsset})`
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#030711] border border-sky-500/35 text-slate-100 font-mono-num text-[11px] focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        data-testid="ingame-withdraw-max-btn"
                        onClick={() => {
                          setWithdrawAmount(
                            withdrawGate.maxWithdrawableAmount > 0
                              ? String(withdrawGate.maxWithdrawableAmount)
                              : '0'
                          );
                        }}
                        className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-extrabold text-[10px] border border-amber-400/30 cursor-pointer"
                        title={
                          lang === 'en'
                            ? `Max withdrawable after reserving ~${withdrawGate.requiredFeeBless} ${activeCurrencySymbol} network fee`
                            : `Máximo retirable reservando ~${withdrawGate.requiredFeeBless} ${activeCurrencySymbol} para costo de transacción`
                        }
                      >
                        MAX
                      </button>
                    </div>
                  </div>

                  {/* Información de Costo Estimado de Transacción y Validación de Saldo Suficiente (Retiro + Fee) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-num text-slate-300 bg-[#030711]/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span>
                      {lang === 'en'
                        ? `Est. Network Fee: ~${withdrawGate.requiredFeeBless} ${activeCurrencySymbol}`
                        : `Costo Est. de Transacción: ~${withdrawGate.requiredFeeBless} ${activeCurrencySymbol}`}
                    </span>
                    <span className="text-sky-300">
                      {lang === 'en'
                        ? `Max Withdrawable: ${withdrawGate.maxWithdrawableAmount} ${effectiveWithdrawAsset === 'BLESS' ? activeCurrencySymbol : activeTokenSymbol}`
                        : `Máx. Retirable (cubriendo fee): ${withdrawGate.maxWithdrawableAmount} ${effectiveWithdrawAsset === 'BLESS' ? activeCurrencySymbol : activeTokenSymbol}`}
                    </span>
                  </div>

                  {withdrawAmount.trim() !== '' &&
                    Number(withdrawAmount) > 0 &&
                    !withdrawGate.allowed &&
                    withdrawGate.reason && (
                      <div
                        data-testid="ingame-withdraw-validation-hint"
                        className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/50 text-[11px] text-rose-200 font-semibold"
                      >
                        {withdrawGate.reason}
                      </div>
                    )}

                  <button
                    type="button"
                    data-testid="ingame-withdraw-submit-btn"
                    disabled={!withdrawGate.allowed}
                    onClick={handleWithdrawFromInGameWallet}
                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-b from-emerald-400 via-teal-500 to-teal-700 hover:from-emerald-300 hover:to-teal-600 text-slate-950 font-extrabold text-xs border-t border-t-emerald-100 border-b-[3px] border-b-teal-950 shadow transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {lang === 'en'
                      ? `Withdraw ${effectiveWithdrawAsset === 'BLESS' ? activeCurrencySymbol : activeTokenSymbol} from Created Address`
                      : `Retirar ${effectiveWithdrawAsset === 'BLESS' ? `Moneda Nativa (${activeCurrencySymbol})` : `Token (${activeTokenSymbol})`} de mi Dirección Creada`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {isMainMenuWaitlistExchange && (
            <div
              data-testid="main-menu-same-price-guarantee-banner"
              className="p-3.5 rounded-2xl bg-gradient-to-b from-emerald-950/85 to-[#061814] border border-emerald-400/50 border-b-[4px] border-b-[#020a08] space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                  {lang === 'en'
                    ? 'Main Menu Waiting Queue Exchange — Same-Price Refund Guarantee'
                    : 'Intercambio del Menú Principal (Lista de Espera) — Garantía de Mismo Precio'}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-mono-num font-extrabold text-[11px]">
                  1 {activeExchangeAssetSymbol} ⇄ {samePriceRate} BLOCK
                </span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                {lang === 'en'
                  ? `Exclusively in this Main Menu waiting queue section, you can exchange the Block you bought here back into ${activeExchangeAssetSymbol} at the exact same price you bought it (${samePriceRate} Block = 1 ${activeExchangeAssetSymbol}) whenever you want if the wait is too long.`
                  : `Exclusivamente en esta sección de intercambio del Menú Principal, puedes cambiar nuevamente por ${activeExchangeAssetSymbol} la cantidad de Block que compraste aquí al mismo precio que lo compraste (${samePriceRate} Block = 1 ${activeExchangeAssetSymbol}) cuando así lo quieras por si la espera es de mucho tiempo.`}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-500/25">
                <span className="text-[11px] font-mono-num text-emerald-200">
                  {lang === 'en'
                    ? `Block bought in Main Menu (eligible for same-price return): `
                    : `Block comprado en Menú Principal (cambiable al mismo precio): `}
                  <strong className="text-white">
                    {eligibleSamePriceBlocks.toLocaleString()} Block
                  </strong>{' '}
                  ({Number((eligibleSamePriceBlocks / samePriceRate).toFixed(4))}{' '}
                  {activeExchangeAssetSymbol})
                </span>
                {eligibleSamePriceBlocks > 0 && (
                  <button
                    type="button"
                    data-testid="main-menu-return-same-price-btn"
                    onClick={() => {
                      const maxReturnable = Math.min(
                        Math.floor(playerBlocks),
                        eligibleSamePriceBlocks
                      );
                      setDirection('block_to_wbless');
                      setInputAmount(String(maxReturnable > 0 ? maxReturnable : eligibleSamePriceBlocks));
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-extrabold text-[11px] border-t border-t-amber-100 border-b-[2px] border-b-amber-950 cursor-pointer"
                  >
                    {lang === 'en'
                      ? 'Return Block at Same Price ↺'
                      : 'Cambiar Block al Mismo Precio ↺'}
                  </button>
                )}
              </div>
            </div>
          )}

          {exchangeSellBlocksLocked && (
            <div
              data-testid="exchange-sell-locked-notice"
              className="p-3 rounded-xl bg-amber-950/50 border border-amber-400/45 text-xs text-amber-100 leading-relaxed"
            >
              <strong className="text-amber-300">
                {lang === 'en'
                  ? '🔒 Sell Block Disabled (Free Base Account): '
                  : '🔒 Venta de Block Deshabilitada (Base Gratis): '}
              </strong>
              {lang === 'en'
                ? 'Because you claimed a Free Base, selling Block is disabled and only buying Block is enabled. As soon as you buy Block once, selling Block will be unlocked permanently.'
                : 'Al obtener Base Gratis, el Exchange solo está habilitado para comprar Block. Cuando compres Block por primera vez, se habilitará la venta de Block para siempre.'}
            </div>
          )}

          {isCrossCurrencySellLocked && !exchangeSellBlocksLocked && (
            <div
              data-testid="swap-cross-currency-divi-lock-banner"
              className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/55 text-xs text-rose-100 leading-relaxed"
            >
              <strong className="text-rose-300">
                {lang === 'en'
                  ? `🔒 Sell Block for ${activeExchangeAssetSymbol} Locked (Bought with DIVI): `
                  : `🔒 Venta de Block por ${activeExchangeAssetSymbol} Bloqueada (Compra con DIVI): `}
              </strong>
              {lang === 'en'
                ? `Because you bought Block using DIVI, you cannot sell Block for ${activeExchangeAssetSymbol} until you first buy Block using ${activeExchangeAssetSymbol}.`
                : `Como compraste Block con DIVI, no puedes vender Block por ${activeExchangeAssetSymbol} hasta que primero compres Block usando ${activeExchangeAssetSymbol}.`}
            </div>
          )}

          {/* Selector Tipo Swap: Comprar Block con WBLESS vs Cambiar Block por WBLESS */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#070d1e] border border-sky-500/30">
            <button
              type="button"
              data-testid="swap-tab-buy-block"
              onClick={() => {
                setDirection('wbless_to_block');
                setInputAmount(String(minTokenToBlockSwap));
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 px-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer border-t border-b-[3px] flex items-center justify-center gap-2 ${
                direction === 'wbless_to_block'
                  ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border-t-sky-200 border-b-blue-950 shadow'
                  : 'bg-[#0d1730] text-slate-300 border-t-transparent border-b-[#040812] hover:text-white'
              }`}
            >
              <DynamicAssetIcon
                iconUrl={activeExchangeAssetIconUrl}
                symbol={activeExchangeAssetSymbol}
                className="w-4 h-4"
              />
              <span>
                {lang === 'en'
                  ? `Buy Block with ${activeExchangeAssetSymbol}`
                  : `Comprar Block con ${activeExchangeAssetSymbol}`}
              </span>
            </button>

            <button
              type="button"
              data-testid="swap-tab-sell-block"
              disabled={effectiveEvmSellLocked}
              title={
                exchangeSellBlocksLocked
                  ? lang === 'en'
                    ? 'Buy Block first to unlock selling Block permanently'
                    : 'Compra Block primero para habilitar la venta de Block para siempre'
                  : isCrossCurrencySellLocked
                  ? lang === 'en'
                    ? `Buy Block with ${activeExchangeAssetSymbol} first to unlock selling into ${activeExchangeAssetSymbol}`
                    : `Compra Block con ${activeExchangeAssetSymbol} primero para habilitar la venta por ${activeExchangeAssetSymbol}`
                  : undefined
              }
              onClick={() => {
                if (effectiveEvmSellLocked) return;
                setDirection('block_to_wbless');
                const defaultSellAmt =
                  isMainMenuWaitlistExchange && eligibleSamePriceBlocks > 0
                    ? Math.min(Math.floor(playerBlocks), eligibleSamePriceBlocks) || eligibleSamePriceBlocks
                    : effectiveMinBlockToTokenSwap;
                setInputAmount(String(defaultSellAmt));
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 px-3 rounded-xl font-extrabold text-xs transition-all border-t border-b-[3px] flex items-center justify-center gap-2 ${
                effectiveEvmSellLocked
                  ? 'bg-slate-900/70 text-slate-500 border-t-transparent border-b-slate-950 opacity-55 cursor-not-allowed'
                  : direction === 'block_to_wbless'
                  ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-slate-950 border-t-emerald-100 border-b-teal-950 shadow cursor-pointer'
                  : 'bg-[#0d1730] text-slate-300 border-t-transparent border-b-[#040812] hover:text-white cursor-pointer'
              }`}
            >
              <BlockCoinIcon className="w-4 h-4" />
              <span>
                {effectiveEvmSellLocked
                  ? lang === 'en'
                    ? '🔒 Sell Block Locked'
                    : '🔒 Vender Block (Bloqueado)'
                  : isMainMenuWaitlistExchange && eligibleSamePriceBlocks > 0
                  ? lang === 'en'
                    ? `Return Block for ${activeExchangeAssetSymbol} (Same Price)`
                    : `Devolver Block por ${activeExchangeAssetSymbol} (Mismo Precio)`
                  : lang === 'en'
                  ? `Swap Block for ${activeExchangeAssetSymbol}`
                  : `Cambiar Block por ${activeExchangeAssetSymbol}`}
              </span>
            </button>
          </div>

          {/* Caja Principal 2.5D Tipo Swap */}
          <div className="space-y-2.5 p-4 rounded-2xl bg-gradient-to-b from-[#0d1836] to-[#080f24] border border-sky-400/35 border-b-[4px] border-b-[#02050c]">
            {/* Entrada: Tú Envías */}
            <div className="p-3.5 rounded-xl bg-[#050a18] border border-slate-700/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold">{t.exchangeYouPay}</span>
                <span className="font-mono-num text-[11px] text-sky-300">
                  {direction === 'wbless_to_block'
                    ? walletMode
                      ? `${activeExchangeAssetSymbol}: ${useNativeCurrencyOnly ? nativeBlessBalance : wblessBalance}`
                      : useNativeCurrencyOnly
                      ? `Native: ${activeCurrencySymbol}`
                      : `Token: ${activeTokenSymbol} (ERC-20)`
                    : `${
                        lang === 'en' ? 'Your Balance:' : 'Tu Saldo:'
                      } ${Math.round(playerBlocks)} Block`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  min={
                    direction === 'wbless_to_block'
                      ? minTokenToBlockSwap
                      : effectiveMinBlockToTokenSwap
                  }
                  step="any"
                  data-testid="swap-input-amount"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  className="w-full bg-transparent text-2xl font-extrabold font-mono-num text-white focus:outline-none"
                  placeholder="0.0"
                />
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-sky-500/40 shrink-0">
                  {direction === 'wbless_to_block' ? (
                    <DynamicAssetIcon
                      iconUrl={activeExchangeAssetIconUrl}
                      symbol={activeExchangeAssetSymbol}
                      className="w-6 h-6"
                    />
                  ) : (
                    <BlockCoinIcon className="w-6 h-6" />
                  )}
                  <span className="font-extrabold text-xs text-white">
                    {direction === 'wbless_to_block' ? activeExchangeAssetSymbol : 'BLOCK'}
                  </span>
                </div>
              </div>
              <div
                data-testid="swap-minimum-amount-readout"
                className="flex flex-wrap items-center justify-between gap-1 pt-1 text-[11px] font-mono-num text-amber-300"
              >
                <span>
                  {direction === 'wbless_to_block'
                    ? lang === 'en'
                      ? `Minimum to exchange for Block: ${minTokenToBlockSwap} ${activeExchangeAssetSymbol}`
                      : `Mínimo de ${activeExchangeAssetSymbol} para intercambiar por Block: ${minTokenToBlockSwap} ${activeExchangeAssetSymbol}`
                    : isUsingMainMenuSamePriceRefund
                    ? lang === 'en'
                      ? `Main Menu Same-Price Refund active (up to ${eligibleSamePriceBlocks.toLocaleString()} Block at ${samePriceRate} Block = 1 ${activeExchangeAssetSymbol})`
                      : `Devolución al mismo precio del Menú Principal activa (hasta ${eligibleSamePriceBlocks.toLocaleString()} Block a ${samePriceRate} Block = 1 ${activeExchangeAssetSymbol})`
                    : lang === 'en'
                    ? `Minimum Block to exchange for ${activeExchangeAssetSymbol}: ${effectiveMinBlockToTokenSwap.toLocaleString()} Block`
                    : `Mínimo de Block para intercambiar por ${activeExchangeAssetSymbol}: ${effectiveMinBlockToTokenSwap.toLocaleString()} Block`}
                </span>
              </div>
            </div>

            {/* Botón central para invertir dirección del Swap */}
            <div className="flex justify-center -my-1">
              <button
                type="button"
                data-testid="swap-flip-direction-btn"
                disabled={exchangeSellBlocksLocked}
                onClick={() => {
                  if (exchangeSellBlocksLocked) return;
                  if (direction === 'wbless_to_block') {
                    setDirection('block_to_wbless');
                    const defaultSellAmt =
                      isMainMenuWaitlistExchange && eligibleSamePriceBlocks > 0
                        ? Math.min(Math.floor(playerBlocks), eligibleSamePriceBlocks) || eligibleSamePriceBlocks
                        : effectiveMinBlockToTokenSwap;
                    setInputAmount(String(defaultSellAmt));
                  } else {
                    setDirection('wbless_to_block');
                    setInputAmount(String(minTokenToBlockSwap));
                  }
                }}
                className="w-9 h-9 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 hover:from-sky-300 hover:to-blue-500 text-white font-extrabold border-t border-t-white border-b-[3px] border-b-blue-950 shadow flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title={
                  exchangeSellBlocksLocked
                    ? lang === 'en'
                      ? 'Sell Block locked until your first Block purchase'
                      : 'Venta de Block bloqueada hasta tu primera compra de Block'
                    : lang === 'en'
                    ? 'Switch Swap Direction'
                    : 'Invertir Dirección del Swap'
                }
              >
                ⇅
              </button>
            </div>

            {/* Salida: Tú Recibes */}
            <div className="p-3.5 rounded-xl bg-[#050a18] border border-sky-500/45 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold">{t.exchangeYouReceive}</span>
                <span className="font-mono-num text-[11px] text-emerald-300">
                  {direction === 'wbless_to_block'
                    ? `1 ${activeExchangeAssetSymbol} = ${blocksPerToken.toLocaleString()} Block`
                    : isUsingMainMenuSamePriceRefund
                    ? `${samePriceRate} Block = 1 ${activeExchangeAssetSymbol} (${
                        lang === 'en' ? 'Same Price Purchased' : 'Mismo Precio de Compra'
                      })`
                    : `1 Block = ${tokensPerBlock} ${activeExchangeAssetSymbol}`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div
                  data-testid="swap-output-amount"
                  className="text-2xl font-extrabold font-mono-num text-emerald-300"
                >
                  {isValidAmount ? estimatedOutput : '0'}
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-emerald-500/40 shrink-0">
                  {direction === 'wbless_to_block' ? (
                    <BlockCoinIcon className="w-6 h-6" />
                  ) : (
                    <DynamicAssetIcon
                      iconUrl={activeExchangeAssetIconUrl}
                      symbol={activeExchangeAssetSymbol}
                      className="w-6 h-6"
                    />
                  )}
                  <span className="font-extrabold text-xs text-white">
                    {direction === 'wbless_to_block' ? 'BLOCK' : activeExchangeAssetSymbol}
                  </span>
                </div>
              </div>
            </div>

            {/* Información de Tasa Oficial */}
            <div
              data-testid="swap-rate-readout"
              className="px-3 py-2 rounded-xl bg-sky-950/55 border border-sky-400/30 text-xs font-mono-num text-sky-200 flex items-center justify-between"
            >
              <span>
                {direction === 'wbless_to_block'
                  ? lang === 'en'
                    ? `Buy Rate (1 ${activeExchangeAssetSymbol} → Block)`
                    : `Precio de Compra (1 ${activeExchangeAssetSymbol} → Block)`
                  : isUsingMainMenuSamePriceRefund
                  ? lang === 'en'
                    ? 'Main Menu Same-Price Refund Rate'
                    : 'Tasa de Devolución al Mismo Precio (Menú Principal)'
                  : lang === 'en'
                  ? `Sell Rate (1 Block → ${activeExchangeAssetSymbol})`
                  : `Tasa de Venta (1 Block → ${activeExchangeAssetSymbol})`}
              </span>
              <span className="font-extrabold text-amber-300">
                {direction === 'wbless_to_block'
                  ? `1 : ${blocksPerToken.toLocaleString()}`
                  : isUsingMainMenuSamePriceRefund
                  ? `${samePriceRate} : 1 (100%)`
                  : `${tokensPerBlock} ${activeExchangeAssetSymbol}`}
              </span>
            </div>

            {!swapGate.allowed && swapGate.reason && isValidAmount && (
              <div
                data-testid="swap-validation-hint"
                className="px-3 py-2 rounded-xl bg-amber-950/75 border border-amber-500/50 text-xs text-amber-200 font-semibold"
              >
                {swapGate.reason}
              </div>
            )}

            {txConfirmationStage && (
              <div
                data-testid="swap-network-confirmation-banner"
                className="p-3 rounded-xl bg-sky-950/90 border border-sky-400/60 text-xs text-sky-200 font-semibold flex items-center gap-2"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping shrink-0" />
                <span>{txConfirmationStage}</span>
              </div>
            )}

            {/* Mensajes de Error / Éxito */}
            {errorMsg && (
              <div
                role="alert"
                data-testid="swap-error-banner"
                className="p-3 rounded-xl bg-rose-950/90 border border-rose-500/60 text-xs text-rose-200 font-semibold"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                data-testid="swap-success-banner"
                className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-xs text-emerald-200 font-semibold space-y-1"
              >
                <div>{successMsg}</div>
                {lastTxHash && (
                  <div className="text-[11px] font-mono-num text-sky-300 truncate">
                    Tx: {lastTxHash}
                  </div>
                )}
              </div>
            )}

            {/* Botón Principal de Ejecución del Swap */}
            <button
              type="button"
              data-testid="swap-submit-btn"
              disabled={!hasEnabledExchangeOptions || !swapGate.allowed}
              onClick={handleExecuteSwap}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-sky-400 via-blue-500 to-blue-700 hover:from-sky-300 hover:to-blue-600 text-white font-extrabold text-sm tracking-wide border-t-2 border-t-sky-100 border-b-[4px] border-b-blue-950 shadow-lg transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <DynamicAssetIcon
                iconUrl={activeExchangeAssetIconUrl}
                symbol={activeExchangeAssetSymbol}
                className="w-5 h-5"
              />
              <span>
                {!hasEnabledExchangeOptions
                  ? lang === 'en'
                    ? 'No Network / Token Enabled'
                    : 'Sin Red / Token Habilitado'
                  : isBusy
                  ? t.exchangeProcessingTx
                  : walletMode === 'ingame' && !swapGate.hasBothRequiredDeposits
                  ? useNativeCurrencyOnly
                    ? lang === 'en'
                      ? `Deposit ${activeCurrencySymbol} to Enable Swap`
                      : `Deposita ${activeCurrencySymbol} para Habilitar el Intercambio`
                    : lang === 'en'
                    ? `Deposit ${activeCurrencySymbol} & ${activeTokenSymbol} to Enable Swap`
                    : `Deposita ${activeCurrencySymbol} y ${activeTokenSymbol} para Habilitar el Intercambio`
                  : direction === 'wbless_to_block'
                  ? lang === 'en'
                    ? `Swap ${activeExchangeAssetSymbol} for Block`
                    : `Intercambiar ${activeExchangeAssetSymbol} por Block`
                  : lang === 'en'
                  ? `Swap Block for ${activeExchangeAssetSymbol}`
                  : `Intercambiar Block por ${activeExchangeAssetSymbol}`}
              </span>
            </button>
          </div>

          {/* Detalles y Configuración de la Red Activa */}
          <div className="p-3.5 rounded-2xl bg-[#070c1b] border border-slate-800 space-y-2.5 text-[11px] font-mono-num text-slate-300">
            <div className="flex items-center justify-between gap-2">
              <div className="font-sans font-extrabold uppercase tracking-wider text-sky-300 text-[10px] flex items-center gap-1.5">
                <DynamicAssetIcon
                  iconUrl={resolvedNetworkLogoUrl}
                  symbol={activeCurrencySymbol}
                  className="w-4 h-4"
                />
                <span>{t.exchangeNetworkDetailsTitle}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-400/40 text-[9px] font-sans font-bold text-emerald-300">
                HTTP &amp; HTTPS RPC
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Network:</span>
                <DynamicAssetIcon
                  iconUrl={resolvedNetworkLogoUrl}
                  symbol={activeCurrencySymbol}
                  className="w-3.5 h-3.5"
                />
                <strong className="text-white">{activeNetworkName}</strong>
              </div>
              <div>
                <span className="text-slate-400">Chain ID:</span>{' '}
                <strong className="text-white">
                  {activeChainId} ({chainHex || activeChainIdHex})
                </strong>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">RPC URL (http / https):</span>
                  {customRpcUrl !== selectedNetworkDefaultRpcUrl && (
                    <button
                      type="button"
                      onClick={() => setCustomRpcUrl(selectedNetworkDefaultRpcUrl)}
                      className="text-[10px] text-amber-300 hover:underline cursor-pointer"
                    >
                      {lang === 'en' ? 'Reset default' : 'Restaurar por defecto'}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  data-testid="swap-rpc-url-input"
                  value={customRpcUrl}
                  onChange={(e) => setCustomRpcUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#040814] border border-sky-500/35 text-sky-300 text-[11px] font-mono-num focus:outline-none focus:border-sky-400"
                  placeholder="http://192.168.100.42:3000/api/rpc/aurora/797966"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Currency:</span>
                <DynamicAssetIcon
                  iconUrl={resolvedNetworkLogoUrl}
                  symbol={activeCurrencySymbol}
                  className="w-3.5 h-3.5"
                />
                <strong className="text-white">{activeCurrencySymbol}</strong>
              </div>
              <div className="truncate">
                <span className="text-slate-400">Explorer:</span>{' '}
                <span className="text-sky-300">{activeExplorerUrl}</span>
              </div>
              {useNativeCurrencyOnly ? (
                <div className="sm:col-span-2 truncate flex items-center gap-1.5">
                  <span className="text-slate-400">Mode:</span>{' '}
                  <DynamicAssetIcon
                    iconUrl={resolvedNetworkLogoUrl}
                    symbol={activeCurrencySymbol}
                    className="w-3.5 h-3.5"
                  />
                  <strong className="text-emerald-300">
                    {lang === 'en'
                      ? `Native Currency Only (${activeCurrencySymbol} — No Token Required)`
                      : `Solo Moneda Nativa (${activeCurrencySymbol} — Sin Token)`}
                  </strong>
                </div>
              ) : (
                <div className="sm:col-span-2 truncate flex items-center gap-1.5">
                  <span className="text-slate-400">{activeTokenSymbol} Contract:</span>{' '}
                  <DynamicAssetIcon
                    iconUrl={resolvedTokenLogoUrl}
                    symbol={activeTokenSymbol}
                    className="w-3.5 h-3.5"
                  />
                  <strong className="text-amber-300 truncate">{activeTokenContract}</strong>
                </div>
              )}
            </div>
            <div className="pt-1 border-t border-slate-800/90 text-[10px] font-sans text-emerald-300/90">
              🔒 {t.exchangeSecurityNotice}
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

