import { ShipTypeId } from './rules';

export type ExplosionSoundKind =
  | 'light_ship'
  | 'medium_ship'
  | 'heavy_cruiser'
  | 'defense_turret'
  | 'star_base';

export interface SpatialAudioParams {
  gain: number;
  pan: number;
  lowpassHz: number;
}

export interface SpaceMusicTrackSpec {
  id: string;
  index: number;
  title: string;
  style: string;
  rootHz: number;
  scaleRatios: number[];
  chordProg: number[][];
  arpPattern: number[];
  padCutoffHz: number;
  arpWave: OscillatorType;
  pulseSpeed: number;
}

export const SPACE_MUSIC_TRACKS: SpaceMusicTrackSpec[] = [
  {
    id: 'nebula_imperial',
    index: 0,
    title: 'Nebulosa Imperial',
    style: 'Ambiental Cósmico Profundo',
    rootHz: 73.42, // D2 Dorian
    scaleRatios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 5 / 3, 9 / 5, 2],
    chordProg: [
      [0, 2, 4, 6],
      [3, 5, 7, 1],
      [4, 6, 1, 3],
      [2, 4, 6, 0],
    ],
    arpPattern: [0, 4, 2, 6, 4, 7, 5, 2],
    padCutoffHz: 950,
    arpWave: 'sine',
    pulseSpeed: 1.0,
  },
  {
    id: 'orbital_fleet',
    index: 1,
    title: 'Flota Estelar en Órbita',
    style: 'Pulso Táctico Espacial',
    rootHz: 110.0, // A2 Aeolian
    scaleRatios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
    chordProg: [
      [0, 2, 4, 7],
      [5, 0, 2, 4],
      [3, 5, 0, 2],
      [4, 6, 1, 4],
    ],
    arpPattern: [0, 2, 4, 7, 4, 2, 5, 3],
    padCutoffHz: 1180,
    arpWave: 'triangle',
    pulseSpeed: 1.15,
  },
  {
    id: 'orion_crystals',
    index: 2,
    title: 'Cristales de Orión',
    style: 'Armonía Cristalina Etérea',
    rootHz: 82.41, // E2 Minor / Lydian Starlight
    scaleRatios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
    chordProg: [
      [0, 4, 6, 2],
      [2, 5, 7, 4],
      [5, 0, 2, 7],
      [3, 5, 7, 2],
    ],
    arpPattern: [7, 4, 2, 0, 6, 4, 2, 5],
    padCutoffHz: 1320,
    arpWave: 'sine',
    pulseSpeed: 0.92,
  },
  {
    id: 'event_horizon',
    index: 3,
    title: 'Horizonte de Eventos',
    style: 'Exploración Galáctica',
    rootHz: 65.41, // C2 Deep Space Minor
    scaleRatios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
    chordProg: [
      [0, 2, 4, 6],
      [5, 7, 2, 4],
      [3, 5, 0, 2],
      [6, 1, 3, 5],
    ],
    arpPattern: [0, 3, 4, 7, 6, 4, 3, 2],
    padCutoffHz: 860,
    arpWave: 'triangle',
    pulseSpeed: 0.88,
  },
  {
    id: 'cruiser_command',
    index: 4,
    title: 'Comando de Cruceros',
    style: 'Estrategia Interestelar',
    rootHz: 92.5, // F#2 Tactical Minor
    scaleRatios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
    chordProg: [
      [0, 2, 4, 7],
      [2, 4, 6, 1],
      [3, 5, 7, 2],
      [4, 6, 1, 3],
    ],
    arpPattern: [0, 4, 7, 4, 2, 5, 4, 1],
    padCutoffHz: 1120,
    arpWave: 'triangle',
    pulseSpeed: 1.08,
  },
];

export const TITANUS_BATTLE_MUSIC_TRACK: SpaceMusicTrackSpec = {
  id: 'titanus_boss_battle',
  index: 99,
  title: 'Asedio de Titanus (Batalla Impactante)',
  style: 'Combate Total · Bloqueado mientras Titanus esté en el sector',
  rootHz: 73.42, // D2 Phrygian Dominant / Harmonic Minor Boss Battle
  scaleRatios: [1, 16 / 15, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
  chordProg: [
    [0, 4, 7, 2],
    [5, 0, 2, 7],
    [1, 4, 6, 0],
    [4, 6, 1, 4],
  ],
  arpPattern: [0, 4, 7, 5, 4, 1, 4, 7, 0, 2, 4, 6, 7, 5, 4, 1],
  padCutoffHz: 2150,
  arpWave: 'sawtooth',
  pulseSpeed: 1.65,
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicTimerId: ReturnType<typeof setInterval> | null = null;
  private musicIntervalMs = 550;
  private musicStep = 0;
  private musicStarted = false;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private lastShotSoundAt = 0;
  private lastSuperFreezeSoundAt = 0;
  private lastSuperNanoSoundAt = 0;
  private lastSuperLaserSoundAt = 0;
  private lastThrusterSoundAt = 0;
  public muted: boolean = false;
  public volume: number = 1.5; // Por defecto al máximo (150% = +50% de aumento sobre el 100%)
  public musicMuted: boolean = false;
  public musicVolume: number = 1.0; // 100% por defecto (0.0 a 1.5)
  public currentMusicTrackIndex: number = 0;
  public titanusBattleMusicActive: boolean = false;
  private preTitanusMusicMuted: boolean | null = null;


  private getOrCreateAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.masterCompressor) {
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
      comp.knee.setValueAtTime(18, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
      comp.release.setValueAtTime(0.18, this.ctx.currentTime);
      comp.connect(this.ctx.destination);
      this.masterCompressor = comp;
    }
    if (this.ctx && !this.musicMasterGain) {
      const mGain = this.ctx.createGain();
      const effectiveVol = this.titanusBattleMusicActive
        ? Math.max(0.15, this.musicVolume)
        : this.musicMuted
        ? 0
        : this.musicVolume;
      const targetGain = effectiveVol * 0.24;
      mGain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
      mGain.connect(this.masterCompressor || this.ctx.destination);
      this.musicMasterGain = mGain;
    }
    return this.ctx;
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted || this.volume <= 0.001) return null;
    return this.getOrCreateAudioContext();
  }

  private getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.whiteNoiseBuffer && this.whiteNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.whiteNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 1.8);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuffer = buffer;
    return buffer;
  }

  /**
   * Pink noise (-3dB/octave) for warm, realistic rocket exhaust, plasma roar, and deep explosion rumbles.
   */
  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuffer = buffer;
    return buffer;
  }

  /**
   * Calcula la atenuación espacial en función de qué tan cerca está la cámara (posición X/Y y nivel de zoom)
   * del punto donde se produce el sonido. El alcance al alejarse está aumentado en un +50% para que se
   * escuche desde mayor distancia mientras disminuye gradualmente al alejarse hasta llegar a silencio.
   */
  public computeSpatialParams(
    sourceX: number,
    sourceY: number,
    camX: number,
    camY: number,
    camZoom: number,
    viewportWidth = 1280,
    maxAudibleWorldDist = 2175
  ): SpatialAudioParams {
    // Alcance de zoom al alejarse aumentado en +50% (permite escuchar hasta camZoom > 0.09 en vez de 0.14)
    const minAudibleZoom = 0.09;
    if (camZoom <= minAudibleZoom) {
      return { gain: 0, pan: 0, lowpassHz: 400 };
    }

    const worldDist = Math.hypot(sourceX - camX, sourceY - camY);
    if (worldDist >= maxAudibleWorldDist) {
      return { gain: 0, pan: 0, lowpassHz: 400 };
    }

    // Factor por cercanía en el plano del escenario con alcance extendido (+50%) y caída progresiva suave
    const distRatio = Math.max(0, 1 - worldDist / maxAudibleWorldDist);
    const distanceGain = Math.pow(distRatio, 1.55);

    // Factor por cercanía de cámara (zoom) con +50% más de alcance al alejar la cámara
    const zoomProximity = Math.max(
      0,
      Math.min(1.25, Math.pow((camZoom - minAudibleZoom) / 0.62, 0.92))
    );

    const totalGain = distanceGain * zoomProximity;
    if (totalGain < 0.008) {
      return { gain: 0, pan: 0, lowpassHz: 450 };
    }

    const halfW = Math.max(320, viewportWidth * 0.5);
    const pan = Math.max(-0.85, Math.min(0.85, ((sourceX - camX) * camZoom) / halfW));
    const lowpassHz = Math.round(
      620 + 14800 * Math.pow(distRatio, 0.95) * Math.min(1, zoomProximity)
    );

    return {
      gain: totalGain,
      pan,
      lowpassHz,
    };
  }

  /**
   * Crea un bus espacializado (Filtro paso-bajo por distancia + Paneo estéreo + Atenuación por distancia y volumen maestro)
   * conectado al compresor maestro para evitar saturación y lograr un sonido profesional.
   */
  private createSpatialBus(
    ctx: AudioContext,
    spatial?: SpatialAudioParams
  ): AudioNode | null {
    if (this.muted || this.volume <= 0.001) return null;
    const gainVal = (spatial ? spatial.gain : 1) * this.volume;
    if (gainVal <= 0.006) return null;

    const now = ctx.currentTime;
    const outTarget = this.masterCompressor || ctx.destination;

    const spatialGain = ctx.createGain();
    spatialGain.gain.setValueAtTime(gainVal, now);

    const distFilter = ctx.createBiquadFilter();
    distFilter.type = 'lowpass';
    distFilter.frequency.setValueAtTime(spatial ? spatial.lowpassHz : 15000, now);
    distFilter.Q.setValueAtTime(0.7, now);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(spatial ? spatial.pan : 0, now);
      distFilter.connect(panner);
      panner.connect(spatialGain);
    } else {
      distFilter.connect(spatialGain);
    }

    spatialGain.connect(outTarget);
    return distFilter;
  }

  public setVolume(nextVolume: number): number {
    const clamped = Math.max(0, Math.min(1.5, Number(nextVolume.toFixed(2))));
    this.volume = clamped;
    if (clamped <= 0.001) {
      this.muted = true;
    } else if (this.muted) {
      this.muted = false;
    }
    return this.volume;
  }

  public adjustVolume(delta: number): number {
    const base = this.muted ? 0 : this.volume;
    return this.setVolume(base + delta);
  }

  public setMuted(nextMuted: boolean): boolean {
    this.muted = nextMuted;
    if (!nextMuted && this.volume <= 0.05) {
      this.volume = 1.5;
    }
    return this.muted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  private syncMusicGainNode(): void {
    if (!this.ctx || !this.musicMasterGain) return;
    const now = this.ctx.currentTime;
    // Mientras Titanus esté activo, la música de batalla suena aunque el sonido o la música estén en mute; solo se puede bajar (mín 15%) o subir (máx 150%)
    if (this.titanusBattleMusicActive) {
      const activeVol = Math.max(0.15, Math.min(1.5, this.musicVolume));
      this.musicMasterGain.gain.setTargetAtTime(activeVol * 0.24, now, 0.08);
      return;
    }
    const target = this.musicMuted || this.musicVolume <= 0.001 ? 0 : this.musicVolume * 0.24;
    this.musicMasterGain.gain.setTargetAtTime(target, now, 0.08);
  }

  public setMusicVolume(nextVolume: number): number {
    if (this.titanusBattleMusicActive) {
      const clampedActive = Math.max(0.15, Math.min(1.5, Number(nextVolume.toFixed(2))));
      this.musicVolume = clampedActive;
      this.musicMuted = false;
      this.syncMusicGainNode();
      this.ensureMusicLoopRunning();
      return this.musicVolume;
    }
    const clamped = Math.max(0, Math.min(1.5, Number(nextVolume.toFixed(2))));
    this.musicVolume = clamped;
    if (clamped <= 0.001) {
      this.musicMuted = true;
    } else if (this.musicMuted) {
      this.musicMuted = false;
    }
    this.syncMusicGainNode();
    if (!this.musicMuted && !this.musicStarted) {
      this.startRandomMusic();
    }
    return this.musicVolume;
  }

  public adjustMusicVolume(delta: number): number {
    if (this.titanusBattleMusicActive) {
      return this.setMusicVolume(this.musicVolume + delta);
    }
    const base = this.musicMuted ? 0 : this.musicVolume;
    return this.setMusicVolume(base + delta);
  }

  public setMusicMuted(nextMuted: boolean): boolean {
    if (this.titanusBattleMusicActive) {
      // Mientras Titanus esté presente, la música no se puede poner en mute; solo bajar o subir
      this.musicMuted = false;
      if (this.musicVolume < 0.15) {
        this.musicVolume = 1.0;
      }
      this.syncMusicGainNode();
      this.ensureMusicLoopRunning();
      return false;
    }
    this.musicMuted = nextMuted;
    if (!nextMuted && this.musicVolume <= 0.05) {
      this.musicVolume = 1.0;
    }
    this.syncMusicGainNode();
    if (!nextMuted && !this.musicStarted) {
      this.startRandomMusic();
    }
    return this.musicMuted;
  }

  public toggleMusicMute(): boolean {
    if (this.titanusBattleMusicActive) {
      return this.setMusicMuted(false);
    }
    return this.setMusicMuted(!this.musicMuted);
  }

  public getCurrentMusicTrack(): SpaceMusicTrackSpec {
    if (this.titanusBattleMusicActive) {
      return TITANUS_BATTLE_MUSIC_TRACK;
    }
    return SPACE_MUSIC_TRACKS[this.currentMusicTrackIndex] || SPACE_MUSIC_TRACKS[0];
  }

  /**
   * Activa o desactiva la música de batalla impactante de Titanus.
   * Mientras `titanusBattleMusicActive` sea `true`, la música de batalla suena aunque el sonido
   * o la música estén en mute, solo se puede bajar o subir mientras esté Titanus, y NO se puede cambiar de tema.
   */
  public setTitanusBattleMusicActive(active: boolean): void {
    const nextState = Boolean(active);
    if (this.titanusBattleMusicActive === nextState) return;
    this.titanusBattleMusicActive = nextState;
    if (nextState) {
      this.preTitanusMusicMuted = this.musicMuted;
      this.musicMuted = false;
      if (this.musicVolume < 0.15) {
        this.musicVolume = 1.0;
      }
    } else if (this.preTitanusMusicMuted !== null) {
      this.musicMuted = this.preTitanusMusicMuted;
      this.preTitanusMusicMuted = null;
    }
    this.musicStep = 0;
    this.syncMusicGainNode();
    if (this.musicTimerId) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    if (nextState || this.musicStarted) {
      this.musicStarted = true;
      this.ensureMusicLoopRunning();
    }
  }

  public selectMusicTrack(trackIndex: number): SpaceMusicTrackSpec {
    // Bloqueado mientras Titanus esté activo ("no se puede cambiar hasta que Titanus no esté")
    if (this.titanusBattleMusicActive) {
      this.ensureMusicLoopRunning();
      return TITANUS_BATTLE_MUSIC_TRACK;
    }
    const normalized =
      ((Math.floor(trackIndex) % SPACE_MUSIC_TRACKS.length) + SPACE_MUSIC_TRACKS.length) %
      SPACE_MUSIC_TRACKS.length;
    this.currentMusicTrackIndex = normalized;
    this.musicStep = 0;
    this.ensureMusicLoopRunning();
    return this.getCurrentMusicTrack();
  }

  /**
   * Elige al azar 1 de los 5 temas musicales espaciales cuando el comandante accede al juego
   * y comienza su reproducción ambiental continua. Si Titanus está activo, mantiene la música de batalla.
   */
  public startRandomMusic(): SpaceMusicTrackSpec {
    if (this.titanusBattleMusicActive) {
      this.musicStarted = true;
      this.ensureMusicLoopRunning();
      return TITANUS_BATTLE_MUSIC_TRACK;
    }
    const randomIdx = Math.floor(Math.random() * SPACE_MUSIC_TRACKS.length);
    this.currentMusicTrackIndex = randomIdx;
    this.musicStep = 0;
    this.musicStarted = true;
    this.ensureMusicLoopRunning();
    return this.getCurrentMusicTrack();
  }

  private ensureMusicLoopRunning(): void {
    if (typeof window === 'undefined') return;
    this.getOrCreateAudioContext();
    this.syncMusicGainNode();
    const desiredIntervalMs = this.titanusBattleMusicActive ? 260 : 550;
    if (this.musicTimerId && this.musicIntervalMs === desiredIntervalMs) return;
    if (this.musicTimerId) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    this.musicIntervalMs = desiredIntervalMs;

    // Dispara el primer paso inmediatamente y luego continúa al ritmo correspondiente
    this.triggerMusicStep();
    this.musicTimerId = setInterval(() => {
      this.triggerMusicStep();
    }, desiredIntervalMs);
  }

  private triggerTitanusBattleMusicStep(ctx: AudioContext, now: number, step: number): void {
    if (!this.musicMasterGain) return;
    const track = TITANUS_BATTLE_MUSIC_TRACK;
    const chordIdx = Math.floor(step / 16) % track.chordProg.length;
    const chordDegrees = track.chordProg[chordIdx];
    const subStep = step % 16;

    // 1. Percusión de Batalla Pesada (Bombo de Guerra Sub-Grave + Impacto Metálico Industrial)
    const isKickHit =
      subStep === 0 || subStep === 3 || subStep === 6 || subStep === 8 || subStep === 11 || subStep === 14;
    if (isKickHit) {
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = 'triangle';
      const accent = subStep === 0 || subStep === 8 ? 1.22 : 0.92;
      kickOsc.frequency.setValueAtTime(148 * accent, now);
      kickOsc.frequency.exponentialRampToValueAtTime(34, now + 0.21);
      kickGain.gain.setValueAtTime(0.18 * accent, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      kickOsc.connect(kickGain);
      kickGain.connect(this.musicMasterGain);
      kickOsc.start(now);
      kickOsc.stop(now + 0.24);
    }

    // Impacto de caja/yunque blindado en los tiempos 4 y 12
    if (subStep === 4 || subStep === 12 || (subStep === 15 && chordIdx % 2 === 1)) {
      const snareNoise = ctx.createBufferSource();
      snareNoise.buffer = this.getPinkNoiseBuffer(ctx);
      const snareFilter = ctx.createBiquadFilter();
      snareFilter.type = 'bandpass';
      snareFilter.Q.setValueAtTime(1.6, now);
      snareFilter.frequency.setValueAtTime(1450, now);
      snareFilter.frequency.exponentialRampToValueAtTime(380, now + 0.16);
      const snareGain = ctx.createGain();
      snareGain.gain.setValueAtTime(0.115, now);
      snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      snareNoise.connect(snareFilter);
      snareFilter.connect(snareGain);
      snareGain.connect(this.musicMasterGain);
      snareNoise.start(now);
      snareNoise.stop(now + 0.18);
    }

    // 2. Bajo Ostinato Agresivo de Combate (en cada paso para empuje implacable)
    const rootDeg = chordDegrees[0];
    const bassDeg =
      subStep === 7 || subStep === 15
        ? chordDegrees[1]
        : subStep === 14
        ? chordDegrees[2]
        : rootDeg;
    const bassRatio = track.scaleRatios[bassDeg % track.scaleRatios.length];
    const octaveJump = subStep % 2 === 1 ? 2 : 1;
    const bassFreq = track.rootHz * bassRatio * octaveJump;

    const bassOsc = ctx.createOscillator();
    const bassSub = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassSub.type = 'square';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassSub.frequency.setValueAtTime(bassFreq * 0.5, now);

    bassFilter.type = 'lowpass';
    bassFilter.Q.setValueAtTime(3.2, now);
    bassFilter.frequency.setValueAtTime(920, now);
    bassFilter.frequency.exponentialRampToValueAtTime(150, now + 0.22);

    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.095, now + 0.015);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    bassOsc.connect(bassFilter);
    bassSub.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.musicMasterGain);
    bassOsc.start(now);
    bassSub.start(now);
    bassOsc.stop(now + 0.25);
    bassSub.stop(now + 0.25);

    // 3. Metales / Acordes Épicos de Amenaza Alienígena (al inicio de cada compás o medio compás)
    if (subStep === 0 || subStep === 8) {
      chordDegrees.forEach((deg, voiceIdx) => {
        const ratio = track.scaleRatios[deg % track.scaleRatios.length];
        const freq = track.rootHz * ratio * (voiceIdx >= 2 ? 4 : 2);

        const brass1 = ctx.createOscillator();
        const brass2 = ctx.createOscillator();
        brass1.type = 'sawtooth';
        brass2.type = 'sawtooth';
        brass1.frequency.setValueAtTime(freq, now);
        brass2.frequency.setValueAtTime(freq * 1.006, now);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(1.8, now);
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(2450, now + 0.35);
        filter.frequency.exponentialRampToValueAtTime(680, now + 1.95);

        const vGain = ctx.createGain();
        vGain.gain.setValueAtTime(0.001, now);
        vGain.gain.linearRampToValueAtTime(0.11 / chordDegrees.length, now + 0.14);
        vGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

        brass1.connect(filter);
        brass2.connect(filter);
        if (typeof ctx.createStereoPanner === 'function') {
          const pan = ctx.createStereoPanner();
          pan.pan.setValueAtTime((voiceIdx - 1.5) * 0.38, now);
          filter.connect(pan);
          pan.connect(vGain);
        } else {
          filter.connect(vGain);
        }
        vGain.connect(this.musicMasterGain!);
        brass1.start(now);
        brass2.start(now);
        brass1.stop(now + 2.05);
        brass2.stop(now + 2.05);
      });
    }

    // 4. Arpegio Táctico de Alta Tensión
    const arpDeg = track.arpPattern[step % track.arpPattern.length];
    const arpRatio = track.scaleRatios[arpDeg % track.scaleRatios.length];
    const leadFreq = track.rootHz * arpRatio * (subStep % 4 === 0 ? 8 : 4);

    const leadOsc = ctx.createOscillator();
    const leadFilter = ctx.createBiquadFilter();
    const leadGain = ctx.createGain();
    leadOsc.type = 'sawtooth';
    leadOsc.frequency.setValueAtTime(leadFreq, now);

    leadFilter.type = 'bandpass';
    leadFilter.Q.setValueAtTime(2.4, now);
    leadFilter.frequency.setValueAtTime(2200, now);
    leadFilter.frequency.exponentialRampToValueAtTime(640, now + 0.21);

    leadGain.gain.setValueAtTime(0.001, now);
    leadGain.gain.linearRampToValueAtTime(0.048, now + 0.012);
    leadGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

    leadOsc.connect(leadFilter);
    leadFilter.connect(leadGain);
    leadGain.connect(this.musicMasterGain);
    leadOsc.start(now);
    leadOsc.stop(now + 0.23);
  }

  private triggerMusicStep(): void {
    if (!this.titanusBattleMusicActive && (this.musicMuted || this.musicVolume <= 0.001)) return;
    const ctx = this.getOrCreateAudioContext();
    if (!ctx || !this.musicMasterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      return;
    }

    const step = this.musicStep++;
    const now = ctx.currentTime;

    if (this.titanusBattleMusicActive) {
      this.triggerTitanusBattleMusicStep(ctx, now, step);
      return;
    }

    const track = this.getCurrentMusicTrack();
    const chordIdx = Math.floor(step / 8) % track.chordProg.length;
    const chordDegrees = track.chordProg[chordIdx];


    // 1. Acorde de Pad Cósmico Estéreo (cada 8 pasos = 4.4s)
    if (step % 8 === 0) {
      chordDegrees.forEach((deg, voiceIdx) => {
        const ratio = track.scaleRatios[deg % track.scaleRatios.length];
        const octaveMult = voiceIdx >= 2 ? 4 : 2;
        const freq = track.rootHz * ratio * octaveMult;

        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 1.003, now); // Suave desafinación espacial (chorus)

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(0.8, now);
        filter.frequency.setValueAtTime(track.padCutoffHz * 0.55, now);
        filter.frequency.linearRampToValueAtTime(track.padCutoffHz, now + 1.8);
        filter.frequency.exponentialRampToValueAtTime(track.padCutoffHz * 0.45, now + 4.8);

        const vGain = ctx.createGain();
        vGain.gain.setValueAtTime(0.0001, now);
        vGain.gain.linearRampToValueAtTime(0.095 / chordDegrees.length, now + 1.2);
        vGain.gain.exponentialRampToValueAtTime(0.0008, now + 4.9);

        osc.connect(filter);
        osc2.connect(filter);

        if (typeof ctx.createStereoPanner === 'function') {
          const pan = ctx.createStereoPanner();
          pan.pan.setValueAtTime((voiceIdx - 1.5) * 0.32, now);
          filter.connect(pan);
          pan.connect(vGain);
        } else {
          filter.connect(vGain);
        }

        vGain.connect(this.musicMasterGain!);
        osc.start(now);
        osc2.start(now);
        osc.stop(now + 5.0);
        osc2.stop(now + 5.0);
      });
    }

    // 2. Pulso Sub-Grave Espacial (cada 4 pasos = 2.2s)
    if (step % 4 === 0) {
      const rootDeg = chordDegrees[0];
      const bassRatio = track.scaleRatios[rootDeg % track.scaleRatios.length];
      const bassFreq = track.rootHz * bassRatio;

      const bassOsc = ctx.createOscillator();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassFreq, now);

      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(240 * track.pulseSpeed, now);
      bassFilter.frequency.exponentialRampToValueAtTime(85, now + 1.9);

      const bassGain = ctx.createGain();
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.11, now + 0.18);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.musicMasterGain);
      bassOsc.start(now);
      bassOsc.stop(now + 2.15);
    }

    // 3. Arpegio / Melodía Estelar Cristalina según el tema (en pasos seleccionados)
    if (step % 2 === 0 || (track.pulseSpeed > 1.05 && step % 4 === 3)) {
      const arpIdx = Math.floor(step / 2) % track.arpPattern.length;
      const deg = track.arpPattern[arpIdx];
      const ratio = track.scaleRatios[deg % track.scaleRatios.length];
      const noteFreq = track.rootHz * ratio * (arpIdx % 3 === 0 ? 4 : 8);

      const arpOsc = ctx.createOscillator();
      arpOsc.type = track.arpWave;
      arpOsc.frequency.setValueAtTime(noteFreq, now);

      const arpFilter = ctx.createBiquadFilter();
      arpFilter.type = 'lowpass';
      arpFilter.frequency.setValueAtTime(track.padCutoffHz * 1.6, now);
      arpFilter.frequency.exponentialRampToValueAtTime(420, now + 0.95);

      const arpGain = ctx.createGain();
      arpGain.gain.setValueAtTime(0.0001, now);
      arpGain.gain.linearRampToValueAtTime(0.042, now + 0.04);
      arpGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);

      arpOsc.connect(arpFilter);
      if (typeof ctx.createStereoPanner === 'function') {
        const arpPan = ctx.createStereoPanner();
        arpPan.pan.setValueAtTime(Math.sin(step * 0.9) * 0.45, now);
        arpFilter.connect(arpPan);
        arpPan.connect(arpGain);
      } else {
        arpFilter.connect(arpGain);
      }
      arpGain.connect(this.musicMasterGain);
      arpOsc.start(now);
      arpOsc.stop(now + 1.1);
    }
  }

  /**
   * Sonido de propulsores sopleteados ("soplete" de gas/plasma a presión) sin silbidos,
   * diseñado de acuerdo al tamaño, masa y contexto de cada una de las 6 naves:
   * 1. Golpe de ignición presurizada (ráfaga inicial de apertura de válvula/llama)
   * 2. Chorro principal sopleteado con modulación de turbulencia térmica (bandpass ancho Q bajo + lowpass sin resonancia aguda)
   * 3. Cuerpo térmico de baja frecuencia (combustión profunda acorde al calibre de las toberas)
   */
  public playShipThrusterStart(
    shipTypeId: ShipTypeId,
    spatial?: SpatialAudioParams
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (spatial && spatial.gain <= 0.01) return;

    const nowPerf = performance.now();
    if (nowPerf - this.lastThrusterSoundAt < 75) return;
    this.lastThrusterSoundAt = nowPerf;

    const bus = this.createSpatialBus(ctx, spatial);
    if (!bus) return;

    const now = ctx.currentTime;

    // Perfil de propulsor sopleteado según tamaño y contexto de cada nave (cero silbido):
    // - Cruser (40u, acorazado capital): soplete pesado de gran caudal, profundo y denso
    // - Nebula Destroyer (30u, 4 toberas pesadas): cuádruple soplete militar potente y grave
    // - Emerald Frigate (26u, fragata blindada): doble soplete táctico de calibre medio
    // - Recolector (18u, utilitario): soplete industrial constante de maniobra
    // - Solar Fighter (22u, caza ágil): soplete rápido de postcombustión enfocada
    // - Interceptor (19u, asalto ligero): micro-soplete de alta presión de ignición rápida
    const profile =
      shipTypeId === 'cruser'
        ? {
            dur: 0.50,
            torchStartHz: 150,
            torchPeakHz: 285,
            torchTailHz: 180,
            lowpassHz: 760,
            torchQ: 0.62,
            flutterHz: 18,
            subStartHz: 36,
            subPeakHz: 52,
            puffVol: 0.14,
            torchVol: 0.18,
            subVol: 0.11,
          }
        : shipTypeId === 'nebula_destroyer'
        ? {
            dur: 0.42,
            torchStartHz: 195,
            torchPeakHz: 365,
            torchTailHz: 235,
            lowpassHz: 960,
            torchQ: 0.68,
            flutterHz: 22,
            subStartHz: 44,
            subPeakHz: 62,
            puffVol: 0.125,
            torchVol: 0.155,
            subVol: 0.09,
          }
        : shipTypeId === 'emerald_frigate'
        ? {
            dur: 0.35,
            torchStartHz: 250,
            torchPeakHz: 465,
            torchTailHz: 305,
            lowpassHz: 1180,
            torchQ: 0.72,
            flutterHz: 25,
            subStartHz: 52,
            subPeakHz: 72,
            puffVol: 0.11,
            torchVol: 0.135,
            subVol: 0.072,
          }
        : shipTypeId === 'recolector'
        ? {
            dur: 0.33,
            torchStartHz: 230,
            torchPeakHz: 410,
            torchTailHz: 275,
            lowpassHz: 1020,
            torchQ: 0.66,
            flutterHz: 20,
            subStartHz: 48,
            subPeakHz: 65,
            puffVol: 0.095,
            torchVol: 0.12,
            subVol: 0.062,
          }
        : shipTypeId === 'solar_fighter'
        ? {
            dur: 0.27,
            torchStartHz: 310,
            torchPeakHz: 580,
            torchTailHz: 380,
            lowpassHz: 1450,
            torchQ: 0.75,
            flutterHz: 29,
            subStartHz: 58,
            subPeakHz: 80,
            puffVol: 0.105,
            torchVol: 0.125,
            subVol: 0.055,
          }
        : {
            // interceptor (19u): micro-soplete de alta presión y respuesta inmediata
            dur: 0.22,
            torchStartHz: 370,
            torchPeakHz: 690,
            torchTailHz: 440,
            lowpassHz: 1700,
            torchQ: 0.75,
            flutterHz: 33,
            subStartHz: 64,
            subPeakHz: 86,
            puffVol: 0.10,
            torchVol: 0.12,
            subVol: 0.048,
          };

    const {
      dur,
      torchStartHz,
      torchPeakHz,
      torchTailHz,
      lowpassHz,
      torchQ,
      flutterHz,
      subStartHz,
      subPeakHz,
      puffVol,
      torchVol,
      subVol,
    } = profile;

    // 1. Golpe inicial de ignición del soplete ("puff/whoosh" de gas al encender la tobera)
    const puffNoise = ctx.createBufferSource();
    puffNoise.buffer = this.getPinkNoiseBuffer(ctx);

    const puffFilter = ctx.createBiquadFilter();
    puffFilter.type = 'lowpass';
    puffFilter.Q.setValueAtTime(0.5, now); // Q plano sin resonancia ni silbido
    puffFilter.frequency.setValueAtTime(lowpassHz * 1.15, now);
    puffFilter.frequency.exponentialRampToValueAtTime(
      torchStartHz * 1.3,
      now + Math.min(0.11, dur * 0.42)
    );

    const puffHighpass = ctx.createBiquadFilter();
    puffHighpass.type = 'highpass';
    puffHighpass.Q.setValueAtTime(0.5, now);
    puffHighpass.frequency.setValueAtTime(95, now);

    const puffGain = ctx.createGain();
    puffGain.gain.setValueAtTime(0.001, now);
    puffGain.gain.linearRampToValueAtTime(puffVol, now + 0.016);
    puffGain.gain.exponentialRampToValueAtTime(
      0.001,
      now + Math.min(0.12, dur * 0.45)
    );

    puffNoise.connect(puffHighpass);
    puffHighpass.connect(puffFilter);
    puffFilter.connect(puffGain);
    puffGain.connect(bus);
    puffNoise.start(now);
    puffNoise.stop(now + Math.min(0.13, dur * 0.48));

    // 2. Chorro principal sopleteado (ruido rosa filtrado ancho + turbulencia de llama sin silbido)
    const torchNoise = ctx.createBufferSource();
    torchNoise.buffer = this.getPinkNoiseBuffer(ctx);

    const torchBandpass = ctx.createBiquadFilter();
    torchBandpass.type = 'bandpass';
    torchBandpass.Q.setValueAtTime(torchQ, now); // Q bajo (< 0.8) evita cualquier silbido tonal
    torchBandpass.frequency.setValueAtTime(torchStartHz, now);
    torchBandpass.frequency.exponentialRampToValueAtTime(
      torchPeakHz,
      now + dur * 0.38
    );
    torchBandpass.frequency.exponentialRampToValueAtTime(
      torchTailHz,
      now + dur
    );

    const torchLowpass = ctx.createBiquadFilter();
    torchLowpass.type = 'lowpass';
    torchLowpass.Q.setValueAtTime(0.5, now);
    torchLowpass.frequency.setValueAtTime(lowpassHz, now);
    torchLowpass.frequency.exponentialRampToValueAtTime(
      lowpassHz * 0.65,
      now + dur
    );

    const torchGain = ctx.createGain();
    torchGain.gain.setValueAtTime(0.001, now);
    torchGain.gain.linearRampToValueAtTime(torchVol, now + dur * 0.18);
    torchGain.gain.setValueAtTime(torchVol * 0.88, now + dur * 0.52);
    torchGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Modulación de turbulencia de combustión para textura realista de soplete a presión
    const flutterOsc = ctx.createOscillator();
    const flutterGain = ctx.createGain();
    flutterOsc.type = 'sine';
    flutterOsc.frequency.setValueAtTime(flutterHz, now);
    flutterGain.gain.setValueAtTime(torchVol * 0.16, now);
    flutterGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    flutterOsc.connect(flutterGain);
    flutterGain.connect(torchGain.gain);

    torchNoise.connect(torchBandpass);
    torchBandpass.connect(torchLowpass);
    torchLowpass.connect(torchGain);
    torchGain.connect(bus);

    flutterOsc.start(now);
    flutterOsc.stop(now + dur + 0.015);
    torchNoise.start(now);
    torchNoise.stop(now + dur + 0.015);

    // 3. Cuerpo térmico sub-grave del quemador (estrictamente sub-bajo < 90 Hz para dar peso sin tono audible)
    const subBurner = ctx.createOscillator();
    const subFilter = ctx.createBiquadFilter();
    const subGain = ctx.createGain();
    subBurner.type = 'triangle';
    subBurner.frequency.setValueAtTime(subStartHz, now);
    subBurner.frequency.exponentialRampToValueAtTime(
      subPeakHz,
      now + dur * 0.35
    );
    subBurner.frequency.exponentialRampToValueAtTime(
      subStartHz * 0.85,
      now + dur
    );

    subFilter.type = 'lowpass';
    subFilter.Q.setValueAtTime(0.5, now);
    subFilter.frequency.setValueAtTime(105, now);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(subVol, now + dur * 0.16);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.92);

    subBurner.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(bus);
    subBurner.start(now);
    subBurner.stop(now + dur + 0.015);
  }

  /**
   * Sonido tipo SFX espacial (Rapid Fire Laser, Laser Short, Plasma, Plasma Torpedo, Salva Capital)
   * diseñado de acuerdo a la contextura, tamaño y forma de cada nave y de lo que lanza,
   * con atenuación espacial por distancia y zoom.
   */
  public playWeaponShot(
    shotType: string,
    spatial?: SpatialAudioParams,
    shipTypeId?: ShipTypeId
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (spatial && spatial.gain <= 0.01) return;

    const isSuperWeaponShot =
      shotType === 'super_orbital_missile' ||
      shotType === 'super_freezing_wave' ||
      shotType === 'super_nano_repair_deploy' ||
      shotType === 'super_laser_beam' ||
      shotType === 'super_atomic_plasma_charge' ||
      shotType === 'super_atomic_plasma_launch' ||
      shotType === 'super_atomic_plasma_impact' ||
      shotType === 'super_weapon_vanish_flash';

    const nowPerf = performance.now();
    if (!isSuperWeaponShot && nowPerf - this.lastShotSoundAt < 16) return;
    if (!isSuperWeaponShot) {
      this.lastShotSoundAt = nowPerf;
    }

    const bus = this.createSpatialBus(ctx, spatial);
    if (!bus) return;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    if (shotType === 'laser' || shipTypeId === 'interceptor') {
      // Interceptor Vanguardia (Caza ligero delta 17u, cañones gemelos en puntas de ala):
      // SFX tipo "Rapid Fire Laser + Laser Short" (ráfaga rápida de 3 pulsos láser cortos de alta velocidad)
      for (let p = 0; p < 3; p++) {
        const t0 = now + p * 0.031;
        const pitchStep = (1 - p * 0.045) * jitter;

        // 1. Chirp óptico de diodo láser corto (Laser Short attack transient)
        const diode = ctx.createOscillator();
        const diodeGain = ctx.createGain();
        diode.type = 'sine';
        diode.frequency.setValueAtTime(3350 * pitchStep, t0);
        diode.frequency.exponentialRampToValueAtTime(540 * pitchStep, t0 + 0.024);
        diodeGain.gain.setValueAtTime(0.085, t0);
        diodeGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.026);
        diode.connect(diodeGain);
        diodeGain.connect(bus);
        diode.start(t0);
        diode.stop(t0 + 0.028);

        // 2. Cuerpo SFX Rapid Fire Laser con modulación FM y barrido resonante corto
        const laserOsc = ctx.createOscillator();
        const fmOsc = ctx.createOscillator();
        const fmGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        laserOsc.type = 'sawtooth';
        laserOsc.frequency.setValueAtTime(1780 * pitchStep, t0);
        laserOsc.frequency.exponentialRampToValueAtTime(235 * pitchStep, t0 + 0.058);

        fmOsc.type = 'triangle';
        fmOsc.frequency.setValueAtTime(280, t0);
        fmGain.gain.setValueAtTime(220, t0);
        fmGain.gain.exponentialRampToValueAtTime(12, t0 + 0.055);

        filter.type = 'bandpass';
        filter.Q.setValueAtTime(3.6, t0);
        filter.frequency.setValueAtTime(2450 * pitchStep, t0);
        filter.frequency.exponentialRampToValueAtTime(520, t0 + 0.058);

        gain.gain.setValueAtTime(0.095, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.062);

        fmOsc.connect(fmGain);
        fmGain.connect(laserOsc.frequency);
        laserOsc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);

        fmOsc.start(t0);
        laserOsc.start(t0);
        fmOsc.stop(t0 + 0.064);
        laserOsc.stop(t0 + 0.064);
      }
      return;
    }

    if (shotType === 'solar_lance' || shipTypeId === 'solar_fighter') {
      // Caza Solar Áureo (Caza de alas invertidas 20u, lanza central + 2 dardos solares laterales):
      // SFX tipo "Laser Short + High-Energy Solar Plasma" (destello láser corto seguido de descarga de plasma térmico)
      // 1. Disparo principal de lanza láser-plasma + eco rápido de los 2 dardos laterales
      for (let d = 0; d < 2; d++) {
        const t0 = now + d * 0.028;
        const ampScale = d === 0 ? 1.0 : 0.65;
        const freqMult = (d === 0 ? 1.0 : 1.18) * jitter;

        const shortLaser = ctx.createOscillator();
        const slGain = ctx.createGain();
        shortLaser.type = 'triangle';
        shortLaser.frequency.setValueAtTime(2850 * freqMult, t0);
        shortLaser.frequency.exponentialRampToValueAtTime(390 * freqMult, t0 + 0.048);
        slGain.gain.setValueAtTime(0.09 * ampScale, t0);
        slGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.052);
        shortLaser.connect(slGain);
        slGain.connect(bus);
        shortLaser.start(t0);
        shortLaser.stop(t0 + 0.055);
      }

      // 2. Núcleo de Plasma Solar (síntesis dual resonante con barrido de formante de plasma)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(1480 * jitter, now);
      osc1.frequency.exponentialRampToValueAtTime(215, now + 0.125);
      osc2.frequency.setValueAtTime(744 * jitter, now);
      osc2.frequency.exponentialRampToValueAtTime(108, now + 0.125);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(5.2, now);
      filter.frequency.setValueAtTime(3900, now);
      filter.frequency.exponentialRampToValueAtTime(580, now + 0.125);

      gain.gain.setValueAtTime(0.092, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.135);
      osc2.stop(now + 0.135);

      // 3. Chisporroteo de plasma ionizado de alta frecuencia
      const sizzle = ctx.createBufferSource();
      sizzle.buffer = this.getWhiteNoiseBuffer(ctx);
      const sFilter = ctx.createBiquadFilter();
      sFilter.type = 'bandpass';
      sFilter.Q.setValueAtTime(4.0, now);
      sFilter.frequency.setValueAtTime(3400, now);
      sFilter.frequency.exponentialRampToValueAtTime(980, now + 0.11);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.045, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
      sizzle.connect(sFilter);
      sFilter.connect(sGain);
      sGain.connect(bus);
      sizzle.start(now);
      sizzle.stop(now + 0.12);
      return;
    }

    if (shotType === 'emerald_beam' || shipTypeId === 'emerald_frigate') {
      // Fragata Esmeralda (Fragata blindada de doble proa 25u, lanza 2 pulsos esmeralda alternados):
      // SFX tipo "Twin Rapid Plasma Disruptor" (doble descarga de plasma iónico con cuerpo medio-pesado)
      for (let b = 0; b < 2; b++) {
        const t0 = now + b * 0.042;
        const pJitter = jitter * (b === 0 ? 1.0 : 0.94);

        // Golpe magnético de bobina de plasma (acorde al blindaje medio de la fragata)
        const coil = ctx.createOscillator();
        const coilGain = ctx.createGain();
        coil.type = 'triangle';
        coil.frequency.setValueAtTime(310 * pJitter, t0);
        coil.frequency.exponentialRampToValueAtTime(64, t0 + 0.095);
        coilGain.gain.setValueAtTime(0.09, t0);
        coilGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.10);
        coil.connect(coilGain);
        coilGain.connect(bus);
        coil.start(t0);
        coil.stop(t0 + 0.105);

        // Descarga SFX de Plasma Esmeralda con modulación FM rápida
        const carrier = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const cFilter = ctx.createBiquadFilter();
        const cGain = ctx.createGain();

        carrier.type = 'sawtooth';
        mod.type = 'sine';
        mod.frequency.setValueAtTime(135, t0);
        modGain.gain.setValueAtTime(210, t0);
        modGain.gain.exponentialRampToValueAtTime(25, t0 + 0.105);

        carrier.frequency.setValueAtTime(1160 * pJitter, t0);
        carrier.frequency.exponentialRampToValueAtTime(160 * pJitter, t0 + 0.105);

        cFilter.type = 'lowpass';
        cFilter.Q.setValueAtTime(4.5, t0);
        cFilter.frequency.setValueAtTime(2950, t0);
        cFilter.frequency.exponentialRampToValueAtTime(420, t0 + 0.105);

        cGain.gain.setValueAtTime(0.082, t0);
        cGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);

        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(cFilter);
        cFilter.connect(cGain);
        cGain.connect(bus);
        mod.start(t0);
        carrier.start(t0);
        mod.stop(t0 + 0.115);
        carrier.stop(t0 + 0.115);
      }
      return;
    }

    if (shotType === 'torpedo' || shipTypeId === 'nebula_destroyer') {
      // Destructor Nébula (Destructor pesado de horquilla doble 29u, lanza torpedo esférico de plasma fotónico):
      // SFX tipo "Heavy Plasma Torpedo & Quantum Pulse" (carga de riel + pulso de plasma pesado + cola fotónica)
      // 1. Chirp ascendente rápido de condensador en la horquilla frontal
      const railCharge = ctx.createOscillator();
      const rcGain = ctx.createGain();
      railCharge.type = 'sine';
      railCharge.frequency.setValueAtTime(520 * jitter, now);
      railCharge.frequency.exponentialRampToValueAtTime(1750 * jitter, now + 0.026);
      rcGain.gain.setValueAtTime(0.065, now);
      rcGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      railCharge.connect(rcGain);
      rcGain.connect(bus);
      railCharge.start(now);
      railCharge.stop(now + 0.032);

      // 2. Eyección sub-grave + Pulso SFX de Plasma Pesado (0.018s después)
      const tLaunch = now + 0.016;
      const tubeThump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      tubeThump.type = 'triangle';
      tubeThump.frequency.setValueAtTime(225 * jitter, tLaunch);
      tubeThump.frequency.exponentialRampToValueAtTime(38, tLaunch + 0.175);
      thumpGain.gain.setValueAtTime(0.125, tLaunch);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, tLaunch + 0.18);
      tubeThump.connect(thumpGain);
      thumpGain.connect(bus);
      tubeThump.start(tLaunch);
      tubeThump.stop(tLaunch + 0.185);

      const plasmaOrb = ctx.createOscillator();
      const orbMod = ctx.createOscillator();
      const orbModGain = ctx.createGain();
      const orbFilter = ctx.createBiquadFilter();
      const orbGain = ctx.createGain();

      plasmaOrb.type = 'sawtooth';
      orbMod.type = 'sine';
      orbMod.frequency.setValueAtTime(68, tLaunch);
      orbModGain.gain.setValueAtTime(185, tLaunch);
      orbModGain.gain.exponentialRampToValueAtTime(18, tLaunch + 0.19);

      plasmaOrb.frequency.setValueAtTime(980 * jitter, tLaunch);
      plasmaOrb.frequency.exponentialRampToValueAtTime(115, tLaunch + 0.19);

      orbFilter.type = 'bandpass';
      orbFilter.Q.setValueAtTime(3.8, tLaunch);
      orbFilter.frequency.setValueAtTime(2100, tLaunch);
      orbFilter.frequency.exponentialRampToValueAtTime(310, tLaunch + 0.19);

      orbGain.gain.setValueAtTime(0.095, tLaunch);
      orbGain.gain.exponentialRampToValueAtTime(0.001, tLaunch + 0.195);

      orbMod.connect(orbModGain);
      orbModGain.connect(plasmaOrb.frequency);
      plasmaOrb.connect(orbFilter);
      orbFilter.connect(orbGain);
      orbGain.connect(bus);
      orbMod.start(tLaunch);
      plasmaOrb.start(tLaunch);
      orbMod.stop(tLaunch + 0.2);
      plasmaOrb.stop(tLaunch + 0.2);
      return;
    }

    if (shotType === 'cruiser_salvo' || shipTypeId === 'cruser') {
      // Cruser Imperial (Acorazado insignia pesado 38u, 3 torretas pesadas disparando salva triple de antimateria y láser):
      // SFX tipo "Capital Rapid-Fire Heavy Plasma & Laser Salvo" (3 descargas pesadas en ráfaga con láser de alto calibre y sub-bajo)
      for (let s = 0; s < 3; s++) {
        const t0 = now + s * 0.038;
        const salvoPitch = (1 - s * 0.055) * jitter;

        // 1. Latigazo láser pesado de cañón capital (High-Caliber Laser Cannon Transient)
        const laserWhip = ctx.createOscillator();
        const whipFilter = ctx.createBiquadFilter();
        const whipGain = ctx.createGain();
        laserWhip.type = 'sawtooth';
        laserWhip.frequency.setValueAtTime(2150 * salvoPitch, t0);
        laserWhip.frequency.exponentialRampToValueAtTime(185 * salvoPitch, t0 + 0.095);

        whipFilter.type = 'lowpass';
        whipFilter.Q.setValueAtTime(4.4, t0);
        whipFilter.frequency.setValueAtTime(3400 * salvoPitch, t0);
        whipFilter.frequency.exponentialRampToValueAtTime(420, t0 + 0.095);

        whipGain.gain.setValueAtTime(0.09, t0);
        whipGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.10);
        laserWhip.connect(whipFilter);
        whipFilter.connect(whipGain);
        whipGain.connect(bus);
        laserWhip.start(t0);
        laserWhip.stop(t0 + 0.105);

        // 2. Impacto de recámara sub-grave de antimateria (acorde a la gran masa del Cruser)
        const cannonSub = ctx.createOscillator();
        const subGain = ctx.createGain();
        cannonSub.type = 'triangle';
        cannonSub.frequency.setValueAtTime(255 * salvoPitch, t0);
        cannonSub.frequency.exponentialRampToValueAtTime(34, t0 + 0.165);
        subGain.gain.setValueAtTime(0.115, t0);
        subGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.17);
        cannonSub.connect(subGain);
        subGain.connect(bus);
        cannonSub.start(t0);
        cannonSub.stop(t0 + 0.175);

        // 3. Rugido de plasma comprimido en boca de cañón
        const blastNoise = ctx.createBufferSource();
        blastNoise.buffer = this.getPinkNoiseBuffer(ctx);
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = 'bandpass';
        bFilter.Q.setValueAtTime(1.8, t0);
        bFilter.frequency.setValueAtTime(1350 * salvoPitch, t0);
        bFilter.frequency.exponentialRampToValueAtTime(220, t0 + 0.14);
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.08, t0);
        bGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.145);
        blastNoise.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(bus);
        blastNoise.start(t0);
        blastNoise.stop(t0 + 0.15);
      }
      return;
    }

    if (shotType === 'base_missile') {
      // Lanzamisiles de Largo Alcance de Base: Ignición de silo + empuje de cohete sólido
      const siloThump = ctx.createOscillator();
      const siloGain = ctx.createGain();
      siloThump.type = 'sine';
      siloThump.frequency.setValueAtTime(165 * jitter, now);
      siloThump.frequency.exponentialRampToValueAtTime(48, now + 0.11);
      siloGain.gain.setValueAtTime(0.09, now);
      siloGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
      siloThump.connect(siloGain);
      siloGain.connect(bus);
      siloThump.start(now);
      siloThump.stop(now + 0.12);

      const rocketNoise = ctx.createBufferSource();
      rocketNoise.buffer = this.getPinkNoiseBuffer(ctx);
      const rFilter = ctx.createBiquadFilter();
      rFilter.type = 'bandpass';
      rFilter.Q.setValueAtTime(1.9, now);
      rFilter.frequency.setValueAtTime(1550, now + 0.01);
      rFilter.frequency.exponentialRampToValueAtTime(520, now + 0.22);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.001, now);
      rGain.gain.linearRampToValueAtTime(0.095, now + 0.035);
      rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.225);
      rocketNoise.connect(rFilter);
      rFilter.connect(rGain);
      rGain.connect(bus);
      rocketNoise.start(now);
      rocketNoise.stop(now + 0.23);
      return;
    }

    if (shotType === 'kinetic_shot') {
      // Defensa Cinética Básica: Ráfaga doble de cañón automático balístico (golpe mecánico + estampido corto)
      for (let k = 0; k < 2; k++) {
        const t0 = now + k * 0.036;
        const punch = ctx.createOscillator();
        const pGain = ctx.createGain();
        punch.type = 'triangle';
        punch.frequency.setValueAtTime(390 * jitter, t0);
        punch.frequency.exponentialRampToValueAtTime(72, t0 + 0.055);
        pGain.gain.setValueAtTime(0.09, t0);
        pGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.058);
        punch.connect(pGain);
        pGain.connect(bus);
        punch.start(t0);
        punch.stop(t0 + 0.06);

        const snapNoise = ctx.createBufferSource();
        snapNoise.buffer = this.getWhiteNoiseBuffer(ctx);
        const sFilter = ctx.createBiquadFilter();
        sFilter.type = 'bandpass';
        sFilter.Q.setValueAtTime(2.0, t0);
        sFilter.frequency.setValueAtTime(2100, t0);
        sFilter.frequency.exponentialRampToValueAtTime(550, t0 + 0.048);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.065, t0);
        sGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
        snapNoise.connect(sFilter);
        sFilter.connect(sGain);
        sGain.connect(bus);
        snapNoise.start(t0);
        snapNoise.stop(t0 + 0.055);
      }
      return;
    }

    if (shotType === 'plasma_bolt') {
      // Torreta de Plasma Orbital: Descarga de plasma pesado con cavitación grave
      const core = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      core.type = 'sawtooth';
      sub.type = 'triangle';
      core.frequency.setValueAtTime(480 * jitter, now);
      core.frequency.exponentialRampToValueAtTime(78, now + 0.19);
      sub.frequency.setValueAtTime(240 * jitter, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.19);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.2, now);
      filter.frequency.setValueAtTime(1950, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.19);

      gain.gain.setValueAtTime(0.10, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.195);
      core.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      core.start(now);
      sub.start(now);
      core.stop(now + 0.2);
      sub.stop(now + 0.2);
      return;
    }

    if (shotType === 'ion_bolt') {
      // Batería Iónica Adherida: Pulso eléctrico iónico de alto voltaje con chispa de arco
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      mod.type = 'sine';
      mod.frequency.setValueAtTime(78, now);
      modGain.gain.setValueAtTime(145, now);
      osc.frequency.setValueAtTime(860 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(185, now + 0.165);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.2, now);
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.165);

      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      mod.connect(modGain);
      modGain.connect(osc.frequency);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      mod.start(now);
      osc.start(now);
      mod.stop(now + 0.175);
      osc.stop(now + 0.175);
      return;
    }

    if (shotType === 'pirate_plasma_ball') {
      // Nave Pirata (Tamaño 45): Dos cañones lanza plasma en forma de bolas azules con plasma (Poder 55)
      for (let b = 0; b < 2; b++) {
        const t0 = now + b * 0.036;
        const pPitch = jitter * (b === 0 ? 1.0 : 0.94);

        const orbOsc = ctx.createOscillator();
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        orbOsc.type = 'sawtooth';
        modOsc.type = 'sine';
        modOsc.frequency.setValueAtTime(92, t0);
        modGain.gain.setValueAtTime(195, t0);
        modGain.gain.exponentialRampToValueAtTime(22, t0 + 0.16);

        orbOsc.frequency.setValueAtTime(920 * pPitch, t0);
        orbOsc.frequency.exponentialRampToValueAtTime(125 * pPitch, t0 + 0.16);

        filter.type = 'bandpass';
        filter.Q.setValueAtTime(3.6, t0);
        filter.frequency.setValueAtTime(2200, t0);
        filter.frequency.exponentialRampToValueAtTime(340, t0 + 0.16);

        gain.gain.setValueAtTime(0.105, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.165);

        modOsc.connect(modGain);
        modGain.connect(orbOsc.frequency);
        orbOsc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        modOsc.start(t0);
        orbOsc.start(t0);
        modOsc.stop(t0 + 0.17);
        orbOsc.stop(t0 + 0.17);
      }
      return;
    }

    if (shotType === 'pirate_short_laser') {
      // Nave Pirata: Pequeños disparadores láser cortos multidireccionales (Poder 18)
      for (let p = 0; p < 2; p++) {
        const t0 = now + p * 0.026;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2650 * jitter * (1 - p * 0.05), t0);
        osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.044);
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(2.8, t0);
        filter.frequency.setValueAtTime(2100, t0);
        filter.frequency.exponentialRampToValueAtTime(580, t0 + 0.044);
        gain.gain.setValueAtTime(0.082, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.048);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + 0.05);
      }
      return;
    }

    if (shotType === 'titanus_green_plasma') {
      // Super Nave Titanus: 4 cañones acorazados pesados de plasma verdoso (Poder 200)
      // Sonido potente de artillería pesada de acorazado espacial:
      // 1) Golpe electromagnético de recámara sub-bajo + 2) Descarga de cañón de plasma dual desafinada + 3) Rugido presurizado de tobera
      for (let b = 0; b < 2; b++) {
        const t0 = now + b * 0.048;
        const pPitch = jitter * (b === 0 ? 1.0 : 0.91);

        // 1. Golpe de retroceso sub-bajo de acorazado (Heavy Ship Cannon Breach Thump)
        const breachSub = ctx.createOscillator();
        const breachGain = ctx.createGain();
        breachSub.type = 'sine';
        breachSub.frequency.setValueAtTime(240 * pPitch, t0);
        breachSub.frequency.exponentialRampToValueAtTime(26, t0 + 0.28);
        breachGain.gain.setValueAtTime(0.22, t0);
        breachGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.29);
        breachSub.connect(breachGain);
        breachGain.connect(bus);
        breachSub.start(t0);
        breachSub.stop(t0 + 0.3);

        // 2. Transiente magnético de riel de nave capital (Ship Rail Snap)
        const railSnap = ctx.createOscillator();
        const snapGain = ctx.createGain();
        railSnap.type = 'triangle';
        railSnap.frequency.setValueAtTime(1850 * pPitch, t0);
        railSnap.frequency.exponentialRampToValueAtTime(140, t0 + 0.075);
        snapGain.gain.setValueAtTime(0.15, t0);
        snapGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
        railSnap.connect(snapGain);
        snapGain.connect(bus);
        railSnap.start(t0);
        railSnap.stop(t0 + 0.085);

        // 3. Núcleo de Plasma Verdoso Pesado (síntesis FM dual con barrido resonante profundo)
        const orbOsc1 = ctx.createOscillator();
        const orbOsc2 = ctx.createOscillator();
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        orbOsc1.type = 'sawtooth';
        orbOsc2.type = 'square';
        modOsc.type = 'sine';
        modOsc.frequency.setValueAtTime(78, t0);
        modGain.gain.setValueAtTime(310, t0);
        modGain.gain.exponentialRampToValueAtTime(22, t0 + 0.25);

        orbOsc1.frequency.setValueAtTime(890 * pPitch, t0);
        orbOsc1.frequency.exponentialRampToValueAtTime(74 * pPitch, t0 + 0.25);
        orbOsc2.frequency.setValueAtTime(445 * pPitch, t0);
        orbOsc2.frequency.exponentialRampToValueAtTime(37 * pPitch, t0 + 0.25);

        filter.type = 'lowpass';
        filter.Q.setValueAtTime(4.5, t0);
        filter.frequency.setValueAtTime(2800, t0);
        filter.frequency.exponentialRampToValueAtTime(240, t0 + 0.25);

        gain.gain.setValueAtTime(0.165, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);

        modOsc.connect(modGain);
        modGain.connect(orbOsc1.frequency);
        orbOsc1.connect(filter);
        orbOsc2.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        modOsc.start(t0);
        orbOsc1.start(t0);
        orbOsc2.start(t0);
        modOsc.stop(t0 + 0.27);
        orbOsc1.stop(t0 + 0.27);
        orbOsc2.stop(t0 + 0.27);

        // 4. Rugido de plasma presurizado en boca de cañón
        const blastNoise = ctx.createBufferSource();
        blastNoise.buffer = this.getPinkNoiseBuffer(ctx);
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = 'bandpass';
        bFilter.Q.setValueAtTime(1.5, t0);
        bFilter.frequency.setValueAtTime(1250 * pPitch, t0);
        bFilter.frequency.exponentialRampToValueAtTime(190, t0 + 0.22);
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.12, t0);
        bGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.23);
        blastNoise.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(bus);
        blastNoise.start(t0);
        blastNoise.stop(t0 + 0.24);
      }
      return;
    }

    if (shotType === 'titanus_solar_plasma') {
      // Super Nave Titanus: 6 lanzadores de plasma solar de crucero pesado (Poder 50)
      // Sonido potente de lanzador termo-magnético de nave: golpe de bobina + látigo de plasma solar + cola iónica
      for (let d = 0; d < 2; d++) {
        const t0 = now + d * 0.034;
        const pMult = jitter * (1 - d * 0.055);

        // Golpe grave de bobina de eyección
        const coilSub = ctx.createOscillator();
        const coilGain = ctx.createGain();
        coilSub.type = 'triangle';
        coilSub.frequency.setValueAtTime(290 * pMult, t0);
        coilSub.frequency.exponentialRampToValueAtTime(42, t0 + 0.165);
        coilGain.gain.setValueAtTime(0.155, t0);
        coilGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.175);
        coilSub.connect(coilGain);
        coilGain.connect(bus);
        coilSub.start(t0);
        coilSub.stop(t0 + 0.18);

        // Descarga dual de plasma solar
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(1620 * pMult, t0);
        osc1.frequency.exponentialRampToValueAtTime(145, t0 + 0.16);
        osc2.frequency.setValueAtTime(810 * pMult, t0);
        osc2.frequency.exponentialRampToValueAtTime(72, t0 + 0.16);

        filter.type = 'lowpass';
        filter.Q.setValueAtTime(4.8, t0);
        filter.frequency.setValueAtTime(3800, t0);
        filter.frequency.exponentialRampToValueAtTime(360, t0 + 0.16);

        gain.gain.setValueAtTime(0.135, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.17);
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(t0 + 0.175);
        osc2.stop(t0 + 0.175);
      }
      return;
    }

    if (shotType === 'titanus_mini_laser') {
      // Super Nave Titanus: 10 baterías láser de intercepción de nave capital (Poder 12)
      // Ráfaga triple potente de cañón láser de nave con cuerpo magnético y punch de recámara
      for (let p = 0; p < 3; p++) {
        const t0 = now + p * 0.025;
        const pStep = jitter * (1 - p * 0.045);

        // Punch mecánico-magnético de torreta láser de nave
        const punch = ctx.createOscillator();
        const pGain = ctx.createGain();
        punch.type = 'triangle';
        punch.frequency.setValueAtTime(420 * pStep, t0);
        punch.frequency.exponentialRampToValueAtTime(68, t0 + 0.065);
        pGain.gain.setValueAtTime(0.12, t0);
        pGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
        punch.connect(pGain);
        pGain.connect(bus);
        punch.start(t0);
        punch.stop(t0 + 0.075);

        // Pulso láser de alta energía con modulación FM
        const laserOsc = ctx.createOscillator();
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        laserOsc.type = 'sawtooth';
        modOsc.type = 'sine';
        modOsc.frequency.setValueAtTime(240, t0);
        modGain.gain.setValueAtTime(260, t0);
        modGain.gain.exponentialRampToValueAtTime(15, t0 + 0.06);

        laserOsc.frequency.setValueAtTime(2450 * pStep, t0);
        laserOsc.frequency.exponentialRampToValueAtTime(260 * pStep, t0 + 0.065);

        filter.type = 'bandpass';
        filter.Q.setValueAtTime(3.2, t0);
        filter.frequency.setValueAtTime(2600, t0);
        filter.frequency.exponentialRampToValueAtTime(480, t0 + 0.065);

        gain.gain.setValueAtTime(0.115, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);

        modOsc.connect(modGain);
        modGain.connect(laserOsc.frequency);
        laserOsc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        modOsc.start(t0);
        laserOsc.start(t0);
        modOsc.stop(t0 + 0.075);
        laserOsc.stop(t0 + 0.075);
      }
      return;
    }

    if (shotType === 'titanus_super_ray_flash') {
      // Super Nave Titanus: Cañón Grande Dorsal (Disparo de Plasma Moderno de Cañón Grande, Poder 350 -> 75)
      // Diseño sonoro sci-fi moderno y limpio para cañón pesado de plasma:
      // 1) Ignición magnética de alta tecnología (chirp cristalino de condensador)
      // 2) Compresión sub-armónica profunda y limpia (punch grave de plasma sin distorsión áspera)
      // 3) Pulso resonante FM de plasma pesado (doble oscilador desafinado con barrido de filtro de alto Q)
      // 4) Cola iónica de plasma magnetizado
      const capSnap = ctx.createOscillator();
      const capOvertone = ctx.createOscillator();
      const capGain = ctx.createGain();
      capSnap.type = 'sine';
      capOvertone.type = 'triangle';
      capSnap.frequency.setValueAtTime(2750 * jitter, now);
      capSnap.frequency.exponentialRampToValueAtTime(340 * jitter, now + 0.052);
      capOvertone.frequency.setValueAtTime(1375 * jitter, now);
      capOvertone.frequency.exponentialRampToValueAtTime(170 * jitter, now + 0.052);
      capGain.gain.setValueAtTime(0.16, now);
      capGain.gain.exponentialRampToValueAtTime(0.001, now + 0.056);
      capSnap.connect(capGain);
      capOvertone.connect(capGain);
      capGain.connect(bus);
      capSnap.start(now);
      capOvertone.start(now);
      capSnap.stop(now + 0.06);
      capOvertone.stop(now + 0.06);

      // Sub-bajo limpio de compresión de plasma de gran calibre
      const subSine = ctx.createOscillator();
      const subTri = ctx.createOscillator();
      const subGain = ctx.createGain();
      subSine.type = 'sine';
      subTri.type = 'triangle';
      subSine.frequency.setValueAtTime(215 * jitter, now + 0.008);
      subSine.frequency.exponentialRampToValueAtTime(32, now + 0.41);
      subTri.frequency.setValueAtTime(108 * jitter, now + 0.008);
      subTri.frequency.exponentialRampToValueAtTime(24, now + 0.41);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.24, now + 0.014);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.43);
      subSine.connect(subGain);
      subTri.connect(subGain);
      subGain.connect(bus);
      subSine.start(now);
      subTri.start(now);
      subSine.stop(now + 0.44);
      subTri.stop(now + 0.44);

      // Núcleo moderno de plasma pesado (síntesis FM con barrido resonante limpio de alto Q)
      const tCore = now + 0.01;
      const plasmaOsc1 = ctx.createOscillator();
      const plasmaOsc2 = ctx.createOscillator();
      const fmMod = ctx.createOscillator();
      const fmModGain = ctx.createGain();
      const plasmaFilter = ctx.createBiquadFilter();
      const plasmaGain = ctx.createGain();

      plasmaOsc1.type = 'sawtooth';
      plasmaOsc2.type = 'triangle';
      fmMod.type = 'sine';
      fmMod.frequency.setValueAtTime(112, tCore);
      fmModGain.gain.setValueAtTime(235, tCore);
      fmModGain.gain.exponentialRampToValueAtTime(14, tCore + 0.42);

      plasmaOsc1.frequency.setValueAtTime(940 * jitter, tCore);
      plasmaOsc1.frequency.exponentialRampToValueAtTime(118 * jitter, tCore + 0.42);
      plasmaOsc2.frequency.setValueAtTime(1410 * jitter, tCore);
      plasmaOsc2.frequency.exponentialRampToValueAtTime(176 * jitter, tCore + 0.42);

      plasmaFilter.type = 'lowpass';
      plasmaFilter.Q.setValueAtTime(5.4, tCore);
      plasmaFilter.frequency.setValueAtTime(3850, tCore);
      plasmaFilter.frequency.exponentialRampToValueAtTime(310, tCore + 0.42);

      plasmaGain.gain.setValueAtTime(0.001, now);
      plasmaGain.gain.linearRampToValueAtTime(0.19, tCore + 0.012);
      plasmaGain.gain.exponentialRampToValueAtTime(0.001, tCore + 0.44);

      fmMod.connect(fmModGain);
      fmModGain.connect(plasmaOsc1.frequency);
      fmModGain.connect(plasmaOsc2.frequency);
      plasmaOsc1.connect(plasmaFilter);
      plasmaOsc2.connect(plasmaFilter);
      plasmaFilter.connect(plasmaGain);
      plasmaGain.connect(bus);
      fmMod.start(tCore);
      plasmaOsc1.start(tCore);
      plasmaOsc2.start(tCore);
      fmMod.stop(tCore + 0.45);
      plasmaOsc1.stop(tCore + 0.45);
      plasmaOsc2.stop(tCore + 0.45);

      // Cola de plasma ionizado moderno (bandpass de alta definición)
      const ionNoise = ctx.createBufferSource();
      ionNoise.buffer = this.getPinkNoiseBuffer(ctx);
      const ionFilter = ctx.createBiquadFilter();
      ionFilter.type = 'bandpass';
      ionFilter.Q.setValueAtTime(3.2, tCore);
      ionFilter.frequency.setValueAtTime(2350 * jitter, tCore);
      ionFilter.frequency.exponentialRampToValueAtTime(480, tCore + 0.38);
      const ionGain = ctx.createGain();
      ionGain.gain.setValueAtTime(0.001, now);
      ionGain.gain.linearRampToValueAtTime(0.11, tCore + 0.018);
      ionGain.gain.exponentialRampToValueAtTime(0.001, tCore + 0.40);
      ionNoise.connect(ionFilter);
      ionFilter.connect(ionGain);
      ionGain.connect(bus);
      ionNoise.start(tCore);
      ionNoise.stop(tCore + 0.41);
      return;
    }

    if (shotType === 'titanus_vanish_ray') {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(175 * jitter, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.65);
      subGain.gain.setValueAtTime(0.22, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      sub.connect(subGain);
      subGain.connect(bus);
      sub.start(now);
      sub.stop(now + 0.7);
      return;
    }

    if (shotType === 'super_orbital_missile') {
      // Super Arma 1 — Lanzamisiles Orbital (24 misiles inteligentes en 3s):
      // 1) Eyección neumática pesada de silo vertical + 2) Chirp de telemetría de fijación inteligente + 3) Propulsor sólido supersónico
      const siloSub = ctx.createOscillator();
      const siloGain = ctx.createGain();
      siloSub.type = 'triangle';
      siloSub.frequency.setValueAtTime(220 * jitter, now);
      siloSub.frequency.exponentialRampToValueAtTime(46, now + 0.125);
      siloGain.gain.setValueAtTime(0.145, now);
      siloGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      siloSub.connect(siloGain);
      siloGain.connect(bus);
      siloSub.start(now);
      siloSub.stop(now + 0.135);

      // Chirp cristalino de guía inteligente del misil orbital
      const lockChirp = ctx.createOscillator();
      const lockGain = ctx.createGain();
      lockChirp.type = 'sine';
      lockChirp.frequency.setValueAtTime(1880 * jitter, now);
      lockChirp.frequency.exponentialRampToValueAtTime(3150 * jitter, now + 0.032);
      lockGain.gain.setValueAtTime(0.075, now);
      lockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      lockChirp.connect(lockGain);
      lockGain.connect(bus);
      lockChirp.start(now);
      lockChirp.stop(now + 0.04);

      // Chorro de cohete sólido de alto empuje
      const rocketNoise = ctx.createBufferSource();
      rocketNoise.buffer = this.getPinkNoiseBuffer(ctx);
      const rBand = ctx.createBiquadFilter();
      rBand.type = 'bandpass';
      rBand.Q.setValueAtTime(1.65, now);
      rBand.frequency.setValueAtTime(1850 * jitter, now + 0.008);
      rBand.frequency.exponentialRampToValueAtTime(560, now + 0.21);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.001, now);
      rGain.gain.linearRampToValueAtTime(0.135, now + 0.022);
      rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.215);
      rocketNoise.connect(rBand);
      rBand.connect(rGain);
      rGain.connect(bus);
      rocketNoise.start(now);
      rocketNoise.stop(now + 0.22);
      return;
    }

    if (shotType === 'super_freezing_wave') {
      // Super Arma 2 — Torre de Congelación (ondas criogénicas cada 10s que congelan hasta 10 naves):
      // Coalesce simultaneous multi-target wave events in the same tick into one rich cryogenic wave sound
      if (nowPerf - this.lastSuperFreezeSoundAt < 120) return;
      this.lastSuperFreezeSoundAt = nowPerf;

      // 1) Pulso de expansión criogénica sub-cero (barrido FM frío + sub-grave profundo)
      const cryoCarrier = ctx.createOscillator();
      const cryoMod = ctx.createOscillator();
      const cryoModGain = ctx.createGain();
      const cryoFilter = ctx.createBiquadFilter();
      const cryoGain = ctx.createGain();

      cryoCarrier.type = 'triangle';
      cryoMod.type = 'sine';
      cryoMod.frequency.setValueAtTime(164 * jitter, now);
      cryoModGain.gain.setValueAtTime(240, now);
      cryoModGain.gain.exponentialRampToValueAtTime(18, now + 0.48);

      cryoCarrier.frequency.setValueAtTime(780 * jitter, now);
      cryoCarrier.frequency.exponentialRampToValueAtTime(115, now + 0.48);

      cryoFilter.type = 'bandpass';
      cryoFilter.Q.setValueAtTime(3.4, now);
      cryoFilter.frequency.setValueAtTime(2400, now);
      cryoFilter.frequency.exponentialRampToValueAtTime(420, now + 0.48);

      cryoGain.gain.setValueAtTime(0.001, now);
      cryoGain.gain.linearRampToValueAtTime(0.165, now + 0.025);
      cryoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.50);

      cryoMod.connect(cryoModGain);
      cryoModGain.connect(cryoCarrier.frequency);
      cryoCarrier.connect(cryoFilter);
      cryoFilter.connect(cryoGain);
      cryoGain.connect(bus);
      cryoMod.start(now);
      cryoCarrier.start(now);
      cryoMod.stop(now + 0.51);
      cryoCarrier.stop(now + 0.51);

      // 2) Resonancia cristalina de escarcha y congelación (4 destellos armónicos de cristal de hielo)
      const iceFreqs = [2480, 3120, 3720, 4460];
      for (let i = 0; i < iceFreqs.length; i++) {
        const tIce = now + i * 0.038;
        const iceOsc = ctx.createOscillator();
        const iceGain = ctx.createGain();
        iceOsc.type = 'sine';
        iceOsc.frequency.setValueAtTime(iceFreqs[i] * jitter, tIce);
        iceOsc.frequency.exponentialRampToValueAtTime(iceFreqs[i] * 0.72, tIce + 0.19);
        iceGain.gain.setValueAtTime(0.068, tIce);
        iceGain.gain.exponentialRampToValueAtTime(0.0008, tIce + 0.20);
        iceOsc.connect(iceGain);
        iceGain.connect(bus);
        iceOsc.start(tIce);
        iceOsc.stop(tIce + 0.21);
      }

      // 3) Ráfaga de vapor de nitrógeno líquido a presión
      const frostNoise = ctx.createBufferSource();
      frostNoise.buffer = this.getWhiteNoiseBuffer(ctx);
      const fFilter = ctx.createBiquadFilter();
      fFilter.type = 'bandpass';
      fFilter.Q.setValueAtTime(2.6, now);
      fFilter.frequency.setValueAtTime(3400, now);
      fFilter.frequency.exponentialRampToValueAtTime(860, now + 0.42);
      const fGain = ctx.createGain();
      fGain.gain.setValueAtTime(0.001, now);
      fGain.gain.linearRampToValueAtTime(0.11, now + 0.03);
      fGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      frostNoise.connect(fFilter);
      fFilter.connect(fGain);
      fGain.connect(bus);
      frostNoise.start(now);
      frostNoise.stop(now + 0.45);
      return;
    }

    if (shotType === 'super_nano_repair_deploy') {
      // Super Arma 3 — Torre de Nanorreparación (libera enjambre de 7 nanobots lumínicos reparadores):
      if (nowPerf - this.lastSuperNanoSoundAt < 150) return;
      this.lastSuperNanoSoundAt = nowPerf;

      // 1) Cascada armónica de los 7 nanobots lumínicos emergiendo de la torre
      const nanoNotes = [528, 660, 792, 990, 1188, 1320, 1584];
      for (let n = 0; n < nanoNotes.length; n++) {
        const tNano = now + n * 0.036;
        const nOsc = ctx.createOscillator();
        const nSub = ctx.createOscillator();
        const nGain = ctx.createGain();
        nOsc.type = 'sine';
        nSub.type = 'triangle';
        nOsc.frequency.setValueAtTime(nanoNotes[n] * jitter, tNano);
        nOsc.frequency.exponentialRampToValueAtTime(nanoNotes[n] * 1.12, tNano + 0.16);
        nSub.frequency.setValueAtTime(nanoNotes[n] * 0.5 * jitter, tNano);
        nGain.gain.setValueAtTime(0.001, tNano);
        nGain.gain.linearRampToValueAtTime(0.072, tNano + 0.015);
        nGain.gain.exponentialRampToValueAtTime(0.0008, tNano + 0.18);
        nOsc.connect(nGain);
        nSub.connect(nGain);
        nGain.connect(bus);
        nOsc.start(tNano);
        nSub.start(tNano);
        nOsc.stop(tNano + 0.19);
        nSub.stop(tNano + 0.19);
      }

      // 2) Pulso magnético de bio-restauración estructural de la base
      const healPad1 = ctx.createOscillator();
      const healPad2 = ctx.createOscillator();
      const healFilter = ctx.createBiquadFilter();
      const healGain = ctx.createGain();
      healPad1.type = 'triangle';
      healPad2.type = 'sine';
      healPad1.frequency.setValueAtTime(264 * jitter, now);
      healPad1.frequency.exponentialRampToValueAtTime(396 * jitter, now + 0.45);
      healPad2.frequency.setValueAtTime(528 * jitter, now);
      healPad2.frequency.exponentialRampToValueAtTime(792 * jitter, now + 0.45);
      healFilter.type = 'lowpass';
      healFilter.Q.setValueAtTime(2.2, now);
      healFilter.frequency.setValueAtTime(2200, now);
      healGain.gain.setValueAtTime(0.001, now);
      healGain.gain.linearRampToValueAtTime(0.115, now + 0.08);
      healGain.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
      healPad1.connect(healFilter);
      healPad2.connect(healFilter);
      healFilter.connect(healGain);
      healGain.connect(bus);
      healPad1.start(now);
      healPad2.start(now);
      healPad1.stop(now + 0.52);
      healPad2.stop(now + 0.52);
      return;
    }

    if (shotType === 'super_laser_beam') {
      // Super Arma 4 — Destructor Lazer (láser continuo brillante de barrido de 4s que daña hasta 15 naves):
      if (nowPerf - this.lastSuperLaserSoundAt < 180) return;
      this.lastSuperLaserSoundAt = nowPerf;

      // 1) Transiente óptico de ignición de prisma láser de alta energía
      const prismSnap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      prismSnap.type = 'sine';
      prismSnap.frequency.setValueAtTime(3450 * jitter, now);
      prismSnap.frequency.exponentialRampToValueAtTime(420, now + 0.055);
      snapGain.gain.setValueAtTime(0.145, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      prismSnap.connect(snapGain);
      snapGain.connect(bus);
      prismSnap.start(now);
      prismSnap.stop(now + 0.065);

      // 2) Haz láser continuo de barrido térmico (doble oscilador sawtooth + modulación FM + filtro resonante)
      const beamOsc1 = ctx.createOscillator();
      const beamOsc2 = ctx.createOscillator();
      const beamMod = ctx.createOscillator();
      const beamModGain = ctx.createGain();
      const beamFilter = ctx.createBiquadFilter();
      const beamGain = ctx.createGain();

      beamOsc1.type = 'sawtooth';
      beamOsc2.type = 'sawtooth';
      beamMod.type = 'sine';
      beamMod.frequency.setValueAtTime(118, now);
      beamModGain.gain.setValueAtTime(195, now);
      beamModGain.gain.exponentialRampToValueAtTime(28, now + 0.36);

      beamOsc1.frequency.setValueAtTime(720 * jitter, now);
      beamOsc1.frequency.exponentialRampToValueAtTime(165 * jitter, now + 0.36);
      beamOsc2.frequency.setValueAtTime(1080 * jitter, now);
      beamOsc2.frequency.exponentialRampToValueAtTime(248 * jitter, now + 0.36);

      beamFilter.type = 'lowpass';
      beamFilter.Q.setValueAtTime(5.2, now);
      beamFilter.frequency.setValueAtTime(3850, now);
      beamFilter.frequency.exponentialRampToValueAtTime(640, now + 0.36);

      beamGain.gain.setValueAtTime(0.001, now);
      beamGain.gain.linearRampToValueAtTime(0.175, now + 0.016);
      beamGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      beamMod.connect(beamModGain);
      beamModGain.connect(beamOsc1.frequency);
      beamModGain.connect(beamOsc2.frequency);
      beamOsc1.connect(beamFilter);
      beamOsc2.connect(beamFilter);
      beamFilter.connect(beamGain);
      beamGain.connect(bus);
      beamMod.start(now);
      beamOsc1.start(now);
      beamOsc2.start(now);
      beamMod.stop(now + 0.39);
      beamOsc1.stop(now + 0.39);
      beamOsc2.stop(now + 0.39);

      // 3) Presión sub-grave del núcleo del Destructor Lazer
      const subBeam = ctx.createOscillator();
      const subGain = ctx.createGain();
      subBeam.type = 'triangle';
      subBeam.frequency.setValueAtTime(165 * jitter, now);
      subBeam.frequency.exponentialRampToValueAtTime(42, now + 0.34);
      subGain.gain.setValueAtTime(0.145, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      subBeam.connect(subGain);
      subGain.connect(bus);
      subBeam.start(now);
      subBeam.stop(now + 0.36);
      return;
    }

    if (shotType === 'super_atomic_plasma_charge') {
      // Atomic Plasma — Carga termonuclear masiva de 4 segundos drenando 80% del Crystal hacia el núcleo del super cañón
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 2.6);
      }
      shaper.curve = curve;

      // 1. Sub-reactor profundo vibrando y subiendo presión
      const subCore = ctx.createOscillator();
      const subGain = ctx.createGain();
      subCore.type = 'sine';
      subCore.frequency.setValueAtTime(30, now);
      subCore.frequency.exponentialRampToValueAtTime(142, now + 3.88);
      subGain.gain.setValueAtTime(0.015, now);
      subGain.gain.linearRampToValueAtTime(0.32, now + 3.65);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.98);
      subCore.connect(shaper);
      shaper.connect(subGain);
      subGain.connect(bus);
      subCore.start(now);
      subCore.stop(now + 4.0);

      // 2. Turbinas duales de plasma + resonancia cristalina ascendente (siphon de Crystal)
      const turbine = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const crystalRing = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      turbine.type = 'sawtooth';
      harmonic.type = 'triangle';
      crystalRing.type = 'sine';
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.2, now);
      lfo.frequency.exponentialRampToValueAtTime(34, now + 3.88);
      lfoGain.gain.setValueAtTime(14, now);
      lfoGain.gain.linearRampToValueAtTime(115, now + 3.88);

      turbine.frequency.setValueAtTime(48 * jitter, now);
      turbine.frequency.exponentialRampToValueAtTime(720 * jitter, now + 3.9);
      harmonic.frequency.setValueAtTime(96 * jitter, now);
      harmonic.frequency.exponentialRampToValueAtTime(1440 * jitter, now + 3.9);
      crystalRing.frequency.setValueAtTime(240 * jitter, now);
      crystalRing.frequency.exponentialRampToValueAtTime(2280 * jitter, now + 3.9);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(3.6, now);
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + 3.9);

      gain.gain.setValueAtTime(0.004, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 2.0);
      gain.gain.linearRampToValueAtTime(0.34, now + 3.82);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.99);

      lfo.connect(lfoGain);
      lfoGain.connect(turbine.frequency);
      turbine.connect(filter);
      harmonic.connect(filter);
      crystalRing.connect(filter);
      filter.connect(gain);
      gain.connect(bus);

      lfo.start(now);
      turbine.start(now);
      harmonic.start(now);
      crystalRing.start(now);
      lfo.stop(now + 4.02);
      turbine.stop(now + 4.02);
      harmonic.stop(now + 4.02);
      crystalRing.stop(now + 4.02);

      // 3. Crepitación de arcos de plasma de alta tensión intensificándose hacia el disparo
      const crackleBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3.95), ctx.sampleRate);
      const cData = crackleBuf.getChannelData(0);
      for (let i = 0; i < cData.length; i++) {
        const prog = i / cData.length;
        const spark = Math.random() < 0.02 + prog * 0.08 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.15;
        cData[i] = spark * (0.2 + prog * 0.8);
      }
      const crackleSrc = ctx.createBufferSource();
      crackleSrc.buffer = crackleBuf;
      const crackleBp = ctx.createBiquadFilter();
      crackleBp.type = 'bandpass';
      crackleBp.Q.setValueAtTime(2.4, now);
      crackleBp.frequency.setValueAtTime(900, now);
      crackleBp.frequency.exponentialRampToValueAtTime(4800, now + 3.9);
      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.01, now);
      crackleGain.gain.linearRampToValueAtTime(0.24, now + 3.8);
      crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 3.96);
      crackleSrc.connect(crackleBp);
      crackleBp.connect(crackleGain);
      crackleGain.connect(bus);
      crackleSrc.start(now);
      crackleSrc.stop(now + 3.98);
      return;
    }

    if (shotType === 'super_atomic_plasma_launch') {
      // Atomic Plasma — Disparo colosal de Super Cañón Termonuclear + rugido de ignición de cometa
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 3.8);
      }
      shaper.curve = curve;

      // 1. Golpe sísmico inicial del cañón (compresión + estallido sub-grave masivo)
      const breachSub = ctx.createOscillator();
      const breachSub2 = ctx.createOscillator();
      const breachGain = ctx.createGain();
      breachSub.type = 'sine';
      breachSub2.type = 'triangle';
      breachSub.frequency.setValueAtTime(260 * jitter, now);
      breachSub.frequency.exponentialRampToValueAtTime(44, now + 0.22);
      breachSub.frequency.exponentialRampToValueAtTime(20, now + 1.95);
      breachSub2.frequency.setValueAtTime(130 * jitter, now);
      breachSub2.frequency.exponentialRampToValueAtTime(24, now + 1.85);
      breachGain.gain.setValueAtTime(0.55, now);
      breachGain.gain.exponentialRampToValueAtTime(0.26, now + 0.35);
      breachGain.gain.exponentialRampToValueAtTime(0.001, now + 2.05);
      breachSub.connect(shaper);
      breachSub2.connect(shaper);
      shaper.connect(breachGain);
      breachGain.connect(bus);
      breachSub.start(now);
      breachSub2.start(now);
      breachSub.stop(now + 2.1);
      breachSub2.stop(now + 2.1);

      // 2. Trueno de expulsión electromagnética + rugido de plasma (ruido filtrado denso)
      const blastLen = Math.floor(ctx.sampleRate * 2.15);
      const blastBuf = ctx.createBuffer(1, blastLen, ctx.sampleRate);
      const bData = blastBuf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < blastLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.86 * b0 + 0.14 * white;
        bData[i] = (white * 0.55 + b0 * 1.45) * Math.pow(1 - i / blastLen, 0.55);
      }
      const blastSrc = ctx.createBufferSource();
      blastSrc.buffer = blastBuf;
      const blastFilter = ctx.createBiquadFilter();
      blastFilter.type = 'lowpass';
      blastFilter.Q.setValueAtTime(2.6, now);
      blastFilter.frequency.setValueAtTime(5800, now);
      blastFilter.frequency.exponentialRampToValueAtTime(180, now + 2.0);
      const blastGain = ctx.createGain();
      blastGain.gain.setValueAtTime(0.46, now);
      blastGain.gain.exponentialRampToValueAtTime(0.001, now + 2.12);
      blastSrc.connect(blastFilter);
      blastFilter.connect(blastGain);
      blastGain.connect(bus);
      blastSrc.start(now);
      blastSrc.stop(now + 2.15);

      // 3. Ladrido FM metálico de plasma ionizado + estela de cometa acelerando
      const plasmaCarrier = ctx.createOscillator();
      const plasmaMod = ctx.createOscillator();
      const plasmaModGain = ctx.createGain();
      const plasmaFilter = ctx.createBiquadFilter();
      const plasmaGain = ctx.createGain();

      plasmaCarrier.type = 'sawtooth';
      plasmaMod.type = 'square';
      plasmaCarrier.frequency.setValueAtTime(1240 * jitter, now);
      plasmaCarrier.frequency.exponentialRampToValueAtTime(68, now + 1.85);
      plasmaMod.frequency.setValueAtTime(215, now);
      plasmaMod.frequency.exponentialRampToValueAtTime(42, now + 1.8);
      plasmaModGain.gain.setValueAtTime(620, now);
      plasmaModGain.gain.exponentialRampToValueAtTime(30, now + 1.75);
      plasmaFilter.type = 'bandpass';
      plasmaFilter.Q.setValueAtTime(3.2, now);
      plasmaFilter.frequency.setValueAtTime(4400, now);
      plasmaFilter.frequency.exponentialRampToValueAtTime(220, now + 1.9);
      plasmaGain.gain.setValueAtTime(0.36, now);
      plasmaGain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

      plasmaMod.connect(plasmaModGain);
      plasmaModGain.connect(plasmaCarrier.frequency);
      plasmaCarrier.connect(plasmaFilter);
      plasmaFilter.connect(plasmaGain);
      plasmaGain.connect(bus);
      plasmaMod.start(now);
      plasmaCarrier.start(now);
      plasmaMod.stop(now + 1.98);
      plasmaCarrier.stop(now + 1.98);
      return;
    }

    if (shotType === 'super_atomic_plasma_impact') {
      // Atomic Plasma — Detonación termonuclear cataclísmica (implosión breve + onda sísmica + ignición de cúpula)
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 4.2);
      }
      shaper.curve = curve;

      // 0. Breve succión al vacío (0..0.075s) antes del estallido colosal (efecto carga sísmica)
      const suckOsc = ctx.createOscillator();
      const suckGain = ctx.createGain();
      suckOsc.type = 'sine';
      suckOsc.frequency.setValueAtTime(2200, now);
      suckOsc.frequency.exponentialRampToValueAtTime(110, now + 0.07);
      suckGain.gain.setValueAtTime(0.24, now);
      suckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      suckOsc.connect(suckGain);
      suckGain.connect(bus);
      suckOsc.start(now);
      suckOsc.stop(now + 0.08);

      const tBoom = now + 0.072;

      // 1. Onda sísmica sub-grave descomunal (180Hz -> 18Hz saturada)
      const shockSub = ctx.createOscillator();
      const shockSub2 = ctx.createOscillator();
      const shockGain = ctx.createGain();
      shockSub.type = 'sine';
      shockSub2.type = 'triangle';
      shockSub.frequency.setValueAtTime(185, tBoom);
      shockSub.frequency.exponentialRampToValueAtTime(38, tBoom + 0.35);
      shockSub.frequency.exponentialRampToValueAtTime(18, tBoom + 3.25);
      shockSub2.frequency.setValueAtTime(92, tBoom);
      shockSub2.frequency.exponentialRampToValueAtTime(20, tBoom + 3.1);
      shockGain.gain.setValueAtTime(0.62, tBoom);
      shockGain.gain.exponentialRampToValueAtTime(0.32, tBoom + 0.75);
      shockGain.gain.exponentialRampToValueAtTime(0.001, tBoom + 3.4);
      shockSub.connect(shaper);
      shockSub2.connect(shaper);
      shaper.connect(shockGain);
      shockGain.connect(bus);
      shockSub.start(tBoom);
      shockSub2.start(tBoom);
      shockSub.stop(tBoom + 3.45);
      shockSub2.stop(tBoom + 3.45);

      // 2. Rugido termonuclear masivo de banda ancha (explosión + frente de choque)
      const boomLen = Math.floor(ctx.sampleRate * 3.35);
      const boomBuf = ctx.createBuffer(1, boomLen, ctx.sampleRate);
      const nData = boomBuf.getChannelData(0);
      let pink = 0;
      for (let i = 0; i < boomLen; i++) {
        const w = Math.random() * 2 - 1;
        pink = 0.92 * pink + 0.08 * w;
        const env = Math.pow(1 - i / boomLen, 0.7);
        nData[i] = (w * 0.45 + pink * 2.1) * env;
      }
      const boomSrc = ctx.createBufferSource();
      boomSrc.buffer = boomBuf;
      const boomFilter = ctx.createBiquadFilter();
      boomFilter.type = 'lowpass';
      boomFilter.Q.setValueAtTime(2.2, tBoom);
      boomFilter.frequency.setValueAtTime(6400, tBoom);
      boomFilter.frequency.exponentialRampToValueAtTime(135, tBoom + 3.2);
      const boomGain = ctx.createGain();
      boomGain.gain.setValueAtTime(0.54, tBoom);
      boomGain.gain.exponentialRampToValueAtTime(0.001, tBoom + 3.35);
      boomSrc.connect(boomFilter);
      boomFilter.connect(boomGain);
      boomGain.connect(bus);
      boomSrc.start(tBoom);
      boomSrc.stop(tBoom + 3.38);

      // 3. Resonancia metálica armónica de la cúpula de energía pura abriéndose
      const domeOsc1 = ctx.createOscillator();
      const domeOsc2 = ctx.createOscillator();
      const domeOsc3 = ctx.createOscillator();
      const domeFilter = ctx.createBiquadFilter();
      const domeGain = ctx.createGain();
      domeOsc1.type = 'sawtooth';
      domeOsc2.type = 'sawtooth';
      domeOsc3.type = 'triangle';
      domeOsc1.frequency.setValueAtTime(520 * jitter, tBoom);
      domeOsc1.frequency.exponentialRampToValueAtTime(48, tBoom + 3.2);
      domeOsc2.frequency.setValueAtTime(527 * jitter, tBoom);
      domeOsc2.frequency.exponentialRampToValueAtTime(51, tBoom + 3.2);
      domeOsc3.frequency.setValueAtTime(780 * jitter, tBoom);
      domeOsc3.frequency.exponentialRampToValueAtTime(72, tBoom + 3.2);
      domeFilter.type = 'bandpass';
      domeFilter.Q.setValueAtTime(3.8, tBoom);
      domeFilter.frequency.setValueAtTime(3600, tBoom);
      domeFilter.frequency.exponentialRampToValueAtTime(160, tBoom + 3.2);
      domeGain.gain.setValueAtTime(0.34, tBoom);
      domeGain.gain.exponentialRampToValueAtTime(0.001, tBoom + 3.35);
      domeOsc1.connect(domeFilter);
      domeOsc2.connect(domeFilter);
      domeOsc3.connect(domeFilter);
      domeFilter.connect(domeGain);
      domeGain.connect(bus);
      domeOsc1.start(tBoom);
      domeOsc2.start(tBoom);
      domeOsc3.start(tBoom);
      domeOsc1.stop(tBoom + 3.4);
      domeOsc2.stop(tBoom + 3.4);
      domeOsc3.stop(tBoom + 3.4);
      return;
    }

    if (shotType === 'super_weapon_vanish_flash') {
      const vanishOsc = ctx.createOscillator();
      const vanishGain = ctx.createGain();
      vanishOsc.type = 'triangle';
      vanishOsc.frequency.setValueAtTime(580 * jitter, now);
      vanishOsc.frequency.exponentialRampToValueAtTime(64, now + 0.38);
      vanishGain.gain.setValueAtTime(0.135, now);
      vanishGain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      vanishOsc.connect(vanishGain);
      vanishGain.connect(bus);
      vanishOsc.start(now);
      vanishOsc.stop(now + 0.41);
      return;
    }

    this.playLaser(1, spatial);
  }

  public playLaser(pitchMultiplier = 1, spatial?: SpatialAudioParams): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const bus = this.createSpatialBus(ctx, spatial);
    if (!bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const variation = 0.94 + Math.random() * 0.12;
    osc.frequency.setValueAtTime(680 * pitchMultiplier * variation, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /**
   * Sonido de explosión realista multi-capa según la contextura de cada unidad
   * (transiente de ruptura de casco + onda de choque sub-grave + rugido de fuego/plasma),
   * atenuado por distancia y zoom.
   */
  public playContextExplosion(
    kind: ExplosionSoundKind,
    spatial?: SpatialAudioParams
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (spatial && spatial.gain <= 0.01) return;

    const bus = this.createSpatialBus(ctx, spatial);
    if (!bus) return;

    const now = ctx.currentTime;

    if (kind === 'star_base') {
      // Explosión cataclísmica multi-etapa para la destrucción de una Base Estelar
      const stages = [
        { delay: 0, startF: 125, endF: 20, dur: 1.05, vol: 0.28, filterF: 950 },
        { delay: 0.16, startF: 160, endF: 25, dur: 0.92, vol: 0.22, filterF: 1150 },
        { delay: 0.38, startF: 105, endF: 18, dur: 1.15, vol: 0.30, filterF: 780 },
        { delay: 0.65, startF: 85, endF: 15, dur: 1.25, vol: 0.26, filterF: 620 },
      ];
      for (const st of stages) {
        const t0 = now + st.delay;
        // Onda expansiva del reactor
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(st.startF, t0);
        sub.frequency.exponentialRampToValueAtTime(st.endF, t0 + st.dur);
        subGain.gain.setValueAtTime(st.vol, t0);
        subGain.gain.exponentialRampToValueAtTime(0.001, t0 + st.dur);
        sub.connect(subGain);
        subGain.connect(bus);
        sub.start(t0);
        sub.stop(t0 + st.dur + 0.02);

        // Rugido profundo de detonación estructural (ruido rosa)
        const noise = ctx.createBufferSource();
        noise.buffer = this.getPinkNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(1.4, t0);
        filter.frequency.setValueAtTime(st.filterF, t0);
        filter.frequency.exponentialRampToValueAtTime(68, t0 + st.dur);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(st.vol * 1.15, t0);
        nGain.gain.exponentialRampToValueAtTime(0.001, t0 + st.dur);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(bus);
        noise.start(t0);
        noise.stop(t0 + st.dur + 0.02);
      }
      return;
    }

    if (kind === 'heavy_cruiser') {
      // Cruser Imperial: Detonación pesada de reactor capital en dos etapas con crujido de blindaje
      const stages = [
        { delay: 0, startF: 120, endF: 22, dur: 0.72, vol: 0.22, filterF: 980 },
        { delay: 0.12, startF: 150, endF: 26, dur: 0.66, vol: 0.18, filterF: 760 },
      ];
      for (const st of stages) {
        const t0 = now + st.delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(st.startF, t0);
        osc.frequency.exponentialRampToValueAtTime(st.endF, t0 + st.dur);
        gain.gain.setValueAtTime(st.vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + st.dur);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + st.dur + 0.02);

        const noise = ctx.createBufferSource();
        noise.buffer = this.getPinkNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(1.5, t0);
        filter.frequency.setValueAtTime(st.filterF, t0);
        filter.frequency.exponentialRampToValueAtTime(75, t0 + st.dur);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(st.vol * 1.1, t0);
        nGain.gain.exponentialRampToValueAtTime(0.001, t0 + st.dur);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(bus);
        noise.start(t0);
        noise.stop(t0 + st.dur + 0.02);
      }
      return;
    }

    const dur =
      kind === 'medium_ship' ? 0.56 : kind === 'defense_turret' ? 0.46 : 0.38;
    const startFreq =
      kind === 'medium_ship' ? 145 : kind === 'defense_turret' ? 210 : 185;
    const endFreq =
      kind === 'medium_ship' ? 25 : kind === 'defense_turret' ? 38 : 32;
    const vol =
      kind === 'medium_ship' ? 0.19 : kind === 'defense_turret' ? 0.16 : 0.15;
    const cutoff =
      kind === 'medium_ship' ? 1150 : kind === 'defense_turret' ? 1650 : 1380;

    // Capa 1: Estampido inicial de ruptura de casco (crack corto)
    const crackNoise = ctx.createBufferSource();
    crackNoise.buffer = this.getWhiteNoiseBuffer(ctx);
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.Q.setValueAtTime(1.8, now);
    crackFilter.frequency.setValueAtTime(cutoff * 1.35, now);
    crackFilter.frequency.exponentialRampToValueAtTime(320, now + 0.075);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(vol * 0.75, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    crackNoise.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(bus);
    crackNoise.start(now);
    crackNoise.stop(now + 0.085);

    // Capa 2: Onda de choque sub-grave
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(startFreq, now);
    subOsc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    subGain.gain.setValueAtTime(vol, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    subOsc.connect(subGain);
    subGain.connect(bus);
    subOsc.start(now);
    subOsc.stop(now + dur + 0.02);

    // Capa 3: Cuerpo de explosión cálido con caída de frecuencia (ruido rosa)
    const bodyNoise = ctx.createBufferSource();
    bodyNoise.buffer = this.getPinkNoiseBuffer(ctx);
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.Q.setValueAtTime(1.3, now);
    bodyFilter.frequency.setValueAtTime(cutoff, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(90, now + dur);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(vol * 1.05, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    bodyNoise.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(bus);
    bodyNoise.start(now);
    bodyNoise.stop(now + dur + 0.02);
  }

  public playHeavyExplosion(spatial?: SpatialAudioParams): void {
    this.playContextExplosion('medium_ship', spatial);
  }

  public playUpgradeChime(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const outTarget = this.masterCompressor || ctx.destination;
    const now = ctx.currentTime;
    const volScale = Math.max(0.01, this.volume);
    const freqs = [440, 554.37, 659.25, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      gain.gain.setValueAtTime(0.065 * volScale, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(gain);
      gain.connect(outTarget);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.19);
    });
  }

  public playSpecialPower(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const outTarget = this.masterCompressor || ctx.destination;
    const now = ctx.currentTime;
    const volScale = Math.max(0.01, this.volume);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.28);
    gain.gain.setValueAtTime(0.11 * volScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(outTarget);
    osc.start(now);
    osc.stop(now + 0.33);
  }

  /**
   * Sonido de alerta urgente de declaración de guerra que suena exactamente 3 veces
   * cuando un comandante recibe una declaración de guerra.
   */
  public playWarAlertSirenThreeTimes(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const outTarget = this.masterCompressor || ctx.destination;
    const now = ctx.currentTime;
    const volScale = Math.max(0.01, this.volume);

    for (let pulse = 0; pulse < 3; pulse++) {
      const t0 = now + pulse * 0.54;
      const dur = 0.42;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(520, t0);
      osc1.frequency.linearRampToValueAtTime(880, t0 + dur * 0.55);
      osc1.frequency.exponentialRampToValueAtTime(440, t0 + dur);

      osc2.frequency.setValueAtTime(260, t0);
      osc2.frequency.linearRampToValueAtTime(440, t0 + dur * 0.55);
      osc2.frequency.exponentialRampToValueAtTime(220, t0 + dur);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(2.2, t0);
      filter.frequency.setValueAtTime(2400, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14 * volScale, t0 + 0.035);
      gain.gain.setValueAtTime(0.12 * volScale, t0 + dur * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(outTarget);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + dur + 0.02);
      osc2.stop(t0 + dur + 0.02);
    }
  }

  /**
   * Sonido de advertencia de Alerta de Pirata (parecido a la alerta de guerra)
   * cuando una nave pirata se encuentra a <= 10,000 u de la base del jugador.
   */
  public playPirateAlertWarning(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const outTarget = this.masterCompressor || ctx.destination;
    const now = ctx.currentTime;
    const volScale = Math.max(0.01, this.volume);

    for (let pulse = 0; pulse < 3; pulse++) {
      const t0 = now + pulse * 0.48;
      const dur = 0.38;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';

      osc1.frequency.setValueAtTime(460, t0);
      osc1.frequency.linearRampToValueAtTime(790, t0 + dur * 0.48);
      osc1.frequency.exponentialRampToValueAtTime(380, t0 + dur);

      osc2.frequency.setValueAtTime(230, t0);
      osc2.frequency.linearRampToValueAtTime(395, t0 + dur * 0.48);
      osc2.frequency.exponentialRampToValueAtTime(190, t0 + dur);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(2.6, t0);
      filter.frequency.setValueAtTime(2250, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.135 * volScale, t0 + 0.03);
      gain.gain.setValueAtTime(0.115 * volScale, t0 + dur * 0.68);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(outTarget);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + dur + 0.02);
      osc2.stop(t0 + dur + 0.02);
    }
  }

  /**
   * Sonido de alerta cósmica profunda para la llegada de la Super Nave Titanus.
   */
  public playTitanusAlertSiren(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const outTarget = this.masterCompressor || ctx.destination;
    const now = ctx.currentTime;
    const volScale = Math.max(0.01, this.volume);

    for (let pulse = 0; pulse < 3; pulse++) {
      const t0 = now + pulse * 0.62;
      const dur = 0.52;

      const sub = ctx.createOscillator();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      sub.type = 'triangle';
      osc1.type = 'sawtooth';
      osc2.type = 'sine';

      sub.frequency.setValueAtTime(110, t0);
      sub.frequency.linearRampToValueAtTime(165, t0 + dur * 0.5);
      sub.frequency.exponentialRampToValueAtTime(82, t0 + dur);

      osc1.frequency.setValueAtTime(330, t0);
      osc1.frequency.linearRampToValueAtTime(660, t0 + dur * 0.52);
      osc1.frequency.exponentialRampToValueAtTime(290, t0 + dur);

      osc2.frequency.setValueAtTime(495, t0);
      osc2.frequency.linearRampToValueAtTime(990, t0 + dur * 0.52);
      osc2.frequency.exponentialRampToValueAtTime(440, t0 + dur);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.0, t0);
      filter.frequency.setValueAtTime(2400, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.15 * volScale, t0 + 0.04);
      gain.gain.setValueAtTime(0.13 * volScale, t0 + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      sub.connect(filter);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(outTarget);

      sub.start(t0);
      osc1.start(t0);
      osc2.start(t0);
      sub.stop(t0 + dur + 0.03);
      osc1.stop(t0 + dur + 0.03);
      osc2.stop(t0 + dur + 0.03);
    }
  }

  /**
   * Pulso acústico robusto y envolvente mientras la cúpula de energía pura de Atomic Plasma
   * se forma, avanza y emite destellos de poder eléctricos a lo largo del campo expansivo.
   */
  public playAtomicPlasmaDomePulse(
    spatial?: SpatialAudioParams,
    expansionProgress01 = 0.4
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (spatial && spatial.gain <= 0.01) return;

    const bus = this.createSpatialBus(ctx, spatial);
    if (!bus) return;

    const now = ctx.currentTime;
    const prog = Math.max(0, Math.min(1, expansionProgress01));
    const jitter = 0.95 + Math.random() * 0.1;

    // 1. Oleada grave resonante del campo de plasma avanzando
    const droneSub = ctx.createOscillator();
    const droneHarm = ctx.createOscillator();
    const droneLfo = ctx.createOscillator();
    const droneLfoGain = ctx.createGain();
    const droneFilter = ctx.createBiquadFilter();
    const droneGain = ctx.createGain();

    droneSub.type = 'sawtooth';
    droneHarm.type = 'triangle';
    droneLfo.type = 'sine';
    const baseHz = (68 - prog * 24) * jitter;
    droneSub.frequency.setValueAtTime(baseHz, now);
    droneSub.frequency.exponentialRampToValueAtTime(Math.max(26, baseHz * 0.72), now + 1.25);
    droneHarm.frequency.setValueAtTime(baseHz * 2.01, now);
    droneHarm.frequency.exponentialRampToValueAtTime(Math.max(52, baseHz * 1.48), now + 1.25);

    droneLfo.frequency.setValueAtTime(7.5 + (1 - prog) * 5, now);
    droneLfoGain.gain.setValueAtTime(12, now);

    droneFilter.type = 'bandpass';
    droneFilter.Q.setValueAtTime(2.8, now);
    droneFilter.frequency.setValueAtTime(220, now);
    droneFilter.frequency.exponentialRampToValueAtTime(1450 - prog * 450, now + 0.55);
    droneFilter.frequency.exponentialRampToValueAtTime(190, now + 1.25);

    droneGain.gain.setValueAtTime(0.004, now);
    droneGain.gain.linearRampToValueAtTime(0.28, now + 0.28);
    droneGain.gain.exponentialRampToValueAtTime(0.001, now + 1.28);

    droneLfo.connect(droneLfoGain);
    droneLfoGain.connect(droneSub.frequency);
    droneSub.connect(droneFilter);
    droneHarm.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(bus);

    droneLfo.start(now);
    droneSub.start(now);
    droneHarm.start(now);
    droneLfo.stop(now + 1.32);
    droneSub.stop(now + 1.32);
    droneHarm.stop(now + 1.32);

    // 2. Destellos eléctricos / arcos de poder de plasma crepitando en puntos aleatorios de la cúpula
    const flashCount = 2;
    for (let f = 0; f < flashCount; f++) {
      const tF = now + 0.14 + f * 0.44 + Math.random() * 0.16;
      const arcBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.24), ctx.sampleRate);
      const aData = arcBuf.getChannelData(0);
      for (let i = 0; i < aData.length; i++) {
        const env = Math.pow(1 - i / aData.length, 1.35);
        aData[i] = (Math.random() * 2 - 1) * env;
      }
      const arcSrc = ctx.createBufferSource();
      arcSrc.buffer = arcBuf;
      const arcBp = ctx.createBiquadFilter();
      arcBp.type = 'bandpass';
      arcBp.Q.setValueAtTime(4.2, tF);
      arcBp.frequency.setValueAtTime(2600 + Math.random() * 2200, tF);
      arcBp.frequency.exponentialRampToValueAtTime(620, tF + 0.22);
      const arcGain = ctx.createGain();
      arcGain.gain.setValueAtTime(0.22, tF);
      arcGain.gain.exponentialRampToValueAtTime(0.001, tF + 0.23);
      arcSrc.connect(arcBp);
      arcBp.connect(arcGain);
      arcGain.connect(bus);
      arcSrc.start(tF);
      arcSrc.stop(tF + 0.25);
    }
  }
}

export const soundEngine = new SoundEngine();

