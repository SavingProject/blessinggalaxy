import { translateChatMessageText } from './rules';

export type GameLanguage = 'en' | 'es';

export const DEFAULT_GAME_LANGUAGE: GameLanguage = 'en';

let currentActiveGameLanguage: GameLanguage = DEFAULT_GAME_LANGUAGE;

export function getCurrentGameLanguage(): GameLanguage {
  return currentActiveGameLanguage;
}

export function setCurrentGameLanguage(lang: GameLanguage): void {
  currentActiveGameLanguage = lang === 'es' ? 'es' : 'en';
  installCanvasEnglishTranslatorHook();
}

export const GAME_TRANSLATIONS = {
  en: {
    // Title / Login screen
    realtimeCommanderAccess: 'Real-Time Commander Access',
    titleAccessHeading: 'Real-Time Commander Access',
    titleAccessSubtitle:
      'Persistent encrypted universe with automatic disk save. Acquire your Star Base for 300,000 Block (includes 1 Harvester, 3 random warships, and 2 random defenses).',
    persistentUniverseIntro:
      'Persistent encrypted universe with automatic disk save. Acquire your Star Base for 300,000 Block',
    andOneStarBase: 'with 1 Harvester, 3 random warships & 2 random defenses.',
    commanderUsername: 'Commander Username',
    commanderUsernameLabel: 'Commander Username',
    otherCommander: 'Another Commander',
    otherCommanderBtn: 'Another Commander',
    securityKey: 'Security Key',
    securityKeyLabel: 'Security Key',
    enterPasswordPlaceholder: 'Enter your password...',
    securityKeyPlaceholder: 'Enter your password...',
    enterBlessGalaxyLive: 'Enter Bless Galaxy (Live)',
    enterGameBtn: 'Enter Bless Galaxy (Live)',
    openGameInfoBtnTitle: '📘 Complete Game Guide & Information',
    gameGuideBtn: 'Complete Game Guide & Information',
    starBasesCountLabel: '240 Star Bases',
    starBasesCount: '240 Star Bases',
    shipClassesCountLabel: '6 Ship Classes',
    shipClassesCount: '6 Ship Classes',
    zoomRangeLabel: 'Zoom 0.01x–1.00x',
    bottomControlsHint:
      'WASD Move Camera · Wheel Zoom (Out / 1.00x In) · Left Click Select · Right Click Order Fleet',
    controlsHintLine:
      'WASD Move Camera · Wheel Zoom (Out / 1.00x In) · Left Click Select · Right Click Order Fleet',
    languageLabel: 'Language',
    englishLabel: 'English',
    spanishLabel: 'Español',

    // Top HUD
    noStarBase: 'No Star Base',
    blueCrystals: 'BLUE CRYSTALS',
    baseLife: 'BASE LIFE',
    baseHp: 'BASE LIFE',
    crystalMine: 'CRYSTAL MINE',
    recoveringLabel: 'REGEN:',
    recoveringShort: 'REGEN',
    acquireMyStarBase: 'Acquire My Star Base',
    claimStarBase: 'Acquire My Star Base',
    universe200Bases: 'Universe (240 Bases)',
    universeBtn: 'Universe (240 Bases)',
    zoom5xClose: '1.00x Close',
    closeZoomBtn: '1.00x Close',
    myBaseBtn: 'My Base',

    // Tactical bottom menu
    tacticalOrders: 'Tactical Orders',
    shipsUnit: 'Ship(s)',
    shipsSelected: 'Ship(s)',
    attackOrderBtn: 'Attack [F]',
    attackBtn: 'Attack [F]',
    patrolOrderBtn: 'Patrol [V]',
    patrolBtn: 'Patrol [V]',
    orbitOrderBtn: 'Orbit [G]',
    orbitBtn: 'Orbit [G]',
    baseLabelShort: '(Base)',
    cancelEsc: 'Cancel [Esc]',

    // Bottom-right vertical menu
    galacticCommand: 'Galactic Command',
    menuBaseDefenses: '[1] Star Base & Defenses',
    menuHangar: '[2] Hangar (6 Ships & Cruser)',
    menuAlliances: '[3] Alliances & Clans',
    menuMap200Bases: '[4] 240-Base Map',
    menuMap200: '[4] 240-Base Map',
    menuHistory: 'History',
    menuWarAndAllies: 'War & Allies',
    menuWarAllies: 'War & Allies',
    menuMessages: 'Messages',
    menuNewBadge: 'NEW',
    newBadge: 'NEW',
    menuExchangeBtn: '💱 Exchange (WBLESS ⇄ Block)',
    menuExchange: 'Exchange (WBLESS ⇄ Block)',
    menuGameInfoBtn: '📘 Game Information',
    menuGameInfo: 'Game Information',
    menuConfiguration: 'Configuration',
    menuSettings: 'Settings & Audio',
    menuHideMenusInfo: 'Hide Menus & Info',
    menuAutoHide: 'Hide Menus & Info',
    menuAutoHideHint: 'Appears when hovering the top edge strip',
    menuHideTutorialInfo: 'Remove Tutorial & Info',
    menuHideTutorial: 'Remove Tutorial & Info',
    menuHideTutorialHint: 'Hides notices (keeps messages & war alerts)',
    activeTag: 'ON',
    offTag: 'OFF',
    menuSwitchSession: 'Switch Commander',
    menuRoundButtonLabel: 'MENU',
    menuButtonLabel: 'Menu',

    // Exchange (WBLESS <-> Block) Modal
    exchangeModalBadge: 'Blessing Network (Chain ID 797966) · Swap',
    exchangeModalTitle: 'WBLESS ⇄ Block Token Exchange',
    exchangeConnectWallet: 'Connect MetaMask / Wallet',
    exchangeWalletConnected: 'Connected Wallet (Encrypted)',
    exchangeSwitchToBlessingNet: 'Switch / Add Blessing Network',
    exchangeBuyBlockTab: 'Buy Block with WBLESS',
    exchangeSellBlockTab: 'Swap Block for WBLESS',
    exchangeYouPay: 'You Send',
    exchangeYouReceive: 'You Receive (Estimated)',
    exchangeBuyPriceLabel: 'Initial Buy Price: 1 WBLESS = 200 Block',
    exchangeSellPriceLabel: 'Swap Rate (Block → WBLESS): 0.0033 (1 Block = 0.0033 WBLESS)',
    exchangeExecuteBuyBtn: 'Swap WBLESS for Block (Confirm in Wallet)',
    exchangeExecuteSellBtn: 'Swap Block for WBLESS (Pay Gas in Wallet)',
    exchangeProcessingTx: 'Confirming Transaction on Blessing Network...',
    exchangeSecurityNotice:
      'Encrypted Vault Active: Your connected wallet and Block/Crystal balances are AES-256-GCM encrypted and tamper-protected.',
    exchangeNetworkDetailsTitle: 'Blessing Network & WBLESS Contract Parameters',
    exchangeCloseBtn: 'Close ✕',
  },
  es: {
    // Title / Login screen
    realtimeCommanderAccess: 'Acceso de Comandante en Tiempo Real',
    titleAccessHeading: 'Acceso de Comandante en Tiempo Real',
    titleAccessSubtitle:
      'Universo persistente encriptado con guardado automático en disco. Adquiere tu Base Estelar por 300,000 Block (incluye 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar).',
    persistentUniverseIntro:
      'Universo persistente encriptado con guardado automático en disco. Adquiere tu Base Estelar por 300,000 Block',
    andOneStarBase: 'con 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar.',
    commanderUsername: 'Usuario Comandante',
    commanderUsernameLabel: 'Usuario Comandante',
    otherCommander: 'Otro Comandante',
    otherCommanderBtn: 'Otro Comandante',
    securityKey: 'Clave de Seguridad',
    securityKeyLabel: 'Clave de Seguridad',
    enterPasswordPlaceholder: 'Ingresa tu clave...',
    securityKeyPlaceholder: 'Ingresa tu clave...',
    enterBlessGalaxyLive: 'Entrar a Bless Galaxy (En Vivo)',
    enterGameBtn: 'Entrar a Bless Galaxy (En Vivo)',
    openGameInfoBtnTitle: '📘 Información y Guía Completa del Juego',
    gameGuideBtn: 'Información y Guía Completa del Juego',
    starBasesCountLabel: '240 Bases Estelares',
    starBasesCount: '240 Bases Estelares',
    shipClassesCountLabel: '6 Clases de Naves',
    shipClassesCount: '6 Clases de Naves',
    zoomRangeLabel: 'Zoom 0.01x–1.00x',
    bottomControlsHint:
      'WASD Mover Cámara · Rueda Zoom (Alejar / Acercar 1.00x) · Clic Izquierdo Seleccionar · Clic Derecho Ordenar Flota',
    controlsHintLine:
      'WASD Mover Cámara · Rueda Zoom (Alejar / Acercar 1.00x) · Clic Izquierdo Seleccionar · Clic Derecho Ordenar Flota',
    languageLabel: 'Idioma',
    englishLabel: 'Inglés',
    spanishLabel: 'Español',

    // Top HUD
    noStarBase: 'Sin Base Estelar',
    blueCrystals: 'CRISTALES AZULES',
    baseLife: 'VIDA BASE',
    baseHp: 'VIDA BASE',
    crystalMine: 'MINA CRISTAL',
    recoveringLabel: 'RECUP:',
    recoveringShort: 'RECUP',
    acquireMyStarBase: 'Adquirir Mi Base Estelar',
    claimStarBase: 'Adquirir Mi Base Estelar',
    universe200Bases: 'Universo (240 Bases)',
    universeBtn: 'Universo (240 Bases)',
    zoom5xClose: '1.00x Cerca',
    closeZoomBtn: '1.00x Cerca',
    myBaseBtn: 'Mi Base',

    // Tactical bottom menu
    tacticalOrders: 'Órdenes Tácticas',
    shipsUnit: 'Nave(s)',
    shipsSelected: 'Nave(s)',
    attackOrderBtn: 'Atacar [F]',
    attackBtn: 'Atacar [F]',
    patrolOrderBtn: 'Vigilar [V]',
    patrolBtn: 'Vigilar [V]',
    orbitOrderBtn: 'Girar [G]',
    orbitBtn: 'Girar [G]',
    baseLabelShort: '(Base)',
    cancelEsc: 'Cancelar [Esc]',

    // Bottom-right vertical menu
    galacticCommand: 'Comando Galáctico',
    menuBaseDefenses: '[1] Base Estelar & Defensas',
    menuHangar: '[2] Hangar (6 Naves & Cruser)',
    menuAlliances: '[3] Alianzas y Clanes',
    menuMap200Bases: '[4] Mapa 240 Bases',
    menuMap200: '[4] Mapa 240 Bases',
    menuHistory: 'Historial',
    menuWarAndAllies: 'Guerra y Aliados',
    menuWarAllies: 'Guerra y Aliados',
    menuMessages: 'Mensajería',
    menuNewBadge: 'NUEVO',
    newBadge: 'NUEVO',
    menuExchangeBtn: '💱 Exchange (WBLESS ⇄ Block)',
    menuExchange: 'Exchange (WBLESS ⇄ Block)',
    menuGameInfoBtn: '📘 Información del Juego',
    menuGameInfo: 'Información del Juego',
    menuConfiguration: 'Configuración',
    menuSettings: 'Configuración',
    menuHideMenusInfo: 'Esconder Menús e Info',
    menuAutoHide: 'Esconder Menús e Info',
    menuAutoHideHint: 'Aparecen al pasar el mouse en la franjita de arriba',
    menuHideTutorialInfo: 'Quitar Tutorial e Info',
    menuHideTutorial: 'Quitar Tutorial e Info',
    menuHideTutorialHint: 'Quita avisos (sin restringir mensajes ni alertas de guerra)',
    activeTag: 'ACTIVO',
    offTag: 'OFF',
    menuSwitchSession: 'Cambiar Comandante',
    menuRoundButtonLabel: 'MENÚ',
    menuButtonLabel: 'Menu',

    // Exchange (WBLESS <-> Block) Modal
    exchangeModalBadge: 'Red Blessing (Chain ID 797966) · Swap',
    exchangeModalTitle: 'Exchange de Token WBLESS ⇄ Block',
    exchangeConnectWallet: 'Conectar MetaMask / Wallet',
    exchangeWalletConnected: 'Wallet Conectada (Encriptada)',
    exchangeSwitchToBlessingNet: 'Cambiar / Agregar Red Blessing',
    exchangeBuyBlockTab: 'Comprar Block con WBLESS',
    exchangeSellBlockTab: 'Cambiar Block por WBLESS',
    exchangeYouPay: 'Tú Envías',
    exchangeYouReceive: 'Tú Recibes (Estimado)',
    exchangeBuyPriceLabel: 'Precio Inicial: 1 WBLESS por 200 Block',
    exchangeSellPriceLabel:
      'Tasa al Cambiar Block por WBLESS: 0.0033 Block por 1 WBLESS (1 Block = 0.0033 WBLESS)',
    exchangeExecuteBuyBtn: 'Intercambiar WBLESS por Block (Confirmar en Wallet)',
    exchangeExecuteSellBtn: 'Intercambiar Block por WBLESS (Pagar Gas en Wallet)',
    exchangeProcessingTx: 'Confirmando Transacción en la Red Blessing...',
    exchangeSecurityNotice:
      'Bóveda Encriptada Activa: Tu wallet vinculada y tus saldos de Block y Cristal están encriptados con AES-256-GCM contra manipulación.',
    exchangeNetworkDetailsTitle: 'Parámetros de la Red Blessing y Contrato WBLESS',
    exchangeCloseBtn: 'Cerrar ✕',
  },
} as const;

// Exact Spanish -> English UI dictionary for catalogs, headings, buttons, badges, and modals
const EXACT_UI_ES_TO_EN: Record<string, string> = {
  // Ship Catalog
  'Recolector Cristalino': 'Crystal Harvester',
  'Extracción de Cristales Energéticos (Sin Armas)': 'Energy Crystal Extraction (Unarmed)',
  'Rayo Extractor Industrial (Sin Armas)': 'Industrial Extractor Beam (Unarmed)',
  'Extrae automáticamente cristales energéticos del depósito cercano y los deposita en tu base.':
    'Automatically extracts energy crystals from the nearby deposit and delivers them to your base.',
  'Interceptor Vanguardia': 'Vanguard Interceptor',
  'Caza Ligero de Evasión Rápida': 'Fast Evasion Light Fighter',
  'Cañones Láser de Pulso Dual': 'Dual Pulse Laser Cannons',
  'Veloz y difícil de impactar gracias a su maniobra de evasión superior.':
    'Fast and difficult to hit thanks to its superior evasion maneuverability.',
  'Caza Solar Áureo': 'Golden Solar Fighter',
  'Asalto de Alta Puntería Térmica': 'High Thermal Accuracy Assault',
  'Lanzas de Plasma Solar': 'Solar Plasma Lances',
  'Especialista en puntería quirúrgica que anula la evasión de naves ligeras.':
    'Surgical accuracy specialist that nullifies the evasion of light ships.',
  'Fragata Esmeralda': 'Emerald Frigate',
  'Fragata Táctica Blindada': 'Armored Tactical Frigate',
  'Disruptores Iónicos Esmeralda': 'Emerald Ion Disruptors',
  'Equilibrio entre blindaje energético pesado y fuego sostenido en línea frontal.':
    'Balanced heavy energy armor and sustained front-line firepower.',
  'Destructor Nébula': 'Nebula Destroyer',
  'Artillería de Torpedos Fotónicos': 'Photon Torpedo Artillery',
  'Torpedos Fotónicos de Largo Alcance': 'Long-Range Photon Torpedoes',
  'Bombardeo a larga distancia ideal para demoler torretas y escudos estelares.':
    'Long-range bombardment ideal for demolishing turrets and stellar shields.',
  'Cruser Imperial': 'Imperial Cruser',
  'Acorazado Insignia Pesado': 'Heavy Flagship Dreadnought',
  'Baterías Pesadas de Antimateria & Misiles': 'Heavy Antimatter & Missile Batteries',
  'La nave más grande, más lenta, más fuerte y más letal de la flota.':
    'The largest, slowest, strongest, and deadliest ship in the fleet.',

  // Cruiser Special Powers
  'Cañón Singularidad Nova': 'Nova Singularity Cannon',
  'Descarga un pulso gravitacional de antimateria que inflige daño masivo en área a flotas y defensas enemigas.':
    'Discharges an antimatter gravitational pulse dealing massive area damage to enemy fleets and defenses.',
  '+260 Daño Explosivo en Área (Radio 260u)': '+260 Area Explosive Damage (260u Radius)',
  'Matriz Égida Cuántica': 'Quantum Aegis Matrix',
  'Despliega un campo cuántico regenerativo que restaura energía del casco y maximiza la maniobra de evasión.':
    'Deploys a regenerative quantum field restoring hull energy and maximizing evasion maneuverability.',
  '+35% Energía Restaurada · +35% Evasión por 10s': '+35% Restored Energy · +35% Evasion for 10s',
  'Sobrecarga Hiperespacial': 'Hyperspace Overdrive',
  'Sobrealimenta los núcleos de armas pesadas logrando puntería perfecta y cadencia letal.':
    'Supercharges heavy weapon cores achieving perfect accuracy and lethal fire rate.',
  '+65% Poder de Ataque · 100% Puntería por 12s': '+65% Attack Power · 100% Accuracy for 12s',

  // Defense Catalog
  'Cañón Lanzamisiles de Largo Alcance': 'Long-Range Missile Launcher Cannon',
  'Adherido al núcleo de la base. Dispara salvas de misiles guiados a gran distancia.':
    'Attached to the base core. Fires guided missile salvos at long range.',
  'Defensa Cinética Básica': 'Basic Kinetic Defense',
  'Torreta perimetral de fuego rápido contra cazas e interceptores cercanos.':
    'Rapid-fire perimeter turret against nearby fighters and interceptors.',
  'Torreta de Plasma Orbital': 'Orbital Plasma Turret',
  'Plataforma defensiva pesada desplegada alrededor de la base.':
    'Heavy defensive platform deployed around the base.',
  'Batería Iónica Adherida': 'Attached Ion Battery',
  'Cañón iónico pesado adherido a la estructura principal de la estación.':
    'Heavy ion cannon attached to the main station structure.',

  // Super Weapons Catalog
  'Lanzamisiles Orbital': 'Orbital Missile Launcher',
  'Lanzamisiles': 'Missile Launcher',
  'Torre de Congelación': 'Freezing Tower',
  'Congelación': 'Freezing',
  'Torre de Nanorreparación': 'Nano-Repair Tower',
  'Nanorreparación': 'Nano-Repair',
  'Destructor Lazer': 'Laser Destroyer',
  'Estructura vertical robusta con silos de misiles inteligentes que gira sobre su eje apuntando a enemigos en guerra. Lanza 24 misiles en 3 segundos uno detrás de otro (poder 225 en Nv.1) con descanso de 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).':
    'Robust vertical structure with smart missile silos that rotates on its axis aiming at war enemies. Fires 24 missiles in 3s one after another (225 power at Lv.1) with a 5s rest. Active for 2m and up to 10 uses (2m individual cooldown after use).',
  'Dispara ondas criogénicas cada 10 segundos que congelan hasta 10 naves enemigas en guerra por disparo (poder base 135 en Nv.1), volviéndolas un 30% más lentas en todo lo que hacen (incluyendo lo que disparan) durante 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).':
    'Fires cryogenic waves every 10s that freeze up to 10 war enemy ships per shot (135 base power at Lv.1), making them 30% slower in everything they do (including firing) for 5 seconds. Active for 2m and up to 10 uses (2m individual cooldown after use).',
  'Libera un enjambre de 7 nanobots lumínicos (tamaño 14) que reparan automáticamente la base 4.5 de vida por segundo en Nv.1 durante 10 segundos, vuelven a la torre y salen nuevamente cada 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).':
    'Releases a swarm of 7 luminous nanobots (size 14) that automatically repair the base by 4.5 life/sec at Lv.1 for 10s, return to the tower, and deploy again 5s after returning. Active for 2m and up to 10 uses (2m individual cooldown after use).',
  'Dispara un láser brillante continuo durante 4 segundos que se mueve de un lado a otro en el punto de disparo dañando hasta 15 naves en guerra cuando el láser las toca (poder 300 en Nv.1, dispara cada 10s después del primer disparo). Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).':
    'Fires a continuous bright laser for 4s that sweeps side-to-side at the firing point, damaging up to 15 war enemy ships touched by the beam (300 power at Lv.1, fires every 10s after the first shot). Active for 2m and up to 10 uses (2m individual cooldown after use).',

  // Common UI Headings & Buttons
  'Sistema de Arma': 'Weapon System',
  'Minería': 'Mining',
  'Seleccionar y Ubicar': 'Select & Place',
  'Cerrar': 'Close',
  'Cerrar ✕': 'Close ✕',
  'Cancelar': 'Cancel',
  'Confirmar': 'Confirm',
  'Comprar': 'Buy',
  'Vender': 'Sell',
  'Mejorar': 'Upgrade',
  'Activar': 'Activate',
  'Desactivar': 'Deactivate',
  'Todos': 'All',
  'Todas': 'All',
  'Naves': 'Ships',
  'Defensas': 'Defenses',
  'Super Armas': 'Super Weapons',
  'Sala de Comercio': 'Trading Room',
  'Comercio': 'Trading',
  'Historial': 'History',
  'Mensajería': 'Messages',
  'Guerra y Aliados': 'War & Allies',
  'Alianzas y Clanes': 'Alliances & Clans',
  'Alianzas': 'Alliances',
  'Clanes': 'Clans',
  'Acomodar [X]': 'Arrange [X]',
  'Diplomacia': 'Diplomacy',
  'Configuración': 'Settings',
  'DESHABILITADO (Por defecto)': 'DISABLED (Default)',
  'Desactivar Uso Automático': 'Disable Automatic Use',
  'Habilitar Uso Automático al Azar': 'Enable Random Automatic Use',
  '⚡ Uso Automático al Azar de Super Armas de Defensa':
    '⚡ Random Automatic Defense Super Weapons',
  'Cantidad de veces que la base puede activarla automáticamente:':
    'Number of times the base can activate it automatically:',
  'Personalizar:': 'Custom:',
  'Configurar cuáles Super Armas se activan automáticamente por la base y cuáles no:':
    'Configure which Super Weapons are automatically activated by the base and which are not:',
  'Auto: SÍ': 'Auto: YES',
  'Auto: NO': 'Auto: NO',
  'NAVE "BLESS 2" · PREMIOS DE RANKING (CADA 24H)': 'SHIP "BLESS 2" · RANKING REWARDS (EVERY 24H)',
  'CUBIERTA PLASMA BLESS · ANTI-ATAQUES': 'BLESS PLASMA SHIELD · ANTI-ATTACK',
  'RECUPERACIÓN EN CURSO (1 HORA)': 'RECOVERY IN PROGRESS (1 HOUR)',
  'DESTRUIDA · RECONSTRUIR: 100,000 BLOCK (3D)': 'DESTROYED · REBUILD: 100,000 BLOCK (3D)',
  'CARGANDO PROPULSORES (2S)': 'CHARGING THRUSTERS (2S)',
  'IMPULSO DE ESCAPE · VEL 550': 'ESCAPE BOOST · SPD 550',
  '5 PROPULSORES · VEL 700': '5 THRUSTERS · SPD 700',
  'ENEMIGA DE TODOS · TREGUA ENTRE BASES': 'ENEMY OF ALL · BASE TRUCE ACTIVE',
  'SONDA BLESS · REGRESANDO (225 U/S)': 'BLESS PROBE · RETURNING (225 U/S)',
  'BLESS 2 · REGRESANDO (500 U/S)': 'BLESS 2 · RETURNING (500 U/S)',
};

// High-priority substring / pattern replacements for composite UI & Canvas strings
const UI_SUBSTRING_REPLACEMENTS: Array<[RegExp, string]> = [
  [/Comando de Base Estelar/gi, 'Star Base Command'],
  [/Hangar de Flotas/gi, 'Fleet Hangar'],
  [/Astillero Espacial/gi, 'Space Shipyard'],
  [/Alianzas y Clanes/gi, 'Alliances & Clans'],
  [/Diplomacia y Alianzas/gi, 'Diplomacy & Alliances'],
  [/Mapa Galáctico/gi, 'Galactic Map'],
  [/Mapa de 240 Bases/gi, '240-Base Map'],
  [/Mapa 240 Bases/gi, '240-Base Map'],
  [/Mapa de 200 Bases/gi, '240-Base Map'],
  [/Mapa 200 Bases/gi, '240-Base Map'],
  [/Historial de Eventos/gi, 'Event History'],
  [/Guerra y Aliados/gi, 'War & Allies'],
  [/Mensajería Directa/gi, 'Direct Messaging'],
  [/Ranking Galáctico/gi, 'Galactic Ranking'],
  [/Sala de Comercio/gi, 'Trading Room'],
  [/Super Armas de la Base/gi, 'Base Super Weapons'],
  [/Super Armas/gi, 'Super Weapons'],
  [/Super Arma/gi, 'Super Weapon'],
  [/Base Estelar/gi, 'Star Base'],
  [/Bases Estelares/gi, 'Star Bases'],
  [/Recolector Cristalino/gi, 'Crystal Harvester'],
  [/Interceptor Vanguardia/gi, 'Vanguard Interceptor'],
  [/Caza Solar Áureo/gi, 'Golden Solar Fighter'],
  [/Fragata Esmeralda/gi, 'Emerald Frigate'],
  [/Destructor Nébula/gi, 'Nebula Destroyer'],
  [/Cruser Imperial/gi, 'Imperial Cruser'],
  [/Cañón Lanzamisiles de Largo Alcance/gi, 'Long-Range Missile Launcher Cannon'],
  [/Defensa Cinética Básica/gi, 'Basic Kinetic Defense'],
  [/Torreta de Plasma Orbital/gi, 'Orbital Plasma Turret'],
  [/Batería Iónica Adherida/gi, 'Attached Ion Battery'],
  [/Lanzamisiles Orbital/gi, 'Orbital Missile Launcher'],
  [/Torre de Congelación/gi, 'Freezing Tower'],
  [/Torre de Nanorreparación/gi, 'Nano-Repair Tower'],
  [/Destructor Lazer/gi, 'Laser Destroyer'],
  [/Cañón Singularidad Nova/gi, 'Nova Singularity Cannon'],
  [/Matriz Égida Cuántica/gi, 'Quantum Aegis Matrix'],
  [/Sobrecarga Hiperespacial/gi, 'Hyperspace Overdrive'],
  [/Seleccionar y Ubicar Defensas en el Rango/gi, 'Select & Place Defenses in Range'],
  [/Seleccionar y Ubicar/gi, 'Select & Place'],
  [/Instalar Rápido/gi, 'Quick Install'],
  [/Distancia Perimetral:/gi, 'Perimeter Distance:'],
  [/Armas de Defensa en Construcción/gi, 'Defense Weapons Under Construction'],
  [/Defensas Instaladas en tu Base/gi, 'Defenses Installed on Your Base'],
  [/Selecciona una para moverla o subirla de nivel/gi, 'Select one to move or upgrade'],
  [/Mejorando a Nv/gi, 'Upgrading to Lv'],
  [/Subir a Nv/gi, 'Upgrade to Lv'],
  [/Subir a Nivel/gi, 'Upgrade to Level'],
  [/Mejorar a Nivel/gi, 'Upgrade to Level'],
  [/Naves en Construcción en el Astillero/gi, 'Ships Under Construction in Shipyard'],
  [/Se desplegarán al completar/gi, 'Will deploy upon completion'],
  [/Despliegue en/gi, 'Deploy in'],
  [/6 Especies de Naves y sus Sistemas de Armas/gi, '6 Ship Species & Their Weapon Systems'],
  [/1 Recolectora \+ 5 de Guerra incluyendo Cruser/gi, '1 Harvester + 5 Warships including Cruser'],
  [/Energía\/Vida:/gi, 'Energy/Life:'],
  [/Recolecta Nv 1:/gi, 'Harvest Lv 1:'],
  [/Poder:/gi, 'Power:'],
  [/Alcance:/gi, 'Range:'],
  [/Vida:/gi, 'Life:'],
  [/Construcción:/gi, 'Build:'],
  [/Vel Nv 1:/gi, 'Spd Lv 1:'],
  [/Punt:/gi, 'Acc:'],
  [/Tamaño/gi, 'Size'],
  [/Sistema de Arma/gi, 'Weapon System'],
  [/Construir \(/gi, 'Build ('],
  [/Armamentos de Defensa de Base Estelar/gi, 'Star Base Defense Armaments'],
  [/Rango Actual Nv/gi, 'Current Range Lv'],
  [/Ubicación: Núcleo o Rango/gi, 'Location: Core or Range'],
  [/Ubicación: Rango a/gi, 'Location: Range at'],
  [/Ángulo:/gi, 'Angle:'],
  [/HABILITADO \(/gi, 'ENABLED ('],
  [/veces restantes\)/gi, 'times remaining)'],
  [/veces configuradas/gi, 'configured times'],
  [/Restantes:/gi, 'Remaining:'],
  [/En base:/gi, 'In base:'],
  [/Usos:/gi, 'Uses:'],
  [/Enfriamiento:/gi, 'Cooldown:'],
  [/· Lista\b/gi, '· Ready'],
  [/Super Armas actualmente en tu Base/gi, 'Super Weapons currently in your Base'],
  [/Selección individual para uso automático:/gi, 'Individual selection for automatic use:'],
  [/RECUPERANDO/g, 'RECOVERING'],
  [/CRISTAL\b/g, 'CRYSTAL'],
  [/Cristal\b/g, 'Crystal'],
  [/CAMPO MAGNÉTICO TREGUA/g, 'TRUCE MAGNETIC FIELD'],
  [/RANGO DEFENSAS NV/g, 'DEFENSE RANGE LV'],
  [/MÁX\b/g, 'MAX'],
  [/Máx\b/g, 'Max'],
  [/\[RECONSTRUYENDO\]/g, '[REBUILDING]'],
  [/\[DESTRUIDA\]/g, '[DESTROYED]'],
  [/\(TU BASE\)/g, '(YOUR BASE)'],
  [/\(ALIADO\)/g, '(ALLY)'],
  [/SIN RECLAMAR/g, 'UNCLAIMED'],
  [/DISTANCIA A TU BASE:/g, 'DISTANCE TO YOUR BASE:'],
  [/ESFERA DE PODER LUMÍNICO · TITANUS EMERGE EN/g, 'LUMINOUS POWER SPHERE · TITANUS EMERGES IN'],
  [/SUPER NAVE TITANUS Nv\./g, 'SUPER SHIP TITANUS Lv.'],
  [/CAÑÓN GRANDE DESTRUIDO/g, 'BIG CANNON DESTROYED'],
  [/CAÑÓN GRANDE:/g, 'BIG CANNON:'],
  [/BOTÍN:/g, 'LOOT:'],
  [/NAVE DE INTERCAMBIOS "BLESS"/g, 'EXCHANGE SHIP "BLESS"'],
  [/PARADA/g, 'STOP'],
  [/DETENIDA/g, 'STOPPED'],
  [/CLICK PARA INTERCAMBIAR CRISTAL/g, 'CLICK TO EXCHANGE CRYSTAL'],
  [/2 PROPULSORES A 200 U\/S · PARTIENDO/g, '2 THRUSTERS AT 200 U/S · DEPARTING'],
  [/TRASLADÁNDOSE A 130 U\/S · PRÓXIMA PARADA EN/g, 'MOVING AT 130 U/S · NEXT STOP IN'],
  [/ENTREGA BLESS:/g, 'BLESS DELIVERY:'],
  [/REGALO BLESS 2:/g, 'BLESS 2 GIFT:'],
  [/CONGELADA -30%/g, 'FROZEN -30%'],
  [/⚡ EMERGIENDO/g, '⚡ EMERGING'],
  [/Vigilar /g, 'Patrol '],
  [/Naves y Defensas Destruidas/gi, 'Ships & Defenses Destroyed'],
  [/Naves Destruidas/gi, 'Ships Destroyed'],
  [/Defensas Destruidas/gi, 'Defenses Destroyed'],
  [/Batallas Ganadas/gi, 'Battles Won'],
  [/Órdenes de Venta/gi, 'Sell Orders'],
  [/Orden de Venta/gi, 'Sell Order'],
  [/Colocar Orden/gi, 'Place Order'],
  [/Cancelar Orden/gi, 'Cancel Order'],
  [/Precio más Económico/gi, 'Lowest Price'],
  [/Más Económico/gi, 'Lowest Price'],
  [/Historial del Mercado/gi, 'Market History'],
  [/Gráfico del Mercado/gi, 'Market Chart'],
  [/Miembros de la Alianza/gi, 'Alliance Members'],
  [/Enemigos en Guerra/gi, 'Enemies at War'],
  [/Neutrales/gi, 'Neutrals'],
  [/Declarar Guerra/gi, 'Declare War'],
  [/Solicitar Alianza/gi, 'Request Alliance'],
  [/En Guerra/gi, 'At War'],
  [/Aliado/gi, 'Ally'],
  [/Aliados/gi, 'Allies'],
  [/Vacante/gi, 'Vacant'],
  [/Nivel /gi, 'Level '],
  [/\bNV\./g, 'LV.'],
  [/\bNv\./g, 'Lv.'],
  [/\bNv /g, 'Lv '],
];

const UI_TEXT_EN_CACHE = new Map<string, string>();
const MAX_UI_CACHE_SIZE = 4000;

// Quick check if a string looks like pure numbers/symbols/coordinates that don't need translation
function isNonAlphabeticText(trimmed: string): boolean {
  return !/[a-zA-ZáéíóúñüÁÉÍÓÚÑÜ]/.test(trimmed);
}

export function translateUiTextToEnglish(rawText: string): string {
  if (!rawText) return rawText;
  const trimmed = rawText.trim();
  if (!trimmed || isNonAlphabeticText(trimmed)) {
    return rawText;
  }

  const cached = UI_TEXT_EN_CACHE.get(rawText);
  if (cached !== undefined) {
    return cached;
  }

  const leadingWsMatch = rawText.match(/^\s*/);
  const trailingWsMatch = rawText.match(/\s*$/);
  const leadingWs = leadingWsMatch ? leadingWsMatch[0] : '';
  const trailingWs = trailingWsMatch ? trailingWsMatch[0] : '';

  // 1. Check exact dictionary match first
  if (EXACT_UI_ES_TO_EN[trimmed]) {
    const exactOut = `${leadingWs}${EXACT_UI_ES_TO_EN[trimmed]}${trailingWs}`;
    if (UI_TEXT_EN_CACHE.size >= MAX_UI_CACHE_SIZE) UI_TEXT_EN_CACHE.clear();
    UI_TEXT_EN_CACHE.set(rawText, exactOut);
    return exactOut;
  }

  // 2. Apply high-priority UI & Canvas pattern replacements
  let working = trimmed;
  for (const [pattern, replacement] of UI_SUBSTRING_REPLACEMENTS) {
    working = working.replace(pattern, replacement);
  }

  // 3. Pass through the expanded phrase & word morphological translator for any remaining Spanish words
  working = translateChatMessageText(working, 'en').translatedText;

  const finalOut = `${leadingWs}${working}${trailingWs}`;
  if (UI_TEXT_EN_CACHE.size >= MAX_UI_CACHE_SIZE) {
    UI_TEXT_EN_CACHE.clear();
  }
  UI_TEXT_EN_CACHE.set(rawText, finalOut);
  return finalOut;
}

let canvasHookInstalled = false;

export function installCanvasEnglishTranslatorHook(): void {
  if (canvasHookInstalled || typeof window === 'undefined' || typeof CanvasRenderingContext2D === 'undefined') {
    return;
  }
  canvasHookInstalled = true;

  const proto = CanvasRenderingContext2D.prototype;
  const origFillText = proto.fillText;
  const origStrokeText = proto.strokeText;
  const origMeasureText = proto.measureText;

  proto.fillText = function (text: string, x: number, y: number, maxWidth?: number) {
    const outText =
      currentActiveGameLanguage === 'en' && typeof text === 'string'
        ? translateUiTextToEnglish(text)
        : text;
    if (typeof maxWidth === 'number') {
      return origFillText.call(this, outText, x, y, maxWidth);
    }
    return origFillText.call(this, outText, x, y);
  };

  proto.strokeText = function (text: string, x: number, y: number, maxWidth?: number) {
    const outText =
      currentActiveGameLanguage === 'en' && typeof text === 'string'
        ? translateUiTextToEnglish(text)
        : text;
    if (typeof maxWidth === 'number') {
      return origStrokeText.call(this, outText, x, y, maxWidth);
    }
    return origStrokeText.call(this, outText, x, y);
  };

  proto.measureText = function (text: string) {
    const outText =
      currentActiveGameLanguage === 'en' && typeof text === 'string'
        ? translateUiTextToEnglish(text)
        : text;
    return origMeasureText.call(this, outText);
  };
}

interface TrackedTextNode extends Text {
  __origEsText?: string;
  __lastEnText?: string;
}

interface TrackedElement extends HTMLElement {
  __origPlaceholderEs?: string;
  __lastPlaceholderEn?: string;
  __origTitleEs?: string;
  __lastTitleEn?: string;
}

export function syncElementLanguageTree(root: HTMLElement | null, lang: GameLanguage): void {
  if (!root || typeof document === 'undefined') return;
  setCurrentGameLanguage(lang);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let current: Node | null = walker.currentNode;

  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      const textNode = current as TrackedTextNode;
      const parentTag = textNode.parentElement?.tagName;
      if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE') {
        const curVal = textNode.nodeValue || '';
        if (lang === 'en') {
          if (curVal && curVal !== textNode.__lastEnText) {
            textNode.__origEsText = curVal;
            const translated = translateUiTextToEnglish(curVal);
            textNode.__lastEnText = translated;
            if (translated !== curVal) {
              textNode.nodeValue = translated;
            }
          }
        } else {
          if (
            textNode.__origEsText !== undefined &&
            curVal === textNode.__lastEnText &&
            curVal !== textNode.__origEsText
          ) {
            textNode.nodeValue = textNode.__origEsText;
          }
        }
      }
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      const el = current as TrackedElement;
      const placeholder = el.getAttribute('placeholder');
      if (placeholder) {
        if (lang === 'en') {
          if (placeholder !== el.__lastPlaceholderEn) {
            el.__origPlaceholderEs = placeholder;
            const tr = translateUiTextToEnglish(placeholder);
            el.__lastPlaceholderEn = tr;
            if (tr !== placeholder) {
              el.setAttribute('placeholder', tr);
            }
          }
        } else if (
          el.__origPlaceholderEs !== undefined &&
          placeholder === el.__lastPlaceholderEn &&
          placeholder !== el.__origPlaceholderEs
        ) {
          el.setAttribute('placeholder', el.__origPlaceholderEs);
        }
      }

      const titleAttr = el.getAttribute('title');
      if (titleAttr) {
        if (lang === 'en') {
          if (titleAttr !== el.__lastTitleEn) {
            el.__origTitleEs = titleAttr;
            const tr = translateUiTextToEnglish(titleAttr);
            el.__lastTitleEn = tr;
            if (tr !== titleAttr) {
              el.setAttribute('title', tr);
            }
          }
        } else if (
          el.__origTitleEs !== undefined &&
          titleAttr === el.__lastTitleEn &&
          titleAttr !== el.__origTitleEs
        ) {
          el.setAttribute('title', el.__origTitleEs);
        }
      }
    }
    current = walker.nextNode();
  }
}
