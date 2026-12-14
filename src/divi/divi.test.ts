import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hex } from '@scure/base';
import {
  DiviGameAddressManager,
  DiviGameBalanceService,
  DiviGameDepositMonitor,
  DiviGameKeyManager,
  DiviGameNetworkProvider,
  DiviGamePlayerIsolation,
  DiviGameSecurityManager,
  DiviGameTransactionBuilder,
  DiviGameTransactionSigner,
  DiviGameUTXOManager,
  DiviGameWalletManager,
  diviToSatoshis,
  satoshisToDivi,
} from './index';
import type { DiviRpcRawTransaction } from './DiviGameNetworkProvider';
import {
  buildExchangeAssetSellLockKey,
  canPlayerSellBlocksIntoTargetAsset,
  DiviServerDatabaseStore,
  initOrLoadGameDiviPoolWallet,
} from './DiviServerStore';
import {
  revealSystemGameWalletsForAdmin,
  setupOrAuthenticateSingleAdmin,
} from '../game/securityVault';

/**
 * Isolated mock IronDivi Mainnet RPC provider preserving the exact DIVI Mainnet IronDivi JSON-RPC interface.
 */
class MockDiviNetworkProvider extends DiviGameNetworkProvider {
  public balancesByAddress = new Map<string, { balance: number; received: number }>();
  public utxosByAddress = new Map<
    string,
    Array<{
      address: string;
      txid: string;
      outputIndex: number;
      script: string;
      satoshis: number;
      height: number;
    }>
  >();
  public mempoolTxids: string[] = [];
  public rawTxs = new Map<string, DiviRpcRawTransaction>();
  public broadcastedRawHexes: string[] = [];
  public currentHeight = 4_350_000;

  constructor() {
    super();
  }

  override async getBlockCount(): Promise<number> {
    return this.currentHeight;
  }

  override async getAddressBalance(address: string): Promise<{ balance: number; received: number }> {
    return this.balancesByAddress.get(address) || { balance: 0, received: 0 };
  }

  override async getAddressUtxos(address: string) {
    return this.utxosByAddress.get(address) || [];
  }

  override async getRawMempool(): Promise<string[]> {
    return [...this.mempoolTxids];
  }

  override async getRawTransaction(txid: string): Promise<DiviRpcRawTransaction> {
    const tx = this.rawTxs.get(txid);
    if (!tx) throw new Error(`TX ${txid} not found`);
    return tx;
  }

  override async sendRawTransaction(rawTxHex: string): Promise<string> {
    if (!DiviGameTransactionSigner.verifySignedTransactionStructure(rawTxHex)) {
      throw new Error('Invalid rawTxHex structure');
    }
    this.broadcastedRawHexes.push(rawTxHex);
    return DiviGameTransactionBuilder.computeTxidFromRawBytes(hex.decode(rawTxHex));
  }
}

test('Tests 1 & 2: Two players create independent non-custodial DIVI Mainnet wallets with distinct valid D... addresses', async () => {
  const managerA = new DiviGameWalletManager();
  const managerB = new DiviGameWalletManager();

  const walletA = await managerA.createNewNonCustodialWallet('PlayerA-Secret-Pass!');
  const walletB = await managerB.createNewNonCustodialWallet('PlayerB-Secret-Pass!');

  assert.notEqual(walletA.publicAddress, walletB.publicAddress);
  assert.ok(walletA.publicAddress.startsWith('D'), 'Player A address must be DIVI Mainnet P2PKH (D...)');
  assert.ok(walletB.publicAddress.startsWith('D'), 'Player B address must be DIVI Mainnet P2PKH (D...)');
  assert.equal(DiviGameAddressManager.validateDiviMainnetAddress(walletA.publicAddress).valid, true);
  assert.equal(DiviGameAddressManager.validateDiviMainnetAddress(walletB.publicAddress).valid, true);
  assert.equal(
    DiviGameAddressManager.validateDiviMainnetAddress('0x742d35Cc6634C0532925a3b844Bc454e4438f44e').valid,
    false,
    'EVM addresses must be rejected by DIVI Mainnet validator'
  );
  assert.ok(walletA.localMnemonicPreview && walletA.localMnemonicPreview.split(' ').length === 12);
  assert.ok(walletB.localMnemonicPreview && walletB.localMnemonicPreview.split(' ').length === 12);
  assert.notEqual(walletA.localMnemonicPreview, walletB.localMnemonicPreview);
});

test('Test 3: Each player queries only their own real DIVI balance (confirmed + pending)', async () => {
  const mockRpc = new MockDiviNetworkProvider();
  const balanceService = new DiviGameBalanceService(mockRpc);

  const walletA = await new DiviGameWalletManager().createNewNonCustodialWallet('PassA123');
  const walletB = await new DiviGameWalletManager().createNewNonCustodialWallet('PassB123');

  mockRpc.balancesByAddress.set(walletA.publicAddress, {
    balance: diviToSatoshis(250.5),
    received: diviToSatoshis(250.5),
  });
  mockRpc.balancesByAddress.set(walletB.publicAddress, {
    balance: diviToSatoshis(12.25),
    received: diviToSatoshis(12.25),
  });

  const balA = await balanceService.getAddressBalance(walletA.publicAddress);
  const balB = await balanceService.getAddressBalance(walletB.publicAddress);

  assert.equal(balA.confirmedDivi, 250.5);
  assert.equal(balA.pendingDivi, 0);
  assert.equal(balB.confirmedDivi, 12.25);
  assert.notEqual(balA.confirmedDivi, balB.confirmedDivi);
});

test('Tests 4, 5, 6 & 7: Strict player isolation blocks Player A from accessing, viewing, exporting, or sending from Player B wallet (and Admin never sees player keys)', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'divi-isolation-test-'));
  try {
    const dbStore = new DiviServerDatabaseStore(tmpDir);
    const isolation = new DiviGamePlayerIsolation();

    const managerA = new DiviGameWalletManager();
    const managerB = new DiviGameWalletManager();
    const walletA = await managerA.createNewNonCustodialWallet('AlphaStrongPass#1');
    const walletB = await managerB.createNewNonCustodialWallet('BetaStrongPass#2');

    const recA = dbStore.registerOrReplacePlayerWallet({
      playerId: 'player-A',
      publicAddress: walletA.publicAddress,
      derivationPath: walletA.derivationPath,
      encryptedWalletData: walletA.encryptedWalletData,
    });
    const recB = dbStore.registerOrReplacePlayerWallet({
      playerId: 'player-B',
      publicAddress: walletB.publicAddress,
      derivationPath: walletB.derivationPath,
      encryptedWalletData: walletB.encryptedWalletData,
    });

    const sessionA = isolation.issuePlayerSession('player-A', 'CommanderA');
    const sessionB = isolation.issuePlayerSession('player-B', 'CommanderB');

    // Server verifies session strictly from Bearer token, ignoring client-supplied playerId
    const authA = isolation.verifySessionToken(`Bearer ${sessionA.token}`);
    assert.ok(authA);
    assert.equal(authA.playerId, 'player-A');

    // Test 4: Player A attempts to access Player B's wallet (IDOR) -> 403 Forbidden
    const idorWalletCheck = isolation.assertStrictPlayerOwnership({
      authenticatedPlayerId: authA.playerId,
      resourceOwnerPlayerId: recB.player_id,
      resourceLabel: 'Wallet DIVI',
    });
    assert.equal(idorWalletCheck.allowed, false);
    assert.equal(idorWalletCheck.statusCode, 403);

    // Test 5 & 6: Player A cannot decrypt / export Player B's private key even with ciphertext
    await assert.rejects(
      () =>
        managerA.revealPrivateMaterialLocally(
          recB.encrypted_wallet_data!,
          'AlphaStrongPass#1'
        ),
      /incorrecta|dañados/i
    );

    // Player B CAN reveal their own key locally with their own password
    const revealedB = await managerB.revealPrivateMaterialLocally(
      recB.encrypted_wallet_data!,
      'BetaStrongPass#2'
    );
    assert.equal(revealedB.address, walletB.publicAddress);
    assert.ok(revealedB.wif.startsWith('Y'), 'DIVI Mainnet compressed WIF starts with Y');

    // Test 7: Player A cannot sign/send a transaction from Player B's address
    const utxoB = {
      txid: 'a'.repeat(64),
      vout: 0,
      address: walletB.publicAddress,
      scriptPubKey: hex.encode(DiviGameAddressManager.addressToScriptPubKey(walletB.publicAddress)),
      satoshis: diviToSatoshis(50),
      confirmations: 10,
      height: 4_349_990,
    };
    const unsignedTxFromB = DiviGameTransactionBuilder.buildUnsignedTransaction({
      selectedUtxos: [utxoB],
      recipientAddress: walletA.publicAddress,
      sendSatoshis: diviToSatoshis(10),
      changeAddress: walletB.publicAddress,
      changeSatoshis: diviToSatoshis(39.99),
      feeSatoshis: diviToSatoshis(0.01),
    });
    const revealedA = await managerA.revealPrivateMaterialLocally(
      recA.encrypted_wallet_data!,
      'AlphaStrongPass#1'
    );
    assert.throws(
      () =>
        DiviGameTransactionSigner.signTransactionWithWif({
          unsignedTx: unsignedTxFromB,
          wif: revealedA.wif,
          expectedSenderAddress: walletB.publicAddress,
        }),
      /no coincide con la dirección/i
    );

    // Verify Admin Game Wallet reveal requires Admin password & NEVER exposes any player's DIVI wallet or key
    const gameDiviWallet = initOrLoadGameDiviPoolWallet(tmpDir);
    const adminAuth = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'AdminSecretPassword#99',
    });
    assert.equal(adminAuth.authenticated, true);
    assert.ok(adminAuth.sessionToken);

    const adminReveal = revealSystemGameWalletsForAdmin({
      dataDir: tmpDir,
      sessionToken: adminAuth.sessionToken!,
      adminPassword: 'AdminSecretPassword#99',
    });
    assert.equal(adminReveal.ok, true);
    assert.ok(Array.isArray(adminReveal.wallets));
    assert.ok(
      adminReveal.wallets!.some(
        (w) => w.address === gameDiviWallet.address && w.privateKey.startsWith('Y')
      ),
      'Admin reveal must include the Game own DIVI Mainnet pool wallet'
    );
    assert.equal(
      adminReveal.wallets!.some(
        (w) => w.address === walletA.publicAddress || w.address === walletB.publicAddress
      ),
      false,
      'Admin wallet reveal must NEVER include any player DIVI wallet'
    );

    // Ensure token B belongs strictly to player-B
    assert.equal(isolation.verifySessionToken(`Bearer ${sessionB.token}`)?.playerId, 'player-B');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Tests 8 & 11: Deposits are assigned strictly to owner address, 0-conf stays pending (not credited), and confirmations >= 1 update status & balance', async () => {
  const mockRpc = new MockDiviNetworkProvider();
  const monitor = new DiviGameDepositMonitor(mockRpc);
  const balanceService = new DiviGameBalanceService(mockRpc);

  const walletA = await new DiviGameWalletManager().createNewNonCustodialWallet('DepositPassA');
  const walletB = await new DiviGameWalletManager().createNewNonCustodialWallet('DepositPassB');

  const depositTxid = '1'.repeat(64);
  // Step 1: Transaction enters mempool (0 confirmations) directed to Player A
  mockRpc.mempoolTxids = [depositTxid];
  mockRpc.rawTxs.set(depositTxid, {
    txid: depositTxid,
    version: 1,
    locktime: 0,
    confirmations: 0,
    time: Math.floor(Date.now() / 1000),
    vin: [{ txid: '0'.repeat(64), vout: 0 }],
    vout: [
      {
        n: 0,
        value: 75,
        scriptPubKey: {
          hex: hex.encode(DiviGameAddressManager.addressToScriptPubKey(walletA.publicAddress)),
          addresses: [walletA.publicAddress],
        },
      },
    ],
  });

  const scanAPending = await monitor.scanPlayerDeposits({
    playerId: 'player-A',
    walletId: 'wallet-A',
    address: walletA.publicAddress,
    existingDeposits: [],
  });
  const scanBPending = await monitor.scanPlayerDeposits({
    playerId: 'player-B',
    walletId: 'wallet-B',
    address: walletB.publicAddress,
    existingDeposits: [],
  });

  assert.equal(scanAPending.deposits.length, 1);
  assert.equal(scanAPending.deposits[0].status, 'pending');
  assert.equal(scanAPending.confirmedTotalDivi, 0, '0-conf deposit must NOT be credited as confirmed');
  assert.equal(scanAPending.pendingTotalDivi, 75);
  assert.equal(scanBPending.deposits.length, 0, 'Player B must never receive Player A deposits');

  const balPendingA = await balanceService.getAddressBalance(walletA.publicAddress);
  assert.equal(balPendingA.confirmedDivi, 0);
  assert.equal(balPendingA.pendingDivi, 75);

  // Step 2: Transaction mines into block (confirmations >= 1)
  mockRpc.mempoolTxids = [];
  mockRpc.balancesByAddress.set(walletA.publicAddress, {
    balance: diviToSatoshis(75),
    received: diviToSatoshis(75),
  });
  mockRpc.utxosByAddress.set(walletA.publicAddress, [
    {
      address: walletA.publicAddress,
      txid: depositTxid,
      outputIndex: 0,
      script: hex.encode(DiviGameAddressManager.addressToScriptPubKey(walletA.publicAddress)),
      satoshis: diviToSatoshis(75),
      height: mockRpc.currentHeight - 2,
    },
  ]);

  const scanAConfirmed = await monitor.scanPlayerDeposits({
    playerId: 'player-A',
    walletId: 'wallet-A',
    address: walletA.publicAddress,
    existingDeposits: scanAPending.deposits,
  });
  assert.equal(scanAConfirmed.deposits.length, 1, 'Deposits must be deduplicated by txid:output_index');
  assert.equal(scanAConfirmed.deposits[0].status, 'confirmed');
  assert.ok(scanAConfirmed.deposits[0].confirmations >= 1);
  assert.equal(scanAConfirmed.confirmedTotalDivi, 75);

  const balConfirmedA = await balanceService.getAddressBalance(walletA.publicAddress);
  assert.equal(balConfirmedA.confirmedDivi, 75);
  assert.equal(balConfirmedA.pendingDivi, 0);
});

test('Tests 9 & 10: Local signing creates valid BIP66 DER low-S native DIVI transaction and broadcasts to DIVI Mainnet via sendrawtransaction', async () => {
  const mockRpc = new MockDiviNetworkProvider();
  const utxoManager = new DiviGameUTXOManager(mockRpc);

  const managerSender = new DiviGameWalletManager();
  const sender = await managerSender.createNewNonCustodialWallet('SenderSecret#99');
  const receiver = await new DiviGameWalletManager().createNewNonCustodialWallet('ReceiverSecret#88');

  mockRpc.utxosByAddress.set(sender.publicAddress, [
    {
      address: sender.publicAddress,
      txid: 'b'.repeat(64),
      outputIndex: 1,
      script: hex.encode(DiviGameAddressManager.addressToScriptPubKey(sender.publicAddress)),
      satoshis: diviToSatoshis(100),
      height: mockRpc.currentHeight - 5,
    },
  ]);

  const spendableUtxos = await utxoManager.getSpendableUtxos(sender.publicAddress, 1);
  assert.equal(spendableUtxos.length, 1);

  const signed = await managerSender.buildAndSignLocalSendTransaction({
    encryptedWalletData: sender.encryptedWalletData,
    walletPassword: 'SenderSecret#99',
    senderAddress: sender.publicAddress,
    recipientAddress: receiver.publicAddress,
    amountDivi: 25,
    utxos: spendableUtxos,
  });

  assert.equal(DiviGameTransactionSigner.verifySignedTransactionStructure(signed.rawTxHex), true);
  assert.equal(signed.txid.length, 64);
  assert.equal(signed.sendSatoshis, diviToSatoshis(25));
  assert.equal(
    signed.sendSatoshis + signed.changeSatoshis + signed.feeSatoshis,
    diviToSatoshis(100),
    'Exact UTXO satoshi conservation required'
  );

  // Broadcast ONLY signed rawTxHex via sendrawtransaction
  const broadcastPayload = {
    rawTxHex: signed.rawTxHex,
    recipientAddress: receiver.publicAddress,
    amountDivi: 25,
    networkFeeDivi: satoshisToDivi(signed.feeSatoshis),
    spentOutpoints: signed.spentOutpoints,
  };
  DiviGameSecurityManager.assertNoPrivateKeyLeak(broadcastPayload);

  const broadcastedTxid = await mockRpc.sendRawTransaction(signed.rawTxHex);
  assert.equal(broadcastedTxid, signed.txid);
  assert.equal(mockRpc.broadcastedRawHexes.length, 1);

  // Anti-double-spend: marking UTXO as in-flight excludes it from immediate reuse
  utxoManager.markUtxosAsSpentInFlight(signed.spentOutpoints);
  const remainingUtxos = await utxoManager.getSpendableUtxos(sender.publicAddress, 1);
  assert.equal(remainingUtxos.length, 0);
});

test('Test 12: Private keys and seed phrases never appear in server-bound payloads or disk DB', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'divi-noleak-test-'));
  try {
    const dbStore = new DiviServerDatabaseStore(tmpDir);
    const manager = new DiviGameWalletManager();
    const created = await manager.createNewNonCustodialWallet('ZeroLeakPass!42');

    // Outgoing registration payload passes leak guard
    const registerPayload = {
      publicAddress: created.publicAddress,
      derivationPath: created.derivationPath,
      encryptedWalletData: created.encryptedWalletData,
    };
    assert.doesNotThrow(() => DiviGameSecurityManager.assertNoPrivateKeyLeak(registerPayload));

    // Any accidental WIF or seed phrase in payload is IMMEDIATELY rejected
    const revealed = await manager.revealPrivateMaterialLocally(
      created.encryptedWalletData,
      'ZeroLeakPass!42'
    );
    assert.throws(
      () => DiviGameSecurityManager.assertNoPrivateKeyLeak({ leaked: revealed.wif }),
      /seguridad|privada/i
    );
    assert.throws(
      () => DiviGameSecurityManager.assertNoPrivateKeyLeak({ mnemonic: revealed.mnemonic }),
      /seguridad|semilla/i
    );

    // Persisted JSON database contains ZERO plaintext WIF or seed words
    dbStore.registerOrReplacePlayerWallet({
      playerId: 'player-noleak',
      publicAddress: created.publicAddress,
      derivationPath: created.derivationPath,
      encryptedWalletData: created.encryptedWalletData,
    });
    const rawDiskJson = fs.readFileSync(path.join(tmpDir, 'divi_wallet_db.json'), 'utf8');
    assert.equal(rawDiskJson.includes(revealed.wif), false);
    assert.equal(rawDiskJson.includes(revealed.mnemonic || 'NEVER'), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Test 13: Wallet recovery from BIP39 mnemonic AND DIVI Mainnet WIF restores exact address & signing key', async () => {
  const original = DiviGameKeyManager.generateNewWalletMaterial();
  assert.ok(original.mnemonic);

  const recoveredFromMnemonic = await new DiviGameWalletManager().recoverNonCustodialWallet({
    mnemonicOrWif: original.mnemonic!,
    walletPassword: 'NewRecoveryPass#1',
  });
  assert.equal(recoveredFromMnemonic.publicAddress, original.address);

  const recoveredFromWif = await new DiviGameWalletManager().recoverNonCustodialWallet({
    mnemonicOrWif: original.wif,
    walletPassword: 'NewRecoveryPass#2',
  });
  assert.equal(recoveredFromWif.publicAddress, original.address);

  const decrypted = await DiviGameSecurityManager.decryptWalletSecret(
    recoveredFromMnemonic.encryptedWalletData,
    'NewRecoveryPass#1'
  );
  assert.equal(decrypted.wif, original.wif);
  assert.equal(decrypted.mnemonic, original.mnemonic);
});

test('Admin DIVI controls default to INACTIVE (false) & Cross-Currency Block Sell Restriction enforces DIVI rule', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'divi-admin-rule-test-'));
  try {
    const dbStore = new DiviServerDatabaseStore(tmpDir);
    const defaultCfg = dbStore.getAdminDiviConfig();
    assert.equal(defaultCfg.enabledForUsers, false, 'DIVI Wallet & Exchange must default to INACTIVE');

    const updatedCfg = dbStore.updateAdminDiviConfig({
      enabledForUsers: true,
      blocksPerDivi: 1500,
      diviPerBlock: 0.0008,
      minDiviToBlockSwap: 5,
      minBlockToDiviSwap: 5000,
    });
    assert.equal(updatedCfg.enabledForUsers, true);
    assert.equal(updatedCfg.blocksPerDivi, 1500);
    assert.equal(updatedCfg.diviPerBlock, 0.0008);

    const wblessAssetKey = buildExchangeAssetSellLockKey({
      networkId: 'net-blessing-797966',
      tokenId: 'tok-wbless',
      useNativeCurrencyOnly: false,
    });

    // Player bought Block with DIVI, has NOT bought Block with WBLESS yet -> CANNOT sell Block for WBLESS
    const blockedSell = canPlayerSellBlocksIntoTargetAsset({
      playerBlocks: 10000,
      requestedSellBlocks: 10000,
      diviPurchasedBlocks: 10000,
      unlockedSellExchangeAssetKeys: ['divi:DIVI'],
      targetAssetKey: wblessAssetKey,
      targetAssetSymbol: 'WBLESS',
    });
    assert.equal(blockedSell.allowed, false);

    // After player buys Block with WBLESS -> wblessAssetKey is unlocked -> CAN sell Block for WBLESS
    const allowedSell = canPlayerSellBlocksIntoTargetAsset({
      playerBlocks: 10000,
      requestedSellBlocks: 10000,
      diviPurchasedBlocks: 10000,
      unlockedSellExchangeAssetKeys: ['divi:DIVI', wblessAssetKey],
      targetAssetKey: wblessAssetKey,
      targetAssetSymbol: 'WBLESS',
    });
    assert.equal(allowedSell.allowed, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
