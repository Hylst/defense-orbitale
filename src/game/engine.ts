import { audio } from './audio';

export const W = 1000;
export const H = 700;
export const GROUND_Y = H - 70;

export type GamePhase = 'menu' | 'shop' | 'playing' | 'waveEnd' | 'gameOver';
export type EnemyType = 'normal' | 'smart' | 'heavy' | 'cluster' | 'emp';
export type PowerUpType = 'smartbomb' | 'rapidfire' | 'repair' | 'nuke';

export interface LevelConfig {
  number: number;
  name: string;
  skyTheme: { color1: string; color2: string; color3: string; nebula: string };
  missileCount: number;
  spawnRate: number;
  enemySpeed: number;
  typeDistribution: Record<EnemyType, number>;
  satelliteChance: number;
  waveIntro?: string;
}

export const LEVELS: LevelConfig[] = [
  {
    number: 1, name: "Alerte Préliminaire",
    skyTheme: { color1: '#020617', color2: '#0b1030', color3: '#1e1040', nebula: 'rgba(56,189,248,0.12)' },
    missileCount: 12, spawnRate: 1.5, enemySpeed: 55,
    typeDistribution: { normal: 1, smart: 0, heavy: 0, cluster: 0, emp: 0 }, satelliteChance: 0.08,
    waveIntro: "Premiers missiles repérés."
  },
  {
    number: 2, name: "Escadrons Véloces",
    skyTheme: { color1: '#050b14', color2: '#102a43', color3: '#243b55', nebula: 'rgba(34,211,238,0.15)' },
    missileCount: 18, spawnRate: 1.15, enemySpeed: 80,
    typeDistribution: { normal: 0.8, smart: 0.2, heavy: 0, cluster: 0, emp: 0 }, satelliteChance: 0.15,
    waveIntro: "Des tirs intelligents slaloment."
  },
  {
    number: 3, name: "Frappe Lourde",
    skyTheme: { color1: '#140d26', color2: '#281545', color3: '#431966', nebula: 'rgba(232,121,249,0.15)' },
    missileCount: 25, spawnRate: 1.0, enemySpeed: 95,
    typeDistribution: { normal: 0.55, smart: 0.25, heavy: 0.2, cluster: 0, emp: 0 }, satelliteChance: 0.2,
    waveIntro: "Lourdes ogives détectées."
  },
  {
    number: 4, name: "Tactique MIRV",
    skyTheme: { color1: '#061417', color2: '#0b3036', color3: '#114a4c', nebula: 'rgba(52,211,153,0.15)' },
    missileCount: 32, spawnRate: 0.85, enemySpeed: 110,
    typeDistribution: { normal: 0.5, smart: 0.25, heavy: 0.1, cluster: 0.15, emp: 0 }, satelliteChance: 0.28,
    waveIntro: "Clusters destructeurs en approche."
  },
  {
    number: 5, name: "Menace Cybernétique",
    skyTheme: { color1: '#1a0910', color2: '#3b1222', color3: '#611633', nebula: 'rgba(251,113,133,0.18)' },
    missileCount: 42, spawnRate: 0.7, enemySpeed: 125,
    typeDistribution: { normal: 0.35, smart: 0.3, heavy: 0.15, cluster: 0.15, emp: 0.05 }, satelliteChance: 0.35,
    waveIntro: "EMP repérés : protégez vos bases."
  },
  {
    number: 6, name: "Pluie Météoritique",
    skyTheme: { color1: '#170c05', color2: '#381a0b', color3: '#592510', nebula: 'rgba(251,146,60,0.18)' },
    missileCount: 55, spawnRate: 0.58, enemySpeed: 145,
    typeDistribution: { normal: 0.3, smart: 0.3, heavy: 0.2, cluster: 0.15, emp: 0.05 }, satelliteChance: 0.42,
    waveIntro: "Densité hostile maximale."
  },
  {
    number: 7, name: "Guerre Totale",
    skyTheme: { color1: '#1c0512', color2: '#4a0e2e', color3: '#7a1346', nebula: 'rgba(244,63,94,0.2)' },
    missileCount: 70, spawnRate: 0.48, enemySpeed: 165,
    typeDistribution: { normal: 0.2, smart: 0.25, heavy: 0.2, cluster: 0.2, emp: 0.15 }, satelliteChance: 0.5,
    waveIntro: "Tous les vecteurs d'attaque actifs."
  },
  {
    number: 8, name: "Armageddon Final",
    skyTheme: { color1: '#260404', color2: '#5e0c0c', color3: '#991111', nebula: 'rgba(239,68,68,0.25)' },
    missileCount: 90, spawnRate: 0.38, enemySpeed: 185,
    typeDistribution: { normal: 0.1, smart: 0.25, heavy: 0.25, cluster: 0.2, emp: 0.2 }, satelliteChance: 0.6,
    waveIntro: "FIN IMMINENTE."
  }
];

export interface PlayerUpgrades {
  explosionRadiusLevel: number;
  missileSpeedLevel: number;
  maxAmmoLevel: number;
  cityShields: boolean[];
}

export interface City { x: number; alive: boolean; shield: boolean; }
export interface Battery { x: number; maxAmmo: number; ammo: number; alive: boolean; disabledUntil: number; }

export interface HudState {
  phase: GamePhase;
  score: number;
  credits: number;
  highScore: number;
  level: LevelConfig;
  multiplier: number;
  cities: City[];
  ammo: number[];
  upgrades: PlayerUpgrades;
  waveBonus: { cityBonus: number; ammoBonus: number; creditsBonus: number } | null;
  combo: number;
  comboTimer: number;
  rapidFireUntil: number;
}

interface EnemyMissile {
  x: number; y: number;
  sx: number; sy: number;
  tx: number; ty: number;
  vx: number; vy: number;
  speed: number;
  type: EnemyType;
  canSplit: boolean;
  wobble: number;
  dead: boolean;
}

interface Satellite {
  x: number; y: number;
  vx: number;
  carryingPowerUp: boolean;
  dead: boolean;
}

interface PlayerMissile {
  x: number; y: number;
  sx: number; sy: number;
  tx: number; ty: number;
  vx: number; vy: number;
  dead: boolean;
}

interface Explosion {
  x: number; y: number;
  r: number; maxR: number;
  growing: boolean;
  fromPlayer: boolean;
  shockwaveR: number;
  dead: boolean;
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  color: string; size: number;
  glow?: boolean;
}

interface PowerUp {
  x: number; y: number;
  vy: number;
  type: PowerUpType;
  life: number;
  dead: boolean;
}

interface FloatingText { x: number; y: number; vy: number; text: string; life: number; color: string; fontSize?: number; }
interface Meteor { x: number; y: number; vx: number; vy: number; len: number; life: number; }

const BASE_PLAYER_SPEED = 650;
const BASE_EXPLOSION_MAX_R = 54;
const EXPLOSION_GROW = 170;
const EXPLOSION_SHRINK = 125;
const COMBO_TIMEOUT = 2.2;

export class MissileCommandGame {
  phase: GamePhase = 'menu';
  score = 0;
  credits = 0;
  highScore = 0;

  currentLevelIdx = 0;
  level: LevelConfig = LEVELS[0];
  multiplier = 1;

  upgrades: PlayerUpgrades = {
    explosionRadiusLevel: 0,
    missileSpeedLevel: 0,
    maxAmmoLevel: 0,
    cityShields: [false, false, false, false, false, false],
  };

  cities: City[] = [];
  batteries: Battery[] = [];
  enemies: EnemyMissile[] = [];
  satellites: Satellite[] = [];
  playerMissiles: PlayerMissile[] = [];
  explosions: Explosion[] = [];
  particles: Particle[] = [];
  texts: FloatingText[] = [];
  powerUps: PowerUp[] = [];
  meteors: Meteor[] = [];

  private toSpawn = 0;
  private spawnTimer = 0;
  private satelliteTimer = 0;
  private waveEndTimer = 0;
  private nextBonusCityAt = 10000;
  private combo = 0;
  private comboTimer = 0;
  private rapidFireUntil = 0;
  private nukeReady = false;
  private nukeCount = 0;
  private totalTime = 0;
  private alarmPlayedForLevel = 0;

  mouseX = W / 2;
  mouseY = H / 2;

  private shake = 0;
  private stars: { x: number; y: number; s: number; tw: number; layer: number }[] = [];
  private bgOffset = 0;

  onHudChange: ((h: HudState) => void) | null = null;
  waveBonusInfo: { cityBonus: number; ammoBonus: number; creditsBonus: number } | null = null;

  constructor() {
    this.highScore = Number(localStorage.getItem('mc-highscore') || 0);
    for (let i = 0; i < 170; i++) {
      this.stars.push({
        x: Math.random() * W,
        y: Math.random() * (GROUND_Y - 40),
        s: Math.random() * 1.8 + 0.3,
        tw: Math.random() * Math.PI * 2,
        layer: Math.floor(Math.random() * 3) + 1,
      });
    }
    this.setupGround();
  }

  private setupGround() {
    const maxAmmo = 10 + this.upgrades.maxAmmoLevel * 2;
    this.batteries = [
      { x: 80, maxAmmo, ammo: maxAmmo, alive: true, disabledUntil: 0 },
      { x: W / 2, maxAmmo, ammo: maxAmmo, alive: true, disabledUntil: 0 },
      { x: W - 80, maxAmmo, ammo: maxAmmo, alive: true, disabledUntil: 0 },
    ];
    const cityXs = [190, 300, 410, W - 410, W - 300, W - 190];
    this.cities = cityXs.map((x, i) => ({ x, alive: true, shield: this.upgrades.cityShields[i] }));
  }

  startGame() {
    this.score = 0;
    this.credits = 150;
    this.currentLevelIdx = 0;
    this.nextBonusCityAt = 10000;
    this.combo = 0;
    this.comboTimer = 0;
    this.rapidFireUntil = 0;
    this.nukeReady = false;
    this.nukeCount = 0;
    this.upgrades = {
      explosionRadiusLevel: 0,
      missileSpeedLevel: 0,
      maxAmmoLevel: 0,
      cityShields: [false, false, false, false, false, false],
    };
    this.setupGround();
    this.startLevel(0);
  }

  startLevel(idx: number) {
    this.currentLevelIdx = idx;
    const base = LEVELS[idx] || LEVELS[LEVELS.length - 1];
    const extra = Math.max(0, idx - LEVELS.length + 1);
    this.level = {
      ...base,
      number: idx + 1,
      name: idx < LEVELS.length ? base.name : `Secteur ${idx + 1} - Protocole Survie`,
      missileCount: base.missileCount + extra * 15,
      enemySpeed: base.enemySpeed + extra * 12,
      spawnRate: Math.max(0.18, base.spawnRate - extra * 0.04),
      satelliteChance: Math.min(0.85, base.satelliteChance + extra * 0.05),
    };
    this.multiplier = idx + 1;
    this.phase = 'playing';
    this.toSpawn = this.level.missileCount;
    this.spawnTimer = 1.2;
    this.satelliteTimer = Math.random() * 3 + 2;
    this.alarmPlayedForLevel = idx;

    this.enemies = [];
    this.satellites = [];
    this.playerMissiles = [];
    this.explosions = [];
    this.particles = [];
    this.powerUps = [];
    this.texts = [];

    const maxAmmo = 10 + this.upgrades.maxAmmoLevel * 2;
    for (const b of this.batteries) {
      if (b.alive) {
        b.maxAmmo = maxAmmo;
        b.ammo = Math.max(b.ammo + Math.floor(maxAmmo / 3), maxAmmo);
      }
      b.disabledUntil = 0;
    }
    this.cities.forEach((c, i) => { c.shield = this.upgrades.cityShields[i]; });

    this.waveBonusInfo = null;
    if (this.level.waveIntro) {
      this.texts.push({ x: W / 2, y: H / 2 - 80, vy: -20, text: this.level.waveIntro, life: 2.5, color: '#f43f5e', fontSize: 24 });
    }
    audio.playAlarm();
    this.emitHud();
  }

  buyUpgrade(type: 'radius' | 'speed' | 'ammo') {
    const cost = this.getUpgradeCost(type);
    if (this.credits >= cost) {
      this.credits -= cost;
      if (type === 'radius') this.upgrades.explosionRadiusLevel++;
      else if (type === 'speed') this.upgrades.missileSpeedLevel++;
      else if (type === 'ammo') {
        this.upgrades.maxAmmoLevel++;
        const newMax = 10 + this.upgrades.maxAmmoLevel * 2;
        this.batteries.forEach(b => { if (b.alive) { b.ammo += 2; b.maxAmmo = newMax; } });
      }
      audio.playUpgrade();
      this.emitHud();
    }
  }

  buyShield(cityIdx: number) {
    const cost = 150;
    if (this.credits >= cost && !this.upgrades.cityShields[cityIdx] && this.cities[cityIdx]?.alive) {
      this.credits -= cost;
      this.upgrades.cityShields[cityIdx] = true;
      this.cities[cityIdx].shield = true;
      audio.playUpgrade();
      this.emitHud();
    }
  }

  buyRebuildCity(cityIdx: number) {
    const cost = 300;
    if (this.credits >= cost && !this.cities[cityIdx]?.alive) {
      this.credits -= cost;
      this.cities[cityIdx].alive = true;
      this.cities[cityIdx].shield = false;
      this.upgrades.cityShields[cityIdx] = false;
      audio.playUpgrade();
      this.emitHud();
    }
  }

  getUpgradeCost(type: 'radius' | 'speed' | 'ammo'): number {
    const lvl = type === 'radius' ? this.upgrades.explosionRadiusLevel :
                type === 'speed' ? this.upgrades.missileSpeedLevel : this.upgrades.maxAmmoLevel;
    return 100 + lvl * 100;
  }

  fireAt(x: number, y: number) {
    if (this.phase !== 'playing') return;
    if (y > GROUND_Y - 30) y = GROUND_Y - 30;

    if (this.nukeReady) {
      this.triggerNuke();
      return;
    }

    let best: Battery | null = null;
    let bestD = Infinity;
    for (const b of this.batteries) {
      if (!b.alive || b.ammo <= 0 || this.totalTime < b.disabledUntil) continue;
      const d = Math.abs(b.x - x);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (!best) {
      audio.playClick();
      return;
    }
    this.launchPlayerMissile(best, x, y);
  }

  fireFromBattery(idx: number) {
    if (this.phase !== 'playing') return;
    const b = this.batteries[idx];
    if (!b || !b.alive || b.ammo <= 0 || this.totalTime < b.disabledUntil) {
      audio.playClick();
      return;
    }
    const x = this.mouseX, y = Math.min(this.mouseY, GROUND_Y - 30);
    this.launchPlayerMissile(b, x, y);
  }

  private launchPlayerMissile(b: Battery, tx: number, ty: number) {
    const rapid = this.totalTime < this.rapidFireUntil;
    if (!rapid) b.ammo--;
    audio.playShoot();

    const sx = b.x, sy = GROUND_Y - 22;
    const dx = tx - sx, dy = ty - sy;
    const len = Math.hypot(dx, dy) || 1;
    const speed = BASE_PLAYER_SPEED * (1 + this.upgrades.missileSpeedLevel * 0.25);

    this.playerMissiles.push({
      x: sx, y: sy, sx, sy, tx, ty,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      dead: false,
    });
    this.emitHud();
  }

  private pickEnemyType(): EnemyType {
    const dist = this.level.typeDistribution;
    const r = Math.random();
    let acc = 0;
    for (const type of Object.keys(dist) as EnemyType[]) {
      acc += dist[type];
      if (r <= acc) return type;
    }
    return 'normal';
  }

  private groundTargets() {
    const t: { x: number; y: number }[] = [];
    for (const c of this.cities) if (c.alive) t.push({ x: c.x, y: GROUND_Y });
    for (const b of this.batteries) if (b.alive) t.push({ x: b.x, y: GROUND_Y });
    if (t.length === 0) t.push({ x: W / 2, y: GROUND_Y });
    return t;
  }

  private spawnEnemy(fromX?: number, fromY?: number, forcedType?: EnemyType) {
    const targets = this.groundTargets();
    const target = targets[Math.floor(Math.random() * targets.length)];
    const sx = fromX ?? Math.random() * (W - 40) + 20;
    const sy = fromY ?? -15;
    const type = forcedType ?? this.pickEnemyType();
    let speed = this.level.enemySpeed * (0.85 + Math.random() * 0.3);
    if (type === 'heavy') speed *= 0.75;
    if (type === 'emp') speed *= 0.9;
    if (type === 'cluster') speed *= 1.05;
    const dx = target.x - sx, dy = target.y - sy;
    const len = Math.hypot(dx, dy) || 1;

    this.enemies.push({
      x: sx, y: sy, sx, sy, tx: target.x, ty: target.y,
      vx: (dx / len) * speed, vy: (dy / len) * speed,
      speed, type,
      canSplit: type === 'cluster',
      wobble: Math.random() * Math.PI * 2,
      dead: false,
    });
  }

  private spawnSatellite() {
    const fromLeft = Math.random() < 0.5;
    const y = Math.random() * 110 + 40;
    const speed = 120 + Math.random() * 70;
    audio.playSatelliteSpawn();
    this.satellites.push({
      x: fromLeft ? -30 : W + 30, y,
      vx: fromLeft ? speed : -speed,
      carryingPowerUp: Math.random() < 0.35,
      dead: false,
    });
  }

  private spawnPowerUp(x: number, y: number) {
    const types: PowerUpType[] = ['smartbomb', 'rapidfire', 'repair', 'nuke'];
    const type = types[Math.floor(Math.random() * types.length)];
    this.powerUps.push({ x, y, vy: 25 + Math.random() * 20, type, life: 10, dead: false });
  }

  private triggerNuke() {
    if (this.nukeCount <= 0) return;
    this.nukeCount--;
    if (this.nukeCount <= 0) this.nukeReady = false;
    audio.playSmartBomb();
    this.shake = 2.5;
    // Destroy all enemies with massive explosion
    for (const e of this.enemies) {
      e.dead = true;
      const pts = 50 * this.multiplier;
      this.score += pts;
      this.spawnExplosion(e.x, e.y, true);
    }
    this.enemies = [];
    this.texts.push({ x: W / 2, y: H / 2, vy: -20, text: 'BOMBE Nucléaire Déclenchée !', life: 2.5, color: '#facc15', fontSize: 26 });
  }

  update(dt: number) {
    if (this.phase === 'menu' || this.phase === 'shop' || this.phase === 'gameOver') {
      this.updateFx(dt);
      return;
    }
    if (this.phase === 'waveEnd') {
      this.updateFx(dt);
      this.waveEndTimer -= dt;
      if (this.waveEndTimer <= 0) {
        this.phase = 'shop';
        this.emitHud();
      }
      return;
    }

    this.totalTime += dt;

    // Spawn enemies
    if (this.toSpawn > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const burst = Math.random() < 0.3 ? Math.min(this.toSpawn, 2 + Math.floor(Math.random() * 2)) : 1;
        for (let i = 0; i < burst && this.toSpawn > 0; i++) {
          this.spawnEnemy();
          this.toSpawn--;
        }
        this.spawnTimer = this.level.spawnRate * (0.55 + Math.random() * 0.9);
      }
    }

    // Spawn satellites
    this.satelliteTimer -= dt;
    if (this.satelliteTimer <= 0 && Math.random() < this.level.satelliteChance) {
      this.spawnSatellite();
      this.satelliteTimer = Math.random() * 12 + 6;
    }

    // Power-ups gravity and collect
    for (const p of this.powerUps) {
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.y > GROUND_Y - 5) p.dead = true;
    }
    this.powerUps = this.powerUps.filter(p => !p.dead && p.life > 0);

    // Meteors ambient
    if (Math.random() < 0.08 * dt) {
      const x = Math.random() * W;
      const y = -20;
      const a = Math.PI / 2 + (Math.random() - 0.5) * 0.4;
      const s = 250 + Math.random() * 200;
      this.meteors.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, len: 20 + Math.random() * 30, life: 2 });
    }
    for (const m of this.meteors) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
    }
    this.meteors = this.meteors.filter(m => m.life > 0 && m.y < H && m.x > -50 && m.x < W + 50);

    // Satellites update
    for (const sat of this.satellites) {
      sat.x += sat.vx * dt;
      if (sat.x < -60 || sat.x > W + 60) sat.dead = true;
    }

    // Player missiles
    for (const m of this.playerMissiles) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      this.addSmoke(m.x, m.y, '#38bdf8');
      const passed = (m.x - m.tx) * m.vx + (m.y - m.ty) * m.vy >= 0;
      if (passed) {
        m.dead = true;
        this.spawnExplosion(m.tx, m.ty, true);
      }
    }

    // Enemies update
    for (const e of this.enemies) {
      if (e.type === 'smart') {
        e.wobble += dt * 8;
        const perp = Math.sin(e.wobble) * 50;
        const len = Math.hypot(e.vx, e.vy) || 1;
        e.x += (e.vx + (-e.vy / len) * perp) * dt;
        e.y += (e.vy + (e.vx / len) * perp) * dt;
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }
      this.addSmoke(e.x, e.y, e.type === 'emp' ? '#c084fc' : e.type === 'heavy' ? '#fb923c' : e.type === 'smart' ? '#fbbf24' : '#f87171');

      // Cluster split
      if (e.canSplit && e.y > H * 0.18 && e.y < H * 0.42 && Math.random() < dt * 2.2) {
        e.canSplit = false;
        audio.playClusterSplit();
        const n = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) this.spawnEnemy(e.x, e.y, 'normal');
        this.texts.push({ x: e.x, y: e.y, vy: -30, text: 'FRAGMENTATION!', life: 1.1, color: '#f43f5e', fontSize: 15 });
        this.spawnMiniExplosion(e.x, e.y, '#f43f5e');
      }

      if (e.y >= GROUND_Y) {
        e.dead = true;
        this.groundImpact(e.x, e.type);
      }
    }

    // Explosions vs Enemies, Satellites, PowerUps
    for (const ex of this.explosions) {
      if (ex.dead) continue;

      let killsThisFrame = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - ex.x, e.y - ex.y);
        if (d < ex.r) {
          e.dead = true;
          killsThisFrame++;
          const basePts = e.type === 'heavy' ? 80 : e.type === 'emp' ? 120 : e.type === 'smart' ? 60 : e.type === 'cluster' ? 45 : 30;
          const pts = basePts * this.multiplier;
          const creds = Math.max(1, Math.floor(basePts / 20));
          this.score += pts;
          this.credits += creds;
          this.registerKill(pts);
          this.spawnExplosion(e.x, e.y, ex.fromPlayer);
          this.checkBonusCity();
        }
      }

      for (const sat of this.satellites) {
        if (sat.dead) continue;
        const d = Math.hypot(sat.x - ex.x, sat.y - ex.y);
        if (d < ex.r + 14) {
          sat.dead = true;
          const pts = 600 * this.multiplier;
          const creds = 45;
          this.score += pts;
          this.credits += creds;
          this.texts.push({ x: sat.x, y: sat.y, vy: -40, text: `SATELLITE ABATTU +${creds} ⚡`, life: 1.6, color: '#a855f7', fontSize: 16 });
          if (sat.carryingPowerUp) this.spawnPowerUp(sat.x, sat.y);
          this.spawnExplosion(sat.x, sat.y, true);
        }
      }

      for (const p of this.powerUps) {
        if (p.dead) continue;
        const d = Math.hypot(p.x - ex.x, p.y - ex.y);
        if (d < ex.r + 10) {
          p.dead = true;
          this.collectPowerUp(p.type, p.x, p.y);
        }
      }
    }

    // Explosions update
    for (const ex of this.explosions) {
      ex.shockwaveR += 360 * dt;
      if (ex.growing) {
        ex.r += EXPLOSION_GROW * dt;
        if (ex.r >= ex.maxR) ex.growing = false;
      } else {
        ex.r -= EXPLOSION_SHRINK * dt;
        if (ex.r <= 0) ex.dead = true;
      }
    }

    this.updateFx(dt);

    // Cleanup
    this.satellites = this.satellites.filter(s => !s.dead);
    this.playerMissiles = this.playerMissiles.filter(m => !m.dead);
    this.enemies = this.enemies.filter(e => !e.dead);
    this.explosions = this.explosions.filter(e => !e.dead);

    if (!this.cities.some(c => c.alive)) {
      this.phase = 'gameOver';
      audio.playGameOver();
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('mc-highscore', String(this.score));
      }
      this.emitHud();
      return;
    }

    if (this.toSpawn === 0 && this.enemies.length === 0 && this.explosions.length === 0 && this.playerMissiles.length === 0) {
      const surviving = this.cities.filter(c => c.alive).length;
      const unusedAmmo = this.batteries.reduce((s, b) => s + (b.alive ? b.ammo : 0), 0);
      const cityBonus = surviving * 250 * this.multiplier;
      const ammoBonus = unusedAmmo * 12 * this.multiplier;
      const creditsBonus = surviving * 20 + unusedAmmo * 3;
      this.score += cityBonus + ammoBonus;
      this.credits += creditsBonus;
      this.waveBonusInfo = { cityBonus, ammoBonus, creditsBonus };
      audio.playWaveSuccess();
      this.checkBonusCity();
      this.phase = 'waveEnd';
      this.waveEndTimer = 3.5;
      this.emitHud();
    }
  }

  private registerKill(pts: number) {
    const now = this.totalTime;
    if (now - this.comboTimer < COMBO_TIMEOUT) {
      this.combo++;
    } else {
      this.combo = 1;
    }
    this.comboTimer = now;

    if (this.combo > 1) {
      const bonus = Math.floor(pts * 0.2 * (this.combo - 1));
      this.score += bonus;
      const creditBonus = Math.floor(this.combo / 3);
      this.credits += creditBonus;
      if (this.combo % 5 === 0) audio.playCombo(Math.floor(this.combo / 5));
      this.texts.push({
        x: W / 2, y: H / 2 - 40, vy: -25,
        text: `COMBO x${this.combo} ! +${bonus}`,
        life: 1.3, color: this.combo >= 10 ? '#facc15' : this.combo >= 5 ? '#f472b6' : '#34d399',
        fontSize: this.combo >= 10 ? 24 : 18
      });
    }
  }

  private collectPowerUp(type: PowerUpType, x: number, y: number) {
    audio.playPowerup();
    switch (type) {
      case 'smartbomb':
        this.shake = 1.5;
        audio.playSmartBomb();
        for (const e of this.enemies) {
          e.dead = true;
          this.score += 40 * this.multiplier;
          this.spawnExplosion(e.x, e.y, true);
        }
        this.texts.push({ x, y, vy: -35, text: 'SMART BOMB !!!', life: 2, color: '#facc15', fontSize: 24 });
        break;
      case 'rapidfire':
        this.rapidFireUntil = this.totalTime + 6;
        this.texts.push({ x, y, vy: -35, text: 'TIR RAPIDE 6s', life: 2, color: '#38bdf8', fontSize: 20 });
        break;
      case 'repair':
        const deadCities = this.cities.map((c, i) => ({ c, i })).filter(({ c }) => !c.alive);
        if (deadCities.length > 0) {
          const pick = deadCities[Math.floor(Math.random() * deadCities.length)];
          pick.c.alive = true;
          pick.c.shield = false;
          this.upgrades.cityShields[pick.i] = false;
          this.texts.push({ x: pick.c.x, y: GROUND_Y - 60, vy: -30, text: 'VILLE RÉPARÉE!', life: 2, color: '#34d399', fontSize: 18 });
        } else {
          this.credits += 80;
          this.texts.push({ x, y, vy: -35, text: '+80 ⚡ (Toutes les villes sont saines)', life: 1.5, color: '#fbbf24', fontSize: 15 });
        }
        break;
      case 'nuke':
        this.nukeCount++;
        this.nukeReady = true;
        this.texts.push({ x, y, vy: -35, text: 'BOMBE NUCLÉAIRE PRÊTE (CLIQUEZ)', life: 3, color: '#ef4444', fontSize: 22 });
        break;
    }
    this.emitHud();
  }

  private addSmoke(x: number, y: number, color: string) {
    if (Math.random() < 0.45) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10,
        life: 0.35, maxLife: 0.35, color, size: Math.random() * 2 + 0.8,
      });
    }
  }

  private updateFx(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const t of this.texts) { t.y += t.vy * dt; t.life -= dt; }
    this.texts = this.texts.filter(t => t.life > 0);
    for (const s of this.stars) {
      s.y += dt * 4 * s.layer;
      if (s.y > GROUND_Y - 40) s.y = 0;
    }
    this.bgOffset += dt * 2;
    this.shake = Math.max(0, this.shake - dt * 16);
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer <= 0) this.combo = 0;
  }

  private checkBonusCity() {
    if (this.score >= this.nextBonusCityAt) {
      this.nextBonusCityAt += 12000;
      const dead = this.cities.filter(c => !c.alive);
      if (dead.length > 0) {
        const c = dead[Math.floor(Math.random() * dead.length)];
        c.alive = true;
        audio.playUpgrade();
        this.texts.push({ x: c.x, y: GROUND_Y - 60, vy: -30, text: 'VILLE RECONSTRUITE!', life: 2.5, color: '#38bdf8', fontSize: 18 });
      } else {
        this.credits += 50;
        this.texts.push({ x: W / 2, y: H / 2, vy: -30, text: '+50 ⚡ BONUS DE SURVIE', life: 2, color: '#fbbf24', fontSize: 18 });
      }
      this.emitHud();
    }
  }

  private spawnMiniExplosion(x: number, y: number, color: string) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 30 + Math.random() * 100;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.3, maxLife: 0.7, color, size: Math.random() * 2 + 1, glow: true });
    }
  }

  private spawnExplosion(x: number, y: number, fromPlayer: boolean) {
    const sizeMultiplier = 1 + (fromPlayer ? this.upgrades.explosionRadiusLevel * 0.15 : 0);
    const maxR = BASE_EXPLOSION_MAX_R * sizeMultiplier * (fromPlayer ? 1 : 0.85);
    audio.playExplosion(maxR > 70 ? 'big' : maxR > 55 ? 'medium' : 'small');
    this.explosions.push({ x, y, r: 4, maxR, growing: true, fromPlayer, shockwaveR: 8, dead: false });
    const n = Math.floor(22 * sizeMultiplier);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 200;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.7, maxLife: 1.2, color: fromPlayer ? '#38bdf8' : '#fb923c', size: 2 + Math.random() * 2.5, glow: true });
    }
  }

  private groundImpact(x: number, type: EnemyType) {
    if (type === 'emp') {
      this.spawnEMPulse(x);
      return;
    }
    this.spawnExplosion(x, GROUND_Y - 6, false);
    this.shake = type === 'heavy' ? 1.8 : 1.2;

    for (let i = 0; i < this.cities.length; i++) {
      const c = this.cities[i];
      if (c.alive && Math.abs(c.x - x) < (type === 'heavy' ? 52 : 42)) {
        if (c.shield) {
          c.shield = false;
          this.upgrades.cityShields[i] = false;
          audio.playExplosion('small');
          this.texts.push({ x: c.x, y: GROUND_Y - 50, vy: -20, text: 'BOUCLIER BRISÉ!', life: 1.5, color: '#38bdf8', fontSize: 16 });
          this.spawnMiniExplosion(c.x, GROUND_Y - 15, '#38bdf8');
        } else {
          c.alive = false;
          this.texts.push({ x: c.x, y: GROUND_Y - 40, vy: -20, text: 'VILLE DÉTRUITE', life: 1.6, color: '#f87171', fontSize: 17 });
          this.bigBlast(c.x);
        }
      }
    }

    for (const b of this.batteries) {
      if (b.alive && Math.abs(b.x - x) < (type === 'heavy' ? 48 : 38)) {
        b.alive = false;
        b.ammo = 0;
        this.texts.push({ x: b.x, y: GROUND_Y - 40, vy: -20, text: 'BASE RAYÉE DE LA CARTE', life: 1.6, color: '#f87171', fontSize: 16 });
        this.bigBlast(b.x);
      }
    }
    this.emitHud();
  }

  private spawnEMPulse(x: number) {
    audio.playEMP();
    this.shake = 1.4;
    this.spawnExplosion(x, GROUND_Y - 6, false);
    // EMP ring effect via a special particle ring handled in render
    this.particles.push({ x, y: GROUND_Y - 10, vx: 0, vy: 0, life: 1.2, maxLife: 1.2, color: '#c084fc', size: 80, glow: true });
    this.texts.push({ x, y: GROUND_Y - 60, vy: -20, text: 'IMPULSION EMP!', life: 1.8, color: '#c084fc', fontSize: 20 });

    // Disable bases
    for (const b of this.batteries) {
      if (b.alive) {
        b.disabledUntil = this.totalTime + 4;
      }
    }
    // Strip shields
    for (let i = 0; i < this.cities.length; i++) {
      if (this.cities[i].shield) {
        this.cities[i].shield = false;
        this.upgrades.cityShields[i] = false;
      }
    }
  }

  private bigBlast(x: number) {
    this.shake = 2.4;
    audio.playExplosion('big');
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 90 + Math.random() * 260;
      this.particles.push({ x, y: GROUND_Y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.8 + Math.random() * 1.0, maxLife: 1.8, color: Math.random() < 0.5 ? '#f43f5e' : '#fb923c', size: 2 + Math.random() * 3.5, glow: true });
    }
  }

  emitHud() {
    this.onHudChange?.({
      phase: this.phase,
      score: this.score,
      credits: this.credits,
      highScore: Math.max(this.highScore, this.score),
      level: this.level,
      multiplier: this.multiplier,
      cities: [...this.cities],
      ammo: this.batteries.map(b => (b.alive ? b.ammo : -1)),
      upgrades: { ...this.upgrades },
      waveBonus: this.waveBonusInfo,
      combo: this.combo,
      comboTimer: this.comboTimer,
      rapidFireUntil: this.rapidFireUntil,
    });
  }

  // Rendering
  render(ctx: CanvasRenderingContext2D, time: number) {
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake * 8, (Math.random() - 0.5) * this.shake * 8);

    this.drawBackground(ctx, time);
    this.drawSatellites(ctx, time);
    this.drawMeteors(ctx);
    this.drawCyberGrid(ctx, time);

    // Ground
    const g = ctx.createLinearGradient(0, GROUND_Y, 0, H);
    g.addColorStop(0, '#0f172a');
    g.addColorStop(1, '#020617');
    ctx.fillStyle = g;
    ctx.fillRect(-10, GROUND_Y, W + 20, H - GROUND_Y + 10);

    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(W, GROUND_Y); ctx.stroke();
    ctx.shadowBlur = 0;

    this.drawCities(ctx, time);
    this.drawBatteries(ctx, time);

    // Enemy trails
    for (const e of this.enemies) {
      const color = e.type === 'emp' ? '#c084fc' : e.type === 'heavy' ? '#fb923c' : e.type === 'smart' ? '#fbbf24' : e.type === 'cluster' ? '#fb7185' : '#f43f5e';
      const grad = ctx.createLinearGradient(e.sx, e.sy, e.x, e.y);
      grad.addColorStop(0, 'rgba(244,63,94,0)');
      grad.addColorStop(0.5, color + '44');
      grad.addColorStop(1, color);
      ctx.strokeStyle = grad;
      ctx.lineWidth = e.type === 'heavy' ? 4 : 2.2;
      ctx.beginPath(); ctx.moveTo(e.sx, e.sy); ctx.lineTo(e.x, e.y); ctx.stroke();

      ctx.fillStyle = e.type === 'heavy' ? '#fff' : '#fff1f2';
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      const radius = e.type === 'heavy' ? 5 : e.type === 'emp' ? 3.8 : e.type === 'cluster' ? 3.5 : e.type === 'smart' ? 3.6 : 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, radius, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      if (e.type === 'heavy') {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(e.x, e.y, radius + 3, 0, Math.PI * 2); ctx.stroke();
      }
      if (e.type === 'emp') {
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(e.x, e.y, radius + 4, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Player missiles
    for (const m of this.playerMissiles) {
      const rapid = this.totalTime < this.rapidFireUntil;
      const grad = ctx.createLinearGradient(m.sx, m.sy, m.x, m.y);
      grad.addColorStop(0, 'rgba(56,189,248,0)');
      grad.addColorStop(1, rapid ? '#facc15' : '#38bdf8');
      ctx.strokeStyle = grad;
      ctx.lineWidth = rapid ? 3 : 2.5;
      ctx.beginPath(); ctx.moveTo(m.sx, m.sy); ctx.lineTo(m.x, m.y); ctx.stroke();
      ctx.fillStyle = rapid ? '#fef08a' : '#e0f2fe';
      ctx.shadowColor = rapid ? '#facc15' : '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(m.x, m.y, rapid ? 4 : 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rapid ? 'rgba(250,204,21,0.8)' : 'rgba(56,189,248,0.8)';
      ctx.lineWidth = 1.5;
      const s = 6;
      ctx.beginPath();
      ctx.moveTo(m.tx - s, m.ty - s); ctx.lineTo(m.tx + s, m.ty + s);
      ctx.moveTo(m.tx + s, m.ty - s); ctx.lineTo(m.tx - s, m.ty + s);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(m.tx, m.ty, s * 1.2, 0, Math.PI * 2); ctx.stroke();
    }

    // Power-ups
    for (const p of this.powerUps) this.drawPowerUp(ctx, p, time);

    // Explosions
    for (const ex of this.explosions) {
      const flick = 0.85 + 0.15 * Math.sin(time * 0.05 + ex.x);
      if (ex.shockwaveR < ex.maxR * 1.8) {
        ctx.strokeStyle = ex.fromPlayer ? 'rgba(56,189,248,0.5)' : 'rgba(244,63,94,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.shockwaveR, 0, Math.PI * 2); ctx.stroke();
      }
      const grad = ctx.createRadialGradient(ex.x, ex.y, 0, ex.x, ex.y, Math.max(ex.r, 1));
      if (ex.fromPlayer) {
        grad.addColorStop(0, `rgba(255,255,255,${0.95 * flick})`);
        grad.addColorStop(0.3, `rgba(56,189,248,${0.85 * flick})`);
        grad.addColorStop(0.8, `rgba(2,132,199,${0.6 * flick})`);
        grad.addColorStop(1, 'rgba(2,132,199,0)');
      } else {
        grad.addColorStop(0, `rgba(255,255,255,${0.95 * flick})`);
        grad.addColorStop(0.3, `rgba(251,146,60,${0.85 * flick})`);
        grad.addColorStop(0.8, `rgba(225,29,72,${0.6 * flick})`);
        grad.addColorStop(1, 'rgba(225,29,72,0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ex.fromPlayer ? 'rgba(186,230,253,0.8)' : 'rgba(254,202,202,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * 0.8, 0, Math.PI * 2); ctx.stroke();
    }

    // EMP pulse ring drawn as particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      }
      if (p.size > 30) {
        // EMP expanding ring
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, (1 - p.life / p.maxLife) * 160, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      if (p.glow) ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;

    // Floating texts
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.font = `bold ${t.fontSize || 14}px "Courier New", monospace`;
      ctx.globalAlpha = Math.min(1, t.life * 1.5);
      ctx.fillStyle = t.color;
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 8;
      ctx.fillText(t.text, t.x, t.y);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;

    // Crosshair + nuke ready hint
    if (this.phase === 'playing') {
      const mx = this.mouseX, my = this.mouseY;
      const nuke = this.nukeReady;
      ctx.shadowColor = nuke ? '#ef4444' : '#34d399';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = nuke ? 'rgba(239,68,68,0.95)' : 'rgba(52,211,153,0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, my, nuke ? 20 : 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, nuke ? 6 : 4, 0, Math.PI * 2); ctx.fillStyle = nuke ? '#ef4444' : '#34d399'; ctx.fill();
      const r = nuke ? 32 : 22;
      ctx.beginPath();
      ctx.moveTo(mx - r, my); ctx.lineTo(mx - 8, my);
      ctx.moveTo(mx + 8, my); ctx.lineTo(mx + r, my);
      ctx.moveTo(mx, my - r); ctx.lineTo(mx, my - 8);
      ctx.moveTo(mx, my + 8); ctx.lineTo(mx, my + r);
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (nuke) {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.fillText('NUKE PRÊTE', mx, my + r + 16);
      }
    }

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D, time: number) {
    const theme = this.level.skyTheme;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, theme.color1);
    sky.addColorStop(0.5, theme.color2);
    sky.addColorStop(1, theme.color3);
    ctx.fillStyle = sky;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    // Nebula blobs slowly moving
    const neb1 = ctx.createRadialGradient(W * 0.3 + Math.sin(this.bgOffset * 0.05) * 30, H * 0.2 + Math.cos(this.bgOffset * 0.04) * 20, 50, W * 0.3, H * 0.2, 420);
    neb1.addColorStop(0, theme.nebula);
    neb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb1; ctx.fillRect(0, 0, W, H);

    const neb2 = ctx.createRadialGradient(W * 0.7 + Math.cos(this.bgOffset * 0.06) * 40, H * 0.4 + Math.sin(this.bgOffset * 0.05) * 30, 80, W * 0.7, H * 0.4, 480);
    neb2.addColorStop(0, theme.nebula);
    neb2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb2; ctx.fillRect(0, 0, W, H);

    for (const s of this.stars) {
      const a = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(time * 0.003 * s.layer + s.tw));
      ctx.fillStyle = `rgba(241,245,249,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.s / 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  private drawMeteors(ctx: CanvasRenderingContext2D) {
    for (const m of this.meteors) {
      const a = Math.atan2(m.vy, m.vx);
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(a);
      const grad = ctx.createLinearGradient(0, 0, -m.len, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0.9)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-m.len, 0); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  private drawSatellites(ctx: CanvasRenderingContext2D, time: number) {
    for (const sat of this.satellites) {
      ctx.save();
      ctx.translate(sat.x, sat.y);
      const angle = Math.sin(time * 0.002) * 0.1;
      ctx.rotate(angle);

      if (sat.carryingPowerUp) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = '#0284c7';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.fillRect(-28, -7, 20, 14);
      ctx.fillRect(8, -7, 20, 14);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-24, -5, 2, 10); ctx.fillRect(-18, -5, 2, 10); ctx.fillRect(12, -5, 2, 10); ctx.fillRect(18, -5, 2, 10);

      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();

      const flash = Math.sin(time * 0.012) > 0 ? '#f43f5e' : '#34d399';
      ctx.fillStyle = flash;
      ctx.beginPath(); ctx.arc(0, -11, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 0); ctx.stroke();
      ctx.restore();
    }
  }

  private drawPowerUp(ctx: CanvasRenderingContext2D, p: PowerUp, time: number) {
    const color = p.type === 'smartbomb' ? '#facc15' : p.type === 'rapidfire' ? '#38bdf8' : p.type === 'repair' ? '#34d399' : '#ef4444';
    const icon = p.type === 'smartbomb' ? '⚡' : p.type === 'rapidfire' ? '🔥' : p.type === 'repair' ? '🔧' : '☢️';
    const pulse = 1 + 0.15 * Math.sin(time * 0.01);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, 0, 2);
    ctx.restore();
  }

  private drawCyberGrid(ctx: CanvasRenderingContext2D, time: number) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56,189,248,0.12)';
    ctx.lineWidth = 1;
    const startY = GROUND_Y - 90;
    for (let y = startY; y < GROUND_Y; y += Math.pow((y - startY + 10) / 10, 1.4) * 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const offset = (time * 0.03) % 40;
    for (let x = -W; x < W * 2; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x + offset, startY);
      ctx.lineTo(x + (x - W / 2) * 1.6 + offset, GROUND_Y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCities(ctx: CanvasRenderingContext2D, time: number) {
    for (let i = 0; i < this.cities.length; i++) {
      const c = this.cities[i];
      if (c.alive) {
        if (c.shield) this.drawShieldDome(ctx, c.x, GROUND_Y, 48, '#38bdf8', time);
        ctx.fillStyle = '#0284c7';
        ctx.shadowColor = '#0ea5e9';
        ctx.shadowBlur = 10;
        const bldgs = [
          { x: -34, w: 11, h: 24, type: 'flat' },
          { x: -22, w: 15, h: 40, type: 'spire' },
          { x: -5, w: 17, h: 30, type: 'twin' },
          { x: 15, w: 13, h: 34, type: 'dome' },
          { x: 31, w: 10, h: 20, type: 'flat' }
        ];
        for (const b of bldgs) {
          const bx = c.x + b.x;
          const by = GROUND_Y - b.h;
          ctx.fillStyle = '#0369a1';
          ctx.fillRect(bx, by, b.w, b.h);
          ctx.fillStyle = '#38bdf8';
          if (b.type === 'spire') {
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + b.w / 2, by - 14); ctx.lineTo(bx + b.w, by); ctx.fill();
            ctx.fillRect(bx + b.w / 2 - 1, by - 22, 2, 8);
          } else if (b.type === 'dome') {
            ctx.beginPath(); ctx.arc(bx + b.w / 2, by, b.w / 2, Math.PI, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#fef08a';
          for (let wy = by + 4; wy < GROUND_Y - 4; wy += 6) {
            for (let wx = bx + 2; wx < bx + b.w - 3; wx += 5) {
              if ((Math.floor(wy + wx + time * 0.001)) % 7 !== 0) ctx.fillRect(wx, wy, 2, 3);
            }
          }
        }
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(c.x - 38, GROUND_Y); ctx.lineTo(c.x - 22, GROUND_Y - 10); ctx.lineTo(c.x - 6, GROUND_Y - 5); ctx.lineTo(c.x + 10, GROUND_Y - 12); ctx.lineTo(c.x + 26, GROUND_Y - 4); ctx.lineTo(c.x + 38, GROUND_Y);
        ctx.closePath(); ctx.fill();
        const a = 0.3 + 0.3 * Math.sin(time * 0.005 + c.x);
        ctx.fillStyle = `rgba(244,63,94,${a})`;
        ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 8;
        ctx.fillRect(c.x - 12, GROUND_Y - 7, 4, 4);
        ctx.fillRect(c.x + 8, GROUND_Y - 9, 3, 3);
        ctx.shadowBlur = 0;
      }
    }
  }

  private drawShieldDome(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, time: number) {
    const glow = 0.7 + 0.3 * Math.sin(time * 0.008 + x);
    const grad = ctx.createRadialGradient(x, y - 5, 10, x, y - 5, r);
    grad.addColorStop(0, 'rgba(56,189,248,0)');
    grad.addColorStop(0.8, color + Math.floor(0.3 * glow * 255).toString(16).padStart(2, '0'));
    grad.addColorStop(1, color + 'aa');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  private drawBatteries(ctx: CanvasRenderingContext2D, time: number) {
    for (let i = 0; i < this.batteries.length; i++) {
      const b = this.batteries[i];
      if (b.alive) {
        const disabled = this.totalTime < b.disabledUntil;
        if (disabled) {
          // EMP fried base
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.arc(b.x, GROUND_Y, 36, Math.PI, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(b.x, GROUND_Y, 36, Math.PI, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#c084fc';
          ctx.font = 'bold 11px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText('DÉSACTIVÉE', b.x, GROUND_Y - 12);
          ctx.fillStyle = `rgba(192,132,252,${0.5 + 0.5 * Math.sin(time * 0.015)})`;
          ctx.fillRect(b.x - 18, GROUND_Y - 20, 36, 3);
          continue;
        }

        ctx.fillStyle = '#4c1d95';
        ctx.shadowColor = '#8b5cf6'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(b.x, GROUND_Y, 36, Math.PI, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.save();
        ctx.translate(b.x, GROUND_Y - 32);
        const angle = Math.atan2(this.mouseY - (GROUND_Y - 32), this.mouseX - b.x);
        ctx.rotate(angle);
        ctx.fillStyle = '#c4b5fd';
        ctx.fillRect(0, -3, 18, 6);
        ctx.restore();

        ctx.fillStyle = b.ammo > 4 ? '#38bdf8' : '#f59e0b';
        ctx.shadowColor = b.ammo > 4 ? '#0284c7' : '#d97706'; ctx.shadowBlur = 8;
        let remaining = b.ammo;
        const rows = [5, 4, 3, 2, 1];
        let ry = GROUND_Y - 5;
        for (const count of rows) {
          const startX = b.x - (count - 1) * 4.5;
          for (let j = 0; j < count && remaining > 0; j++, remaining--) {
            ctx.beginPath();
            ctx.moveTo(startX + j * 9, ry - 6); ctx.lineTo(startX + j * 9 - 3, ry); ctx.lineTo(startX + j * 9 + 3, ry);
            ctx.closePath(); ctx.fill();
          }
          ry -= 6.5;
        }
        ctx.shadowBlur = 0;
        if (b.ammo === 0) {
          ctx.fillStyle = '#f43f5e';
          ctx.font = 'bold 11px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText('ÉPUISÉ', b.x, GROUND_Y - 12);
        }
      } else {
        ctx.fillStyle = '#27272a';
        ctx.beginPath(); ctx.arc(b.x, GROUND_Y, 36, Math.PI, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`BASE [${i + 1}]`, b.x, H - 25);
    }
  }
}
