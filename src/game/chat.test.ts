import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAT_INACTIVITY_CLEAR_MS,
  CHAT_TRANSLATION_VERSION,
  GalaxyChatMessage,
  GalaxyClan,
  MAX_CHAT_MESSAGES,
  WarModeBattleRoom,
  buildActiveWarsOverview,
  countUnreadChatMessages,
  evaluateOpenMapInBattleBaseInteraction,
  projectInBattleBasesAtHomeForOpenMap,
  pruneChatMessagesByInactivity,
  translateChatMessageText,
} from './rules';
import {
  hasOppositeLanguageTokens,
  translateChatFullSentence,
  translateChatMessageBothLanguages,
} from './chatTranslatorServer';

function makeMsg(overrides: Partial<GalaxyChatMessage> & { id: string; timestamp: number }): GalaxyChatMessage {
  return {
    channel: 'general',
    senderId: 'player-other',
    senderName: 'CommanderOther',
    originalText: 'Hola amigos',
    sourceLang: 'es',
    textEs: 'Hola amigos',
    textEn: 'Hello friends',
    translationVersion: CHAT_TRANSLATION_VERSION,
    ...overrides,
  };
}

test('Chat unread counter: ignores old pre-existing messages and counts ONLY new messages after opening/closing chat', () => {
  const baseTs = 1_700_000_000_000;
  const oldMessages: GalaxyChatMessage[] = Array.from({ length: 12 }, (_, idx) =>
    makeMsg({
      id: `old-${idx + 1}`,
      timestamp: baseTs - (12 - idx) * 5000,
    })
  );

  // When player closes chat (or initially loads with existing messages), seenWatermarkTs & seenMessageIds capture history
  const seenIds = new Set(oldMessages.map((m) => m.id));
  const closedAtTs = baseTs;

  // 1. Immediately after closing chat -> 0 unread (never counts old 12 messages)
  assert.equal(
    countUnreadChatMessages({
      messages: oldMessages,
      currentPlayerId: 'player-me',
      seenMessageIds: seenIds,
      seenWatermarkTs: closedAtTs,
      isChatOpen: false,
    }),
    0
  );

  // 2. Two new messages arrive from other players while closed -> exactly 2 unread
  const withTwoNew = [
    ...oldMessages,
    makeMsg({ id: 'new-1', timestamp: closedAtTs + 3000 }),
    makeMsg({ id: 'new-2', timestamp: closedAtTs + 6000 }),
  ];
  assert.equal(
    countUnreadChatMessages({
      messages: withTwoNew,
      currentPlayerId: 'player-me',
      seenMessageIds: seenIds,
      seenWatermarkTs: closedAtTs,
      isChatOpen: false,
    }),
    2
  );

  // 3. Own messages and inaccessible private allies messages do NOT increment unread badge
  const withSelfAndPrivate = [
    ...withTwoNew,
    makeMsg({ id: 'my-msg', senderId: 'player-me', timestamp: closedAtTs + 7000 }),
    makeMsg({ id: 'enemy-ally-msg', channel: 'allies', senderId: 'enemy-1', timestamp: closedAtTs + 8000 }),
  ];
  assert.equal(
    countUnreadChatMessages({
      messages: withSelfAndPrivate,
      currentPlayerId: 'player-me',
      seenMessageIds: seenIds,
      seenWatermarkTs: closedAtTs,
      isChatOpen: false,
      isMessageAccessible: (m) => m.channel === 'general',
    }),
    2
  );

  // 4. Opening chat always shows 0 unread
  assert.equal(
    countUnreadChatMessages({
      messages: withTwoNew,
      currentPlayerId: 'player-me',
      seenMessageIds: seenIds,
      seenWatermarkTs: closedAtTs,
      isChatOpen: true,
    }),
    0
  );

  // 5. Closing chat again marks new-1 and new-2 as seen -> 0 unread; subsequent 1 new message -> 1 unread
  const seenAfterReclose = new Set(withTwoNew.map((m) => m.id));
  const reclosedTs = closedAtTs + 9000;
  assert.equal(
    countUnreadChatMessages({
      messages: withTwoNew,
      currentPlayerId: 'player-me',
      seenMessageIds: seenAfterReclose,
      seenWatermarkTs: reclosedTs,
      isChatOpen: false,
    }),
    0
  );
  assert.equal(
    countUnreadChatMessages({
      messages: [...withTwoNew, makeMsg({ id: 'new-3', timestamp: reclosedTs + 2000 })],
      currentPlayerId: 'player-me',
      seenMessageIds: seenAfterReclose,
      seenWatermarkTs: reclosedTs,
      isChatOpen: false,
    }),
    1
  );
});

test('Chat unread counter: accurately counts new messages even when 30-message history cap rolls over', () => {
  const baseTs = 1_700_000_500_000;
  const fullThirty: GalaxyChatMessage[] = Array.from({ length: MAX_CHAT_MESSAGES }, (_, idx) =>
    makeMsg({
      id: `cap-old-${idx + 1}`,
      timestamp: baseTs + idx * 1000,
    })
  );
  const seenIds = new Set(fullThirty.map((m) => m.id));
  const closedAtTs = fullThirty[fullThirty.length - 1].timestamp;

  // 4 brand-new messages arrive while closed, pushing out 4 oldest messages so array stays length 30
  const afterRollover = [
    ...fullThirty.slice(4),
    makeMsg({ id: 'cap-new-1', timestamp: closedAtTs + 1000 }),
    makeMsg({ id: 'cap-new-2', timestamp: closedAtTs + 2000 }),
    makeMsg({ id: 'cap-new-3', timestamp: closedAtTs + 3000 }),
    makeMsg({ id: 'cap-new-4', timestamp: closedAtTs + 4000 }),
  ];
  assert.equal(afterRollover.length, MAX_CHAT_MESSAGES);

  assert.equal(
    countUnreadChatMessages({
      messages: afterRollover,
      currentPlayerId: 'player-me',
      seenMessageIds: seenIds,
      seenWatermarkTs: closedAtTs,
      isChatOpen: false,
    }),
    4
  );
});

test('Local upgraded bidirectional chat translator translates full Spanish and English sentences cleanly and preserves @mentions', () => {
  // Spanish -> English (no inverted ¿ ¡ left, dictionary bugs fixed: nuevo -> new, siempre -> always)
  const esRes = translateChatMessageText(
    '¿@ComandanteSol quién quiere unirse a mi clan ahora mismo? Necesito refuerzos en mi base nueva siempre.',
    'en'
  );
  assert.equal(esRes.detectedLang, 'es');
  assert.ok(esRes.translatedText.includes('@ComandanteSol'));
  assert.ok(!esRes.translatedText.includes('¿'), 'Spanish inverted question mark must be stripped in English');
  assert.ok(esRes.translatedText.toLowerCase().includes('who wants'));
  assert.ok(esRes.translatedText.toLowerCase().includes('join my clan'));
  assert.ok(esRes.translatedText.toLowerCase().includes('right now'));
  assert.ok(esRes.translatedText.toLowerCase().includes('reinforcements'));
  assert.ok(esRes.translatedText.toLowerCase().includes('new'));
  assert.ok(esRes.translatedText.toLowerCase().includes('always'));

  // English -> Spanish (full sentence with contractions and game vocabulary)
  const enRes = translateChatMessageText(
    "@ComandanteLuna hey everyone, I can't wait! Send reinforcements right now to join my clan.",
    'es'
  );
  assert.equal(enRes.detectedLang, 'en');
  assert.ok(enRes.translatedText.includes('@ComandanteLuna'));
  assert.ok(enRes.translatedText.toLowerCase().includes('hola a todos'));
  assert.ok(enRes.translatedText.toLowerCase().includes('no puedo'));
  assert.ok(enRes.translatedText.toLowerCase().includes('envía refuerzos'));
  assert.ok(enRes.translatedText.toLowerCase().includes('ahora mismo'));
  assert.ok(enRes.translatedText.toLowerCase().includes('únete a mi clan'));

  // Mixed-language sentence still translates opposite-language words
  assert.equal(hasOppositeLanguageTokens('Hola bro I need help en mi base', 'en'), true);
  assert.equal(hasOppositeLanguageTokens('Hola bro I need help en mi base', 'es'), true);
  const mixedToEn = translateChatMessageText('Hola amigos I need help en mi base ahora', 'en');
  assert.ok(mixedToEn.translatedText.toLowerCase().includes('hello friends'));
  assert.ok(mixedToEn.translatedText.toLowerCase().includes('need help'));
  assert.ok(mixedToEn.translatedText.toLowerCase().includes('now'));
});

test('Server full-sentence bidirectional chat translator produces complete natural EN and ES translations', async () => {
  // Offline deterministic mode check
  const offlineBoth = await translateChatMessageBothLanguages(
    '@PilotAlpha hola amigos necesito refuerzos en mi base ahora mismo',
    { disableExternal: true }
  );
  assert.equal(offlineBoth.translationVersion, CHAT_TRANSLATION_VERSION);
  assert.ok(offlineBoth.textEn.includes('@PilotAlpha'));
  assert.ok(offlineBoth.textEn.toLowerCase().includes('hello friends'));
  assert.ok(offlineBoth.textEn.toLowerCase().includes('reinforcements'));

  // Full live sentence check (falls back gracefully if network is unavailable in restricted CI)
  const liveEsToEn = await translateChatFullSentence(
    '@CommanderNova Cuando ataquen nuestra base debemos enviar todas las naves juntos para defender el clan.',
    'en'
  );
  assert.ok(liveEsToEn.translatedText.includes('@CommanderNova'));
  assert.ok(!/\bcuando\b|\bnuestra\b|\bdebemos\b|\btodas\b/i.test(liveEsToEn.translatedText));

  const liveEnToEs = await translateChatFullSentence(
    '@CommanderNova When they attack our base we should send all ships together to defend the clan.',
    'es'
  );
  assert.ok(liveEnToEs.translatedText.includes('@CommanderNova'));
  assert.ok(!/\bwhen\b|\bshould\b|\btogether\b|\bdefend\b/i.test(liveEnToEs.translatedText));
});

test('Chat auto-clears entire conversation after 3 hours of inactivity', () => {
  assert.equal(CHAT_INACTIVITY_CLEAR_MS, 3 * 60 * 60 * 1000);
  const baseTs = 1_750_000_000_000;

  // Empty chat -> never reports cleared
  const emptyRes = pruneChatMessagesByInactivity([], baseTs);
  assert.equal(emptyRes.cleared, false);
  assert.equal(emptyRes.messages.length, 0);

  const conversation: GalaxyChatMessage[] = [
    makeMsg({ id: 'm1', timestamp: baseTs - 5 * 60 * 60 * 1000 }), // 5h ago
    makeMsg({ id: 'm2', timestamp: baseTs - 2 * 60 * 60 * 1000 }), // 2h ago (latest)
  ];

  // Latest message is 2h ago (< 3h) -> conversation stays intact
  const stillActive = pruneChatMessagesByInactivity(conversation, baseTs);
  assert.equal(stillActive.cleared, false);
  assert.equal(stillActive.messages.length, 2);

  // Latest message is 2h59m59s ago -> still intact
  const justBefore3h = pruneChatMessagesByInactivity(
    conversation,
    baseTs + 60 * 60 * 1000 - 1000
  );
  assert.equal(justBefore3h.cleared, false);
  assert.equal(justBefore3h.messages.length, 2);

  // Latest message reaches exactly 3h ago -> entire conversation is wiped!
  const at3h = pruneChatMessagesByInactivity(conversation, baseTs + 60 * 60 * 1000);
  assert.equal(at3h.cleared, true);
  assert.equal(at3h.messages.length, 0);
});

test('Active Wars overview lists ongoing War Mode battles & open-map wars and enables ally direct battle join', () => {
  const nowTs = 1_750_000_000_000;
  const clans: GalaxyClan[] = [
    {
      id: 'clan-alpha',
      name: 'Alpha Guardians',
      zoneId: 1,
      ownerId: 'p-ally',
      ownerName: 'AlphaLeader',
      memberIds: ['p-ally', 'p-me'],
      memberRestoreAuthorizations: { 'p-ally': true, 'p-me': true },
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: nowTs - 100_000,
      updatedAt: nowTs - 100_000,
    },
    {
      id: 'clan-omega',
      name: 'Omega Raiders',
      zoneId: 1,
      ownerId: 'p-enemy',
      ownerName: 'OmegaBoss',
      memberIds: ['p-enemy', 'p-enemy-2'],
      memberRestoreAuthorizations: { 'p-enemy': true, 'p-enemy-2': true },
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: nowTs - 100_000,
      updatedAt: nowTs - 100_000,
    },
  ];

  const players = {
    'p-me': {
      id: 'p-me',
      username: 'HelperCommander',
      clanId: 'clan-alpha',
      baseId: 'base-me',
      zoneId: 1,
      declaredWarOnIds: [],
      alliedPlayerIds: ['p-ally'],
    },
    'p-ally': {
      id: 'p-ally',
      username: 'AlphaLeader',
      clanId: 'clan-alpha',
      baseId: 'base-ally',
      zoneId: 1,
      declaredWarOnIds: ['p-enemy'],
      alliedPlayerIds: ['p-me'],
    },
    'p-enemy': {
      id: 'p-enemy',
      username: 'OmegaBoss',
      clanId: 'clan-omega',
      baseId: 'base-enemy',
      zoneId: 1,
      declaredWarOnIds: ['p-ally'],
      alliedPlayerIds: ['p-enemy-2'],
    },
    'p-enemy-2': {
      id: 'p-enemy-2',
      username: 'OmegaWing',
      clanId: 'clan-omega',
      baseId: 'base-enemy-2',
      zoneId: 1,
      declaredWarOnIds: ['p-solo'],
      alliedPlayerIds: ['p-enemy'],
    },
    'p-solo': {
      id: 'p-solo',
      username: 'SoloPilot',
      clanId: null,
      baseId: 'base-solo',
      zoneId: 1,
      declaredWarOnIds: ['p-enemy-2'],
      alliedPlayerIds: [],
    },
  };

  const activeBattleRooms: WarModeBattleRoom[] = [
    {
      id: 'battle-1',
      zoneId: 1,
      status: 'active',
      createdAt: nowTs - 120_000,
      attackerLeaderId: 'p-enemy',
      defenderLeaderId: 'p-ally',
      arenaBounds: { minX: 0, maxX: 10000, minY: 0, maxY: 10000, centerX: 5000, centerY: 5000 },
      participants: [
        {
          playerId: 'p-enemy',
          username: 'OmegaBoss',
          clanId: 'clan-omega',
          side: 'attackers',
          isLeader: true,
          baseId: 'base-enemy',
          savedHomeX: 1000,
          savedHomeY: 1000,
          savedCrystalNodeX: 1100,
          savedCrystalNodeY: 1000,
          battleX: 2000,
          battleY: 5000,
          joinedAt: nowTs - 120_000,
          luminousPowerUntil: nowTs,
        },
        {
          playerId: 'p-ally',
          username: 'AlphaLeader',
          clanId: 'clan-alpha',
          side: 'defenders',
          isLeader: true,
          baseId: 'base-ally',
          savedHomeX: 9000,
          savedHomeY: 1000,
          savedCrystalNodeX: 9100,
          savedCrystalNodeY: 1000,
          battleX: 9000,
          battleY: 5000,
          joinedAt: nowTs - 120_000,
          luminousPowerUntil: nowTs,
        },
      ],
    },
    {
      id: 'battle-old-concluded',
      zoneId: 1,
      status: 'concluded',
      createdAt: nowTs - 600_000,
      attackerLeaderId: 'p-solo',
      defenderLeaderId: 'p-enemy-2',
      arenaBounds: { minX: 0, maxX: 10000, minY: 0, maxY: 10000, centerX: 5000, centerY: 5000 },
      participants: [],
    },
  ];

  // 1. Ally with active base can see the active battle AND join directly to help
  const overviewForAlly = buildActiveWarsOverview({
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    players,
    clans,
    activeBattleRooms,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });

  assert.equal(overviewForAlly.activeBattles.length, 1);
  assert.equal(overviewForAlly.openMapWars.length, 1); // p-enemy-2 vs p-solo (p-enemy vs p-ally is already in battle-1!)
  assert.equal(overviewForAlly.totalActiveConflicts, 2);

  const battle = overviewForAlly.activeBattles[0];
  assert.equal(battle.battleId, 'battle-1');
  assert.equal(battle.allySide, 'defenders');
  assert.deepEqual(battle.allyNamesInBattle, ['AlphaLeader']);
  assert.equal(battle.canJoinToHelp, true);
  assert.equal(battle.joinOffer?.battleId, 'battle-1');
  assert.equal(battle.attackers[0].clanName, 'Omega Raiders');
  assert.equal(battle.defenders[0].clanName, 'Alpha Guardians');
  assert.equal(battle.defenders[0].isAllyOfCurrentPlayer, true);

  // 2. Non-ally (p-solo) sees the battle info clearly, but cannot join someone else's clan battle
  const overviewForNonAlly = buildActiveWarsOverview({
    currentPlayerId: 'p-solo',
    currentPlayerClanId: null,
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    players,
    clans,
    activeBattleRooms,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(overviewForNonAlly.activeBattles.length, 1);
  assert.equal(overviewForNonAlly.activeBattles[0].canJoinToHelp, false);
  assert.equal(overviewForNonAlly.activeBattles[0].joinBlockedReason, 'not_ally');

  // 3. Ally without an active base sees the battle, cannot join until they have an active base
  const overviewNoBase = buildActiveWarsOverview({
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: false,
    players,
    clans,
    activeBattleRooms,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(overviewNoBase.activeBattles[0].canJoinToHelp, false);
  assert.equal(overviewNoBase.activeBattles[0].joinBlockedReason, 'no_active_base');
});

test('Open map keeps in-battle bases visible at their home coordinates with inBattleZone flag', () => {
  const nowTs = 1_750_000_000_000;
  interface TestBase {
    id: string;
    ownerId: string | null;
    x: number;
    y: number;
    crystalNode: { x: number; y: number; remaining: number };
    defenses: Array<{ id: string }>;
    activeSuperWeapon: { id: string } | null;
    inBattleZone?: boolean;
    activeBattleRoomId?: string | null;
  }
  const openMapBases: TestBase[] = [
    {
      id: 'base-peaceful',
      ownerId: 'p-peaceful',
      x: 1500,
      y: 2500,
      crystalNode: { x: 1620, y: 2500, remaining: 5000 },
      defenses: [{ id: 'd1' }],
      activeSuperWeapon: null,
    },
  ];
  const allZoneBases: TestBase[] = [
    ...openMapBases,
    {
      id: 'base-ally',
      ownerId: 'p-ally',
      x: 42000, // Relocated inside battle arena
      y: 42000,
      crystalNode: { x: 42120, y: 42000, remaining: 4000 },
      defenses: [{ id: 'd-ally-1' }],
      activeSuperWeapon: { id: 'sw1' },
    },
    {
      id: 'base-enemy',
      ownerId: 'p-enemy',
      x: 49000, // Relocated inside battle arena
      y: 42000,
      crystalNode: { x: 49120, y: 42000, remaining: 3500 },
      defenses: [{ id: 'd-enemy-1' }],
      activeSuperWeapon: null,
    },
  ];

  const activeBattleRooms: WarModeBattleRoom[] = [
    {
      id: 'battle-room-home-test',
      zoneId: 1,
      status: 'active',
      createdAt: nowTs - 10_000,
      attackerLeaderId: 'p-enemy',
      attackerLeaderName: 'OmegaBoss',
      defenderLeaderId: 'p-ally',
      defenderLeaderName: 'AlphaLeader',
      attackerClanId: 'clan-omega',
      defenderClanId: 'clan-alpha',
      attackerAnchorX: 49000,
      attackerAnchorY: 42000,
      defenderAnchorX: 42000,
      defenderAnchorY: 42000,
      arenaBounds: { minX: 40000, maxX: 51000, minY: 40000, maxY: 44000, centerX: 45500, centerY: 42000 },
      participants: [
        {
          playerId: 'p-enemy',
          username: 'OmegaBoss',
          clanId: 'clan-omega',
          side: 'attackers',
          isLeader: true,
          baseId: 'base-enemy',
          savedHomeX: 9000,
          savedHomeY: 11000,
          savedCrystalNodeX: 9140,
          savedCrystalNodeY: 11000,
          battleX: 49000,
          battleY: 42000,
          joinedAt: nowTs - 10_000,
          luminousPowerUntil: nowTs - 5_000,
        },
        {
          playerId: 'p-ally',
          username: 'AlphaLeader',
          clanId: 'clan-alpha',
          side: 'defenders',
          isLeader: true,
          baseId: 'base-ally',
          savedHomeX: 5000,
          savedHomeY: 6000,
          savedCrystalNodeX: 5140,
          savedCrystalNodeY: 6000,
          battleX: 42000,
          battleY: 42000,
          joinedAt: nowTs - 10_000,
          luminousPowerUntil: nowTs - 5_000,
        },
      ],
    },
  ];

  const projected = projectInBattleBasesAtHomeForOpenMap({
    openMapBases,
    allZoneBases,
    activeBattleRooms,
  });

  assert.equal(projected.length, 3);
  const peaceful = projected.find((b) => b.id === 'base-peaceful')!;
  assert.equal(peaceful.inBattleZone, undefined);
  assert.equal(peaceful.x, 1500);

  const allyProj = projected.find((b) => b.id === 'base-ally')!;
  assert.equal(allyProj.inBattleZone, true);
  assert.equal(allyProj.activeBattleRoomId, 'battle-room-home-test');
  assert.equal(allyProj.x, 5000);
  assert.equal(allyProj.y, 6000);
  assert.equal(allyProj.crystalNode.x, 5140);
  assert.equal(allyProj.defenses.length, 0);
  assert.equal(allyProj.activeSuperWeapon, null);

  const enemyProj = projected.find((b) => b.id === 'base-enemy')!;
  assert.equal(enemyProj.inBattleZone, true);
  assert.equal(enemyProj.x, 9000);
  assert.equal(enemyProj.y, 11000);

  // Concluded rooms are not projected
  const afterConcluded = projectInBattleBasesAtHomeForOpenMap({
    openMapBases,
    allZoneBases,
    activeBattleRooms: [{ ...activeBattleRooms[0], status: 'concluded' }],
  });
  assert.equal(afterConcluded.length, 1);
});

test('Open map battle-zone interaction blocks outsiders and allows ally help or attacking enemy of ally under battle conditions', () => {
  const nowTs = 1_750_000_000_000;
  const clans: GalaxyClan[] = [
    {
      id: 'clan-alpha',
      name: 'Alpha Guardians',
      zoneId: 1,
      ownerId: 'p-ally',
      ownerName: 'AlphaLeader',
      memberIds: ['p-ally', 'p-me'],
      memberRestoreAuthorizations: { 'p-ally': true, 'p-me': true },
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: nowTs - 100_000,
      updatedAt: nowTs - 100_000,
    },
    {
      id: 'clan-omega',
      name: 'Omega Raiders',
      zoneId: 1,
      ownerId: 'p-enemy',
      ownerName: 'OmegaBoss',
      memberIds: ['p-enemy'],
      memberRestoreAuthorizations: { 'p-enemy': true },
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: nowTs - 100_000,
      updatedAt: nowTs - 100_000,
    },
  ];

  const activeBattleRooms: WarModeBattleRoom[] = [
    {
      id: 'battle-room-eval',
      zoneId: 1,
      status: 'active',
      createdAt: nowTs - 10_000,
      attackerLeaderId: 'p-enemy',
      attackerLeaderName: 'OmegaBoss',
      defenderLeaderId: 'p-ally',
      defenderLeaderName: 'AlphaLeader',
      attackerClanId: 'clan-omega',
      defenderClanId: 'clan-alpha',
      attackerAnchorX: 49000,
      attackerAnchorY: 42000,
      defenderAnchorX: 42000,
      defenderAnchorY: 42000,
      arenaBounds: { minX: 40000, maxX: 51000, minY: 40000, maxY: 44000, centerX: 45500, centerY: 42000 },
      participants: [
        {
          playerId: 'p-enemy',
          username: 'OmegaBoss',
          clanId: 'clan-omega',
          side: 'attackers',
          isLeader: true,
          baseId: 'base-enemy',
          savedHomeX: 9000,
          savedHomeY: 11000,
          savedCrystalNodeX: 9140,
          savedCrystalNodeY: 11000,
          battleX: 49000,
          battleY: 42000,
          joinedAt: nowTs - 10_000,
          luminousPowerUntil: nowTs - 5_000,
        },
        {
          playerId: 'p-ally',
          username: 'AlphaLeader',
          clanId: 'clan-alpha',
          side: 'defenders',
          isLeader: true,
          baseId: 'base-ally',
          savedHomeX: 5000,
          savedHomeY: 6000,
          savedCrystalNodeX: 5140,
          savedCrystalNodeY: 6000,
          battleX: 42000,
          battleY: 42000,
          joinedAt: nowTs - 10_000,
          luminousPowerUntil: nowTs - 5_000,
        },
      ],
    },
  ];

  const allyBase = { id: 'base-ally', ownerId: 'p-ally', inBattleZone: true, activeBattleRoomId: 'battle-room-eval' };
  const enemyBase = { id: 'base-enemy', ownerId: 'p-enemy', inBattleZone: true, activeBattleRoomId: 'battle-room-eval' };
  const normalBase = { id: 'base-other', ownerId: 'p-other' };

  // 1. Third-party outsider clicking either in-battle base -> cannot attack
  const outsiderClick = evaluateOpenMapInBattleBaseInteraction({
    base: enemyBase,
    currentPlayerId: 'p-outsider',
    currentPlayerClanId: null,
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(outsiderClick.isInBattleZone, true);
  assert.equal(outsiderClick.relation, 'third_party_in_battle');
  assert.equal(outsiderClick.canEnterBattle, false);
  assert.equal(outsiderClick.blockedReason, 'third_party_battle');

  // 2. Clan ally clicking ally's in-battle base -> can enter battle to help
  const allyHelpClick = evaluateOpenMapInBattleBaseInteraction({
    base: allyBase,
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(allyHelpClick.isInBattleZone, true);
  assert.equal(allyHelpClick.relation, 'ally_in_battle');
  assert.equal(allyHelpClick.canEnterBattle, true);
  assert.equal(allyHelpClick.allySide, 'defenders');
  assert.equal(allyHelpClick.battleRoomId, 'battle-room-eval');

  // 3. Clan ally clicking enemy base that is battling their ally -> can attack & enter on ally side
  const attackEnemyOfAllyClick = evaluateOpenMapInBattleBaseInteraction({
    base: enemyBase,
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(attackEnemyOfAllyClick.isInBattleZone, true);
  assert.equal(attackEnemyOfAllyClick.relation, 'enemy_battling_ally');
  assert.equal(attackEnemyOfAllyClick.canEnterBattle, true);
  assert.equal(attackEnemyOfAllyClick.allySide, 'defenders');

  // 4. Side full condition blocks entry even for ally
  const sideFullClick = evaluateOpenMapInBattleBaseInteraction({
    base: enemyBase,
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 1 },
  });
  assert.equal(sideFullClick.relation, 'enemy_battling_ally');
  assert.equal(sideFullClick.canEnterBattle, false);
  assert.equal(sideFullClick.blockedReason, 'side_full');

  // 5. Missing active base blocks entry
  const noBaseClick = evaluateOpenMapInBattleBaseInteraction({
    base: allyBase,
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: false,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(noBaseClick.canEnterBattle, false);
  assert.equal(noBaseClick.blockedReason, 'no_active_base');

  // 6. Normal base not in battle
  const normalClick = evaluateOpenMapInBattleBaseInteraction({
    base: normalBase,
    currentPlayerId: 'p-me',
    currentPlayerClanId: 'clan-alpha',
    currentPlayerZoneId: 1,
    currentPlayerHasActiveBase: true,
    activeBattleRooms,
    clans,
    warModeConfig: { enabled: true, maxPlayersPerSide: 3 },
  });
  assert.equal(normalClick.isInBattleZone, false);
  assert.equal(normalClick.relation, 'none');
});

