import { PlayerDiviWalletRecord } from './types';

export interface PlayerSessionEntry {
  token: string;
  playerId: string;
  username: string;
  createdAt: number;
  lastActiveAt: number;
  expiresAt: number;
}

export interface DiviIsolationCheckResult {
  allowed: boolean;
  statusCode?: number;
  error?: string;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours sliding session
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window

function generateSecureTokenHex(byteLen = 32): string {
  const buf = new Uint8Array(byteLen);
  globalThis.crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * DiviGamePlayerIsolation
 * Enforces strict server-side authentication, per-player ownership isolation,
 * anti-IDOR / anti-horizontal privilege escalation guards, and rate limiting.
 * Never trusts playerId supplied by the frontend; identity comes exclusively from verified session tokens.
 */
export class DiviGamePlayerIsolation {
  private readonly sessions = new Map<string, PlayerSessionEntry>();
  private readonly rateBuckets = new Map<string, number[]>();

  issuePlayerSession(playerId: string, username: string): PlayerSessionEntry {
    const cleanId = String(playerId || '').trim();
    if (!cleanId) {
      throw new Error('Cannot issue player session without valid playerId.');
    }
    const now = Date.now();
    this.pruneExpiredSessions(now);
    const token = generateSecureTokenHex(32);
    const entry: PlayerSessionEntry = {
      token,
      playerId: cleanId,
      username: String(username || '').trim(),
      createdAt: now,
      lastActiveAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    this.sessions.set(token, entry);
    return entry;
  }

  revokePlayerSession(token: string): void {
    const clean = String(token || '').trim();
    if (clean) {
      this.sessions.delete(clean);
    }
  }

  private pruneExpiredSessions(now = Date.now()): void {
    if (this.sessions.size < 500) return;
    for (const [k, v] of this.sessions.entries()) {
      if (now >= v.expiresAt) {
        this.sessions.delete(k);
      }
    }
  }

  verifySessionToken(rawHeaderOrToken: string | undefined | null): PlayerSessionEntry | null {
    const raw = String(rawHeaderOrToken || '').trim();
    if (!raw) return null;
    const token = raw.replace(/^Bearer\s+/i, '').trim();
    if (token.length < 32) return null;
    const entry = this.sessions.get(token);
    if (!entry) return null;
    if (!timingSafeStringEqual(entry.token, token)) return null;
    const now = Date.now();
    if (now >= entry.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    entry.lastActiveAt = now;
    entry.expiresAt = now + SESSION_TTL_MS;
    return entry;
  }

  /**
   * Anti-IDOR strict check:
   * - Authenticated session is mandatory.
   * - If client attempted to specify another playerId in body/query/params, reject immediately with 403.
   * - If target wallet belongs to another playerId, reject immediately with 403.
   */
  assertStrictPlayerOwnership(params: {
    authenticatedPlayerId: string | null | undefined;
    clientSuppliedPlayerId?: string | null;
    resourceOwnerPlayerId?: string | null;
    resourceLabel?: string;
  }): DiviIsolationCheckResult {
    const authId = String(params.authenticatedPlayerId || '').trim();
    if (!authId) {
      return {
        allowed: false,
        statusCode: 401,
        error: 'Autenticación requerida: sesión de jugador no válida o expirada.',
      };
    }
    const clientSupplied = String(params.clientSuppliedPlayerId || '').trim();
    if (clientSupplied && clientSupplied !== authId) {
      return {
        allowed: false,
        statusCode: 403,
        error: `Acceso denegado (aislamiento de cuentas): no puedes operar sobre ${
          params.resourceLabel || 'la wallet DIVI'
        } de otro jugador.`,
      };
    }
    const ownerId = String(params.resourceOwnerPlayerId || '').trim();
    if (ownerId && ownerId !== authId) {
      return {
        allowed: false,
        statusCode: 403,
        error: `Acceso denegado: ${
          params.resourceLabel || 'este recurso DIVI'
        } pertenece a otra cuenta.`,
      };
    }
    return { allowed: true };
  }

  /**
   * Sliding-window rate limiter per player & action category.
   */
  checkRateLimit(
    bucketKey: string,
    maxRequestsPerMinute: number = 30,
    nowMs: number = Date.now()
  ): DiviIsolationCheckResult {
    const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;
    const timestamps = (this.rateBuckets.get(bucketKey) || []).filter((ts) => ts > cutoff);
    if (timestamps.length >= maxRequestsPerMinute) {
      this.rateBuckets.set(bucketKey, timestamps);
      return {
        allowed: false,
        statusCode: 429,
        error: 'Demasiadas solicitudes en tu Wallet DIVI. Espera unos segundos e inténtalo de nuevo.',
      };
    }
    timestamps.push(nowMs);
    this.rateBuckets.set(bucketKey, timestamps);
    return { allowed: true };
  }

  /**
   * Returns a safe wallet view strictly stripped of any accidental secret properties.
   */
  static sanitizeWalletForPlayerResponse(wallet: PlayerDiviWalletRecord): PlayerDiviWalletRecord {
    return {
      id: wallet.id,
      player_id: wallet.player_id,
      public_address: wallet.public_address,
      encrypted_wallet_data: wallet.encrypted_wallet_data
        ? {
            version: wallet.encrypted_wallet_data.version,
            algorithm: wallet.encrypted_wallet_data.algorithm,
            kdf: wallet.encrypted_wallet_data.kdf,
            kdfParams: { ...wallet.encrypted_wallet_data.kdfParams },
            saltHex: wallet.encrypted_wallet_data.saltHex,
            ivHex: wallet.encrypted_wallet_data.ivHex,
            ciphertextHex: wallet.encrypted_wallet_data.ciphertextHex,
            address: wallet.encrypted_wallet_data.address,
            derivationPath: wallet.encrypted_wallet_data.derivationPath,
            createdAt: wallet.encrypted_wallet_data.createdAt,
          }
        : null,
      derivation_path: wallet.derivation_path,
      created_at: wallet.created_at,
      updated_at: wallet.updated_at,
      wallet_status: wallet.wallet_status,
    };
  }
}
