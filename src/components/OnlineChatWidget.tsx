import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MessageSquare, Users, Shield, ChevronDown, Send, AtSign, Globe2, Clock } from 'lucide-react';
import {
  GalaxyChatMessage,
  ChatChannelType,
  MAX_CHAT_MESSAGES,
  CHAT_MESSAGE_COOLDOWN_MS,
  CHAT_MIN_FONT_SIZE,
  CHAT_MAX_FONT_SIZE,
  CHAT_DEFAULT_FONT_SIZE,
  CHAT_TRANSLATION_VERSION,
  clampChatFontSize,
  canPlayerSendChatMessage,
  countUnreadChatMessages,
  enforceChatMessageLimit,
  pruneChatMessagesByInactivity,
  PlayerMenuPreferences,
  translateChatMessageText,
} from '../game/rules';
import { PlayerAccount } from '../game/galaxyWorld';
import { GameLanguage } from '../game/i18n';

interface OnlineChatWidgetProps {
  lang: GameLanguage;
  currentPlayer: PlayerAccount | null;
  players: Record<string, PlayerAccount>;
  chatMessages: GalaxyChatMessage[];
  onSendMessage: (channel: ChatChannelType, text: string, taggedUsername?: string) => void;
  onUpdateMenuPreferences?: (patch: Partial<PlayerMenuPreferences>) => void;
}

export const OnlineChatWidget: React.FC<OnlineChatWidgetProps> = ({
  lang,
  currentPlayer,
  players,
  chatMessages,
  onSendMessage,
  onUpdateMenuPreferences,
}) => {
  const isEn = lang === 'en';
  const [isOpen, setIsOpen] = useState(false);
  const [channel, setChannel] = useState<ChatChannelType>(() => {
    const prefChan = currentPlayer?.menuPreferences?.chatChannel;
    if (prefChan === 'allies' || prefChan === 'alliance') return 'allies';
    return 'general';
  });
  const [inputText, setInputText] = useState('');
  const [taggedUser, setTaggedUser] = useState<string | undefined>(undefined);
  const [fontSize, setFontSize] = useState<number>(() => {
    if (typeof currentPlayer?.menuPreferences?.chatFontSize === 'number') {
      return clampChatFontSize(currentPlayer.menuPreferences.chatFontSize);
    }
    try {
      const saved = Number(localStorage.getItem('bless_galaxy_chat_font_size'));
      return clampChatFontSize(saved);
    } catch {
      return CHAT_DEFAULT_FONT_SIZE;
    }
  });
  const [localLastSentAt, setLocalLastSentAt] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [chatClockMs, setChatClockMs] = useState<number>(() => Date.now());
  const [seenWatermarkTs, setSeenWatermarkTs] = useState<number>(() => Date.now());
  const [seenMessageIds, setSeenMessageIds] = useState<Set<string>>(() => new Set());
  const [upgradedTranslations, setUpgradedTranslations] = useState<
    Record<
      string,
      {
        textEs: string;
        textEn: string;
        sourceLang: 'es' | 'en' | 'other';
        translationVersion: number;
      }
    >
  >({});

  const hydratedChatPlayerIdRef = useRef<string | null>(null);
  const isHydratingChatRef = useRef<boolean>(false);
  const unreadBaselinePlayerRef = useRef<string | null>(null);
  const hasHydratedInitialMessagesRef = useRef<boolean>(false);
  const requestedUpgradeIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!currentPlayer?.id || currentPlayer.id === '__ADMIN_OBSERVER__') return;
    if (hydratedChatPlayerIdRef.current !== currentPlayer.id && currentPlayer.menuPreferences) {
      isHydratingChatRef.current = true;
      hydratedChatPlayerIdRef.current = currentPlayer.id;
      const prefs = currentPlayer.menuPreferences;
      if (typeof prefs.chatFontSize === 'number') {
        const clamped = clampChatFontSize(prefs.chatFontSize);
        setFontSize(clamped);
        try {
          localStorage.setItem('bless_galaxy_chat_font_size', String(clamped));
        } catch {
          // ignore
        }
      }
      if (prefs.chatChannel === 'allies' || prefs.chatChannel === 'alliance') {
        setChannel('allies');
      } else if (prefs.chatChannel === 'general') {
        setChannel('general');
      }
      window.setTimeout(() => {
        isHydratingChatRef.current = false;
      }, 0);
    } else if (hydratedChatPlayerIdRef.current !== currentPlayer.id) {
      hydratedChatPlayerIdRef.current = currentPlayer.id;
    }
  }, [currentPlayer?.id, currentPlayer?.menuPreferences]);

  const onUpdateChatPrefsRef = useRef(onUpdateMenuPreferences);
  useEffect(() => {
    onUpdateChatPrefsRef.current = onUpdateMenuPreferences;
  }, [onUpdateMenuPreferences]);

  useEffect(() => {
    if (!currentPlayer?.id || currentPlayer.id === '__ADMIN_OBSERVER__') return;
    if (isHydratingChatRef.current) return;
    onUpdateChatPrefsRef.current?.({
      chatFontSize: fontSize,
      chatChannel: channel,
    });
  }, [currentPlayer?.id, fontSize, channel]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const effectiveLastSentAt = Math.max(localLastSentAt, Number(currentPlayer?.lastChatSentAt || 0));
  const cooldownStatus = useMemo(
    () => canPlayerSendChatMessage(effectiveLastSentAt, nowMs),
    [effectiveLastSentAt, nowMs]
  );

  // Update timer when cooldown is active
  useEffect(() => {
    if (cooldownStatus.allowed) return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 150);
    return () => window.clearInterval(interval);
  }, [cooldownStatus.allowed]);

  const handleAdjustFontSize = (delta: number) => {
    setFontSize((prev) => {
      const next = clampChatFontSize(prev + delta);
      try {
        localStorage.setItem('bless_galaxy_chat_font_size', String(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  // Online commanders (excluding AI factions)
  const onlinePlayers = useMemo(() => {
    return Object.values(players).filter(
      (p) => !p.id.startsWith('faction-') && (p.isOnline || p.id === currentPlayer?.id)
    );
  }, [players, currentPlayer?.id]);

  // Allied online or registered commanders for the current player
  const alliedPlayers = useMemo(() => {
    if (!currentPlayer) return [];
    const myAllies = currentPlayer.alliedPlayerIds || [];
    return Object.values(players).filter(
      (p) =>
        p.id !== currentPlayer.id &&
        !p.id.startsWith('faction-') &&
        (myAllies.includes(p.id) || (p.alliedPlayerIds || []).includes(currentPlayer.id))
    );
  }, [players, currentPlayer]);

  const isMessageAccessibleToCurrentPlayer = React.useCallback(
    (msg: GalaxyChatMessage): boolean => {
      if (msg.channel === 'general') return true;
      if (msg.channel !== 'allies' || !currentPlayer) return false;
      const myAllies = currentPlayer.alliedPlayerIds || [];
      const sender = players[msg.senderId];
      const senderAllies = sender?.alliedPlayerIds || [];
      const sameClan = Boolean(currentPlayer.clanId && sender?.clanId === currentPlayer.clanId);
      return (
        msg.senderId === currentPlayer.id ||
        sameClan ||
        myAllies.includes(msg.senderId) ||
        senderAllies.includes(currentPlayer.id)
      );
    },
    [currentPlayer, players]
  );

  // Periodic 30s clock tick so 3-hour chat inactivity auto-clear reflects promptly even on idle tabs
  useEffect(() => {
    if (!Array.isArray(chatMessages) || chatMessages.length === 0) return;
    setChatClockMs(Date.now());
    const timer = window.setInterval(() => {
      setChatClockMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [chatMessages]);

  const activeChatMessages = useMemo(
    () => pruneChatMessagesByInactivity(chatMessages || [], chatClockMs).messages,
    [chatMessages, chatClockMs]
  );

  // Enforce max 30 messages & filter by channel ('general' vs 'allies')
  const visibleMessages = useMemo(() => {
    const capped = enforceChatMessageLimit(activeChatMessages, MAX_CHAT_MESSAGES);
    return capped.filter((msg) => {
      if (channel === 'general') {
        return msg.channel === 'general';
      }
      return msg.channel === 'allies' && isMessageAccessibleToCurrentPlayer(msg);
    });
  }, [activeChatMessages, channel, isMessageAccessibleToCurrentPlayer]);

  // Helper to mark all currently existing messages as seen and advance the seen watermark timestamp
  const markCurrentMessagesAsSeen = React.useCallback((msgs: GalaxyChatMessage[]) => {
    const capped = enforceChatMessageLimit(msgs || [], MAX_CHAT_MESSAGES);
    let maxTs = Date.now();
    const ids = new Set<string>();
    for (const m of capped) {
      if (m?.id) ids.add(m.id);
      if (typeof m?.timestamp === 'number' && m.timestamp > maxTs) {
        maxTs = m.timestamp;
      }
    }
    setSeenWatermarkTs((prev) => Math.max(prev, maxTs));
    setSeenMessageIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) next.add(id);
      return next;
    });
  }, []);

  // Reset baseline whenever player changes so pre-existing old chat messages are never counted as unread
  useEffect(() => {
    const pid = currentPlayer?.id || '__GUEST__';
    if (unreadBaselinePlayerRef.current !== pid) {
      unreadBaselinePlayerRef.current = pid;
      hasHydratedInitialMessagesRef.current = false;
      const capped = enforceChatMessageLimit(chatMessages || [], MAX_CHAT_MESSAGES);
      let maxTs = Date.now();
      const initialIds = new Set<string>();
      for (const m of capped) {
        if (m?.id) initialIds.add(m.id);
        if (typeof m?.timestamp === 'number' && m.timestamp > maxTs) {
          maxTs = m.timestamp;
        }
      }
      setSeenWatermarkTs(maxTs);
      setSeenMessageIds(initialIds);
      if (capped.length > 0) {
        hasHydratedInitialMessagesRef.current = true;
      }
    }
    const timer = window.setTimeout(() => {
      hasHydratedInitialMessagesRef.current = true;
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [currentPlayer?.id, chatMessages]);

  // First non-empty server snapshot hydration right after login while chat is closed:
  // treat pre-existing history as already seen, without hiding genuinely new messages later
  useEffect(() => {
    if (hasHydratedInitialMessagesRef.current) return;
    if (!Array.isArray(chatMessages) || chatMessages.length === 0) return;
    hasHydratedInitialMessagesRef.current = true;
    markCurrentMessagesAsSeen(chatMessages);
  }, [chatMessages, markCurrentMessagesAsSeen]);

  // While chat is open, mark incoming messages as seen continuously and scroll to newest
  useEffect(() => {
    if (isOpen) {
      hasHydratedInitialMessagesRef.current = true;
      markCurrentMessagesAsSeen(chatMessages || []);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, visibleMessages.length, chatMessages, markCurrentMessagesAsSeen]);

  // Request full-sentence server translations for any legacy chat messages lacking translationVersion === 2
  useEffect(() => {
    if (!isOpen || visibleMessages.length === 0) return;
    const missingIds = visibleMessages
      .filter(
        (m) =>
          m.translationVersion !== CHAT_TRANSLATION_VERSION &&
          !upgradedTranslations[m.id] &&
          !requestedUpgradeIdsRef.current.has(m.id)
      )
      .map((m) => m.id);
    if (missingIds.length === 0) return;

    for (const id of missingIds) {
      requestedUpgradeIdsRef.current.add(id);
    }

    let cancelled = false;
    fetch('/api/chat/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageIds: missingIds }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.ok || !data?.translations) return;
        setUpgradedTranslations((prev) => ({
          ...prev,
          ...data.translations,
        }));
      })
      .catch(() => {
        // Fallback local upgraded translation is already displayed seamlessly
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, lang, visibleMessages, upgradedTranslations]);

  const handleToggleChatOpen = (nextOpen: boolean) => {
    // Capture exact watermark both when opening and right when closing so older messages are never counted again
    markCurrentMessagesAsSeen(chatMessages || []);
    setIsOpen(nextOpen);
  };

  const unreadCount = useMemo(
    () =>
      countUnreadChatMessages({
        messages: activeChatMessages,
        currentPlayerId: currentPlayer?.id,
        seenMessageIds,
        seenWatermarkTs,
        isChatOpen: isOpen,
        isMessageAccessible: isMessageAccessibleToCurrentPlayer,
      }),
    [activeChatMessages, currentPlayer?.id, seenMessageIds, seenWatermarkTs, isOpen, isMessageAccessibleToCurrentPlayer]
  );

  const handleTagPlayer = (username: string) => {
    setTaggedUser(username);
    setInputText((prev) => {
      const clean = prev.replace(/^@[A-Za-z0-9_-]+\s*/, '');
      return `@${username} ${clean}`;
    });
    inputRef.current?.focus();
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || !currentPlayer) return;

    const check = canPlayerSendChatMessage(effectiveLastSentAt, Date.now());
    if (!check.allowed) {
      setNowMs(Date.now());
      return;
    }

    onSendMessage(channel, trimmed, taggedUser);
    const sentTimestamp = Date.now();
    setLocalLastSentAt(sentTimestamp);
    setNowMs(sentTimestamp);
    setInputText('');
    setTaggedUser(undefined);
  };

  return (
    <div className="fixed bottom-3.5 left-3.5 z-30 flex flex-col items-start pointer-events-none">
      {/* Expandable Chat Panel */}
      {isOpen && (
        <div
          data-testid="bottom-left-chat-panel"
          className="pointer-events-auto mb-2.5 w-[340px] sm:w-[385px] rounded-2xl bg-slate-950/95 border-2 border-cyan-500/50 shadow-[0_12px_36px_rgba(0,0,0,0.9),0_0_20px_rgba(34,211,238,0.2)] backdrop-blur-xl overflow-hidden flex flex-col transition-all"
        >
          {/* Top Header Bar: Title, Font Size 11..16 Controls, Hide Button */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-slate-900 via-cyan-950/70 to-slate-900 border-b border-cyan-500/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-inner">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <span>{isEn ? 'Online Chat' : 'Chat en Línea'}</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-mono text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {onlinePlayers.length}
                  </span>
                </div>
                <div className="text-[9px] text-cyan-300/80 flex items-center gap-1">
                  <Globe2 className="w-2.5 h-2.5" />
                  <span>
                    {isEn
                      ? 'Auto-Translated to English • Max 30 msgs'
                      : 'Auto-Traducido al Español • Máx 30 msjs'}
                  </span>
                </div>
              </div>
            </div>

            {/* Font Size 11-16 Controls & Collapse Button */}
            <div className="flex items-center gap-1">
              <div
                className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-lg px-1 py-0.5"
                title={
                  isEn
                    ? 'Adjust chat font size (11 to 16)'
                    : 'Ajustar tamaño de letra del chat (11 a 16)'
                }
              >
                <button
                  type="button"
                  data-testid="chat-font-decrease-btn"
                  onClick={() => handleAdjustFontSize(-1)}
                  disabled={fontSize <= CHAT_MIN_FONT_SIZE}
                  className="px-1.5 py-0.5 text-[10px] font-black text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  A-
                </button>
                <span
                  data-testid="chat-font-size-readout"
                  className="px-1 text-[10px] font-mono font-bold text-cyan-300"
                >
                  {fontSize}
                </span>
                <button
                  type="button"
                  data-testid="chat-font-increase-btn"
                  onClick={() => handleAdjustFontSize(1)}
                  disabled={fontSize >= CHAT_MAX_FONT_SIZE}
                  className="px-1.5 py-0.5 text-[11px] font-black text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                data-testid="chat-hide-btn"
                onClick={() => handleToggleChatOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 cursor-pointer"
                title={isEn ? 'Hide Chat' : 'Esconder Chat'}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Channel Selector Tabs: General vs Allies */}
          <div className="grid grid-cols-2 bg-slate-900/90 border-b border-slate-800 p-1 gap-1">
            <button
              type="button"
              data-testid="chat-tab-general"
              onClick={() => setChannel('general')}
              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                channel === 'general'
                  ? 'bg-gradient-to-b from-cyan-500/30 to-cyan-700/30 text-cyan-200 border border-cyan-400/50 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isEn ? 'General Chat' : 'Chat General'}</span>
            </button>
            <button
              type="button"
              data-testid="chat-tab-allies"
              onClick={() => setChannel('allies')}
              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                channel === 'allies'
                  ? 'bg-gradient-to-b from-emerald-500/30 to-emerald-700/30 text-emerald-200 border border-emerald-400/50 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>
                {isEn ? 'Allies Only' : 'Solo Aliados'} ({alliedPlayers.length})
              </span>
            </button>
          </div>

          {/* Quick Tag Bar: Click any online commander to @tag them */}
          <div
            data-testid="chat-online-players-bar"
            className="scrollbar-chat-x px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-0.5">
              <AtSign className="w-3 h-3 text-cyan-400" />
              {isEn ? 'Tag:' : 'Etiquetar:'}
            </span>
            {(channel === 'allies' ? alliedPlayers : onlinePlayers).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleTagPlayer(p.username)}
                className="shrink-0 px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-cyan-950/80 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
                title={
                  isEn ? `Tag @${p.username} in message` : `Etiquetar a @${p.username} en el mensaje`
                }
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: p.id === currentPlayer?.id ? '#38bdf8' : '#34d399',
                  }}
                />
                <span>@{p.username}</span>
              </button>
            ))}
            {channel === 'allies' && alliedPlayers.length === 0 && (
              <span className="text-[10px] text-slate-500 italic">
                {isEn ? 'No active allies yet' : 'Sin aliados activos aún'}
              </span>
            )}
          </div>

          {/* Messages List (capped at 30 messages, auto-translated to active language) */}
          <div
            data-testid="chat-messages-container"
            className="h-60 overflow-y-auto px-3 py-2.5 space-y-2 bg-slate-950/80"
          >
            {visibleMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 text-slate-400">
                <MessageSquare className="w-7 h-7 text-cyan-500/40 mb-1.5" />
                <p className="text-xs font-semibold text-slate-300">
                  {channel === 'allies'
                    ? isEn
                      ? 'Allies Tactical Channel'
                      : 'Canal Táctico de Aliados'
                    : isEn
                    ? 'General Galaxy Channel'
                    : 'Canal General de la Galaxia'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isEn
                    ? 'Write in English or Spanish. Messages translate automatically to your language.'
                    : 'Escribe en Español o Inglés. Los mensajes se traducen automáticamente a tu idioma.'}
                </p>
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const isMe = msg.senderId === currentPlayer?.id;
                const isTaggedMe =
                  Boolean(currentPlayer?.username) &&
                  Boolean(msg.taggedUsername) &&
                  msg.taggedUsername!.toLowerCase() === currentPlayer!.username.toLowerCase();

                // Compute displayed full-sentence text in the user's selected game language ('es' or 'en')
                const upgraded =
                  msg.translationVersion === CHAT_TRANSLATION_VERSION
                    ? {
                        textEs: msg.textEs,
                        textEn: msg.textEn,
                        sourceLang: msg.sourceLang,
                      }
                    : upgradedTranslations[msg.id];
                const localTranslation = translateChatMessageText(msg.originalText, lang);
                const displayedText = upgraded
                  ? lang === 'es'
                    ? upgraded.textEs || localTranslation.translatedText
                    : upgraded.textEn || localTranslation.translatedText
                  : localTranslation.translatedText;

                const effectiveSourceLang = upgraded?.sourceLang || msg.sourceLang;
                const wasTranslated =
                  effectiveSourceLang !== lang &&
                  displayedText.trim().toLowerCase() !== msg.originalText.trim().toLowerCase();

                const timeLabel = new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });

                return (
                  <div
                    key={msg.id}
                    data-testid="chat-message-item"
                    className={`rounded-xl px-2.5 py-2 border transition-colors ${
                      isTaggedMe
                        ? 'bg-amber-950/40 border-amber-400/60 shadow-[0_0_12px_rgba(251,191,36,0.15)]'
                        : isMe
                        ? 'bg-cyan-950/40 border-cyan-500/40'
                        : msg.channel === 'allies'
                        ? 'bg-emerald-950/30 border-emerald-500/35'
                        : 'bg-slate-900/90 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: isMe
                              ? '#38bdf8'
                              : msg.channel === 'allies'
                              ? '#34d399'
                              : '#60a5fa',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleTagPlayer(msg.senderName)}
                          className="font-black text-white hover:text-cyan-300 truncate cursor-pointer"
                          style={{ fontSize: `${Math.max(11, fontSize - 1)}px` }}
                        >
                          {msg.senderName}
                        </button>
                        {msg.channel === 'allies' && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-bold uppercase text-emerald-300">
                            {isEn ? 'Ally' : 'Aliado'}
                          </span>
                        )}
                        {msg.taggedUsername && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-400/40 text-[10px] font-bold text-amber-300 truncate">
                            @{msg.taggedUsername}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {wasTranslated && (
                          <span
                            className="px-1 py-0.2 rounded bg-cyan-500/15 border border-cyan-400/30 text-[8px] font-mono uppercase text-cyan-300"
                            title={`${isEn ? 'Original' : 'Original'}: ${msg.originalText}`}
                          >
                            {effectiveSourceLang.toUpperCase()}→{lang.toUpperCase()}
                          </span>
                        )}
                        <span className="text-[9px] font-mono text-slate-400">{timeLabel}</span>
                      </div>
                    </div>

                    <p
                      data-testid="chat-message-text"
                      className="text-slate-100 font-medium leading-snug break-words select-text"
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      {displayedText}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form & 3-Second Cooldown Indicator */}
          <form
            onSubmit={handleSend}
            className="p-2.5 bg-slate-900/95 border-t border-cyan-500/30 flex flex-col gap-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type="text"
                data-testid="chat-message-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                maxLength={500}
                placeholder={
                  channel === 'allies'
                    ? isEn
                      ? 'Message allies (@user to tag)...'
                      : 'Mensaje a aliados (@usuario para etiquetar)...'
                    : isEn
                    ? 'Message everyone (@user to tag)...'
                    : 'Mensaje a todos (@usuario para etiquetar)...'
                }
                className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none"
                style={{ fontSize: `${fontSize}px` }}
              />
              <button
                type="submit"
                data-testid="chat-send-btn"
                disabled={!cooldownStatus.allowed || !inputText.trim()}
                className={`px-3.5 py-2 rounded-xl font-black uppercase tracking-wider text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
                  !cooldownStatus.allowed
                    ? 'bg-amber-950/60 border-amber-500/50 text-amber-300 cursor-not-allowed'
                    : !inputText.trim()
                    ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-b from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-cyan-300/60 shadow-[0_3px_0_#0e7490]'
                }`}
              >
                {!cooldownStatus.allowed ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span data-testid="chat-cooldown-timer">
                      {Math.ceil(cooldownStatus.remainingMs / 1000)}s
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Send' : 'Enviar'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span>
                {isEn
                  ? `Messages: ${visibleMessages.length}/${MAX_CHAT_MESSAGES} (oldest auto-deletes)`
                  : `Mensajes: ${visibleMessages.length}/${MAX_CHAT_MESSAGES} (el más viejo se borra)`}
              </span>
              <span>
                {isEn
                  ? `Cooldown: ${CHAT_MESSAGE_COOLDOWN_MS / 1000}s per message`
                  : `Espera: ${CHAT_MESSAGE_COOLDOWN_MS / 1000}s por mensaje`}
              </span>
            </div>
          </form>
        </div>
      )}

      {/* Bottom-Left Round 2.5D Chat Button (similar to Menu button) */}
      <button
        type="button"
        data-testid="bottom-left-chat-btn"
        onClick={() => handleToggleChatOpen(!isOpen)}
        className={`pointer-events-auto relative w-14 h-14 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:translate-y-0.5 cursor-pointer border-2 ${
          isOpen
            ? 'bg-gradient-to-b from-cyan-500 via-cyan-600 to-blue-800 border-cyan-200 text-white shadow-[0_5px_0_#083344,0_8px_20px_rgba(34,211,238,0.45)]'
            : 'bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 hover:from-cyan-900/80 hover:to-slate-900 border-cyan-400/70 text-cyan-200 shadow-[0_5px_0_#020617,0_8px_20px_rgba(0,0,0,0.85)]'
        }`}
        title={isEn ? 'Open / Hide Online Chat' : 'Abrir / Esconder Chat en Línea'}
      >
        <MessageSquare className="w-5 h-5 text-cyan-300 drop-shadow" />
        <span className="text-[10px] font-black uppercase tracking-wider leading-none text-white drop-shadow">
          Chat
        </span>

        {/* Unread or Online Indicator Badge */}
        {!isOpen && unreadCount > 0 ? (
          <span
            data-testid="chat-unread-badge"
            className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 border-2 border-slate-950 text-[10px] font-black text-white flex items-center justify-center shadow"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950 shadow" />
        )}
      </button>
    </div>
  );
};
