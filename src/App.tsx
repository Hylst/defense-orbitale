import { useEffect, useRef, useState } from 'react';
import { MissileCommandGame, W, H, type HudState, LEVELS } from './game/engine';
import { audio } from './game/audio';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<MissileCommandGame | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hud, setHud] = useState<HudState>({
    phase: 'menu',
    score: 0,
    credits: 0,
    highScore: 0,
    level: LEVELS[0],
    multiplier: 1,
    cities: Array(6).fill({ x: 0, alive: true, shield: false }),
    ammo: [10, 10, 10],
    upgrades: { explosionRadiusLevel: 0, missileSpeedLevel: 0, maxAmmoLevel: 0, cityShields: Array(6).fill(false) },
    waveBonus: null,
    combo: 0,
    comboTimer: 0,
    rapidFireUntil: 0,
  });

  const [musicMuted, setMusicMuted] = useState(false);
  const [fxMuted, setFxMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState<{ name: string; score: number }[]>([]);
  const [menuView, setMenuView] = useState<'main' | 'scores'>('main');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('defense-orbitale-leaderboard');
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setLeaderboard(parsed.filter((entry): entry is { name: string; score: number } =>
          !!entry && typeof entry === 'object'
          && typeof (entry as { name?: unknown }).name === 'string'
          && typeof (entry as { score?: unknown }).score === 'number'));
      }
    } catch {
      // Sauvegarde illisible : on repart sur un classement vide.
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const game = new MissileCommandGame();
    gameRef.current = game;
    game.onHudChange = (h) => setHud(prev => ({ ...h, cities: [...h.cities], ammo: [...h.ammo], upgrades: { ...h.upgrades } }));
    game.emitHud();

    let raf = 0;
    let last = performance.now();
    let hudTimer = 0;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      game.update(dt);
      game.render(ctx, t);
      hudTimer += dt;
      if (hudTimer > 0.12) { hudTimer = 0; game.emitHud(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const toGameCoords = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
    };

    const onMove = (e: MouseEvent) => { const p = toGameCoords(e); game.mouseX = p.x; game.mouseY = p.y; };
    const onClick = (e: MouseEvent) => { audio.init(); const p = toGameCoords(e); game.fireAt(p.x, p.y); };
    const onKey = (e: KeyboardEvent) => {
      audio.init();
      if (e.key === '1') game.fireFromBattery(0);
      else if (e.key === '2') game.fireFromBattery(1);
      else if (e.key === '3') game.fireFromBattery(2);
      else if (e.key === ' ' || e.key === 'Enter') {
        if (game.phase === 'menu' || game.phase === 'gameOver') game.startGame();
        else if (game.phase === 'shop') game.startLevel(game.currentLevelIdx + 1);
      }
    };

    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const saveScore = () => {
    if (!gameRef.current || hud.score === 0) return;
    const name = playerName.trim() || 'Commandant';
    const updated = [...leaderboard, { name, score: hud.score }].sort((a, b) => b.score - a.score).slice(0, 10);
    setLeaderboard(updated);
    localStorage.setItem('defense-orbitale-leaderboard', JSON.stringify(updated));
  };

  const start = () => { audio.init(); gameRef.current?.startGame(); };
  const nextLevel = () => gameRef.current?.startLevel(gameRef.current.currentLevelIdx + 1);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const toggleMusicBtn = () => { audio.init(); setMusicMuted(!audio.toggleMusic()); };
  const toggleFxBtn = () => { audio.init(); setFxMuted(!audio.toggleFx()); };
  const buyUp = (type: 'radius' | 'speed' | 'ammo') => gameRef.current?.buyUpgrade(type);
  const buyShield = (i: number) => gameRef.current?.buyShield(i);
  const buyRebuild = (i: number) => gameRef.current?.buyRebuildCity(i);

  return (
    <div ref={containerRef} role="main" className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-2 font-mono select-none overflow-x-hidden crt">
      <div className="w-full max-w-[1020px] flex flex-col items-center">
        <header className="w-full flex flex-wrap items-center justify-between gap-2 px-2 py-2 mb-1 bg-slate-900/60 rounded-lg border border-slate-800 shadow-md backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded bg-gradient-to-tr from-sky-600 to-fuchsia-600 shadow-md shadow-sky-500/20 font-black text-lg">🚀</div>
            <div>
              <h1 className="text-xl font-bold tracking-widest bg-gradient-to-r from-sky-400 via-teal-300 to-fuchsia-400 bg-clip-text text-transparent">DÉFENSE ORBITALE</h1>
              <div className="text-[10px] text-slate-400 tracking-wider uppercase">
                {hud.phase === 'playing' ? (
                  <span className="text-emerald-400 font-bold animate-pulse">● Secteur {hud.level.number} : {hud.level.name}</span>
                ) : hud.phase === 'shop' ? (
                  <span className="text-amber-400 font-bold animate-pulse">● Laboratoire d'Armement</span>
                ) : <span>Système Opérationnel</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleMusicBtn} className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-all ${musicMuted ? 'bg-slate-800/80 text-slate-500 border-slate-700' : 'bg-sky-950/40 text-sky-300 border-sky-500/50 shadow-sm shadow-sky-500/10 hover:border-sky-400'}`}>
              <span>🎵</span><span className="hidden sm:inline">Musique</span><span className="text-[10px] opacity-75">{musicMuted ? 'OFF' : 'ON'}</span>
            </button>
            <button onClick={toggleFxBtn} className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-all ${fxMuted ? 'bg-slate-800/80 text-slate-500 border-slate-700' : 'bg-fuchsia-950/40 text-fuchsia-300 border-fuchsia-500/50 shadow-sm shadow-fuchsia-500/10 hover:border-fuchsia-400'}`}>
              <span>🔊</span><span className="hidden sm:inline">Effets</span><span className="text-[10px] opacity-75">{fxMuted ? 'OFF' : 'ON'}</span>
            </button>
            <button onClick={toggleFullscreen} aria-label={isFullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'} className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition-all shadow-sm">
              <span>{isFullscreen ? '🗗' : '⛶'}</span><span className="hidden sm:inline">{isFullscreen ? 'Réduire' : 'Plein écran'}</span>
            </button>
          </div>
        </header>

        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2 px-1 text-center">
          <div className="p-2 rounded bg-slate-900/40 border border-slate-800/80 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Score</span>
            <span className="text-xl sm:text-2xl font-black text-sky-400 tabular-nums">{hud.score.toLocaleString()}</span>
          </div>
          <div className="p-2 rounded bg-slate-900/40 border border-slate-800/80 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Crédits</span>
            <span className="text-xl sm:text-2xl font-black text-amber-400 tabular-nums flex items-center gap-1"><span>⚡</span>{hud.credits.toLocaleString()}</span>
          </div>
          <div className="p-2 rounded bg-slate-900/40 border border-slate-800/80 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Multiplicateur</span>
            <span className="text-xl sm:text-2xl font-black text-fuchsia-400 tabular-nums">×{hud.multiplier}</span>
          </div>
          <div className="p-2 rounded bg-slate-900/40 border border-slate-800/80 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Record</span>
            <span className="text-xl sm:text-2xl font-black text-teal-400 tabular-nums">{hud.highScore.toLocaleString()}</span>
          </div>
        </div>

        {/* Combo Indicator */}
        {hud.phase === 'playing' && hud.combo > 1 && (
          <div className="w-full flex justify-center mb-1">
            <div className={`px-3 py-0.5 rounded-full text-xs font-black tracking-widest shadow border ${hud.combo >= 10 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50 animate-pulse' : hud.combo >= 5 ? 'bg-pink-500/20 text-pink-300 border-pink-500/50' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'}`}>
              COMBO x{hud.combo}
            </div>
          </div>
        )}
        {hud.phase === 'playing' && hud.rapidFireUntil > 0 && (
          <div className="w-full flex justify-center mb-1">
            <div className="px-3 py-0.5 rounded-full text-xs font-black tracking-widest bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow animate-pulse">
              🔥 TIR RAPIDE ACTIF
            </div>
          </div>
        )}

        <div className="relative w-full rounded-xl overflow-hidden border border-slate-700/80 shadow-[0_0_50px_rgba(56,189,248,0.15)] bg-slate-950 flex justify-center items-center">
          <canvas ref={canvasRef} width={W} height={H} className="block max-w-full h-auto cursor-none aspect-[10/7] object-contain" />

          {hud.phase === 'menu' && (
            <Overlay>
              <div className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl backdrop-blur-md max-w-2xl w-full text-center animate-fade-in">
                {menuView === 'main' ? (
                  <>
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-sky-500/20 to-fuchsia-500/20 rounded-full text-xs font-semibold text-fuchsia-300 border border-fuchsia-500/30 mb-3">CYBERPUNK</span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-fuchsia-500 mb-4 drop-shadow">DÉFENSE ORBITALE</h2>
                    <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                      Votre patrie est menacée. Prenez le commandement des trois batteries sol-air. Interceptez les ogives dans vos ondes de choc, abattez les satellites bonus et protégez les 6 mégapoles.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-left bg-slate-950/50 p-4 rounded-xl border border-slate-800 text-xs">
                      <div className="flex items-start gap-2"><span className="text-sky-400 text-base">🖱️</span><div><b className="text-sky-300">CLIC GAUCHE</b><p className="text-slate-400">Tir depuis la base la plus proche.</p></div></div>
                      <div className="flex items-start gap-2"><span className="text-amber-400 text-base">⌨️</span><div><b className="text-amber-300">1 / 2 / 3</b><p className="text-slate-400">Tir manuel depuis une base.</p></div></div>
                      <div className="flex items-start gap-2"><span className="text-fuchsia-400 text-base">💥</span><div><b className="text-fuchsia-300">CHAÎNE</b><p className="text-slate-400">Les explosions en créent d'autres.</p></div></div>
                      <div className="flex items-start gap-2"><span className="text-teal-400 text-base">🛰️</span><div><b className="text-teal-300">BONUS SPATIAUX</b><p className="text-slate-400">Smart bomb, Nuke, Tir rapide, Réparation.</p></div></div>
                    </div>
                    <button onClick={start} className="w-full py-4 bg-gradient-to-r from-sky-600 hover:from-sky-500 to-fuchsia-600 hover:to-fuchsia-500 font-black text-lg tracking-widest text-white rounded-xl shadow-lg shadow-sky-500/25 border border-sky-400/40 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer">▶ DÉMARRER LA MISSION</button>
                    <div className="mt-3 flex justify-center gap-3">
                      <span className="text-xs text-slate-500 uppercase tracking-widest animate-pulse">ou appuyez sur ESPACE</span>
                      <button onClick={() => setMenuView('scores')} className="text-xs text-sky-400 hover:text-sky-300 underline underline-offset-2">Voir les scores</button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-2xl font-black text-sky-300 mb-4 tracking-widest">🏆 HALL OF FAME</h3>
                    {leaderboard.length === 0 ? (
                      <p className="text-slate-400 text-sm mb-4">Aucun score enregistré.</p>
                    ) : (
                      <ol className="text-left space-y-1 mb-4 max-h-64 overflow-auto pr-1">
                        {leaderboard.map((entry, i) => (
                          <li key={i} className="flex justify-between items-center px-3 py-2 bg-slate-950/60 rounded border border-slate-800">
                            <span className="text-slate-200 font-bold">{i + 1}. {entry.name}</span>
                            <span className="text-amber-300 font-black tabular-nums">{entry.score.toLocaleString()}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <button onClick={() => setMenuView('main')} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded text-sm font-bold border border-slate-600">Retour</button>
                  </>
                )}
              </div>
            </Overlay>
          )}

          {hud.phase === 'shop' && (
            <Overlay>
              <div className="p-5 rounded-2xl bg-slate-900/95 border border-teal-500/40 shadow-2xl backdrop-blur-md w-full max-w-3xl text-center max-h-[90vh] flex flex-col">
                <div className="inline-block px-4 py-1 bg-teal-500/20 text-teal-300 font-bold tracking-widest border border-teal-500/40 rounded-full text-xs mb-2 mx-auto">SUCCÈS TACTIQUE</div>
                <h2 className="text-2xl font-black text-slate-100 tracking-wider mb-3">BOUTIQUE D'ARMEMENT</h2>
                {hud.waveBonus && (
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800 mb-4 text-xs font-semibold">
                    <div className="text-emerald-400">Villes: <span className="font-bold text-white">+{hud.waveBonus.cityBonus.toLocaleString()} pts</span></div>
                    <div className="text-sky-400">Munitions: <span className="font-bold text-white">+{hud.waveBonus.ammoBonus.toLocaleString()} pts</span></div>
                    <div className="text-amber-400 font-bold">⚡ +{hud.waveBonus.creditsBonus} Crédits</div>
                  </div>
                )}

                <div className="text-xs uppercase tracking-widest font-bold text-slate-400 pb-1 border-b border-slate-800 mb-2 text-left">Améliorations Systémiques : Crédits: <span className="text-amber-400">⚡ {hud.credits}</span></div>
                <div className="space-y-2 mb-4 overflow-y-auto pr-1 text-left">
                  <UpgradeRow icon="💥" title="Rayon d'Explosion" desc="+15% de surface d'interception." level={hud.upgrades.explosionRadiusLevel} cost={gameRef.current?.getUpgradeCost('radius') || 0} credits={hud.credits} onClick={() => buyUp('radius')} color="sky" />
                  <UpgradeRow icon="⚡" title="Vitesse des Intercepteurs" desc="+25% de vélocité." level={hud.upgrades.missileSpeedLevel} cost={gameRef.current?.getUpgradeCost('speed') || 0} credits={hud.credits} onClick={() => buyUp('speed')} color="fuchsia" />
                  <UpgradeRow icon="🔋" title="Capacité des Bases" desc="+2 missiles par base à chaque niveau." level={hud.upgrades.maxAmmoLevel} cost={gameRef.current?.getUpgradeCost('ammo') || 0} credits={hud.credits} onClick={() => buyUp('ammo')} color="teal" />
                </div>

                <div className="text-xs uppercase tracking-widest font-bold text-slate-400 pb-1 border-b border-slate-800 mb-2 text-left">Défense des Mégapoles</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4 overflow-y-auto pr-1">
                  {hud.cities.map((city, i) => (
                    <div key={i} className="p-2 bg-slate-950/80 rounded-lg border border-slate-800 text-center flex flex-col justify-between gap-2">
                      <span className="text-xs font-bold text-slate-300">Mégapole {i + 1}</span>
                      {!city.alive ? (
                        <button onClick={() => buyRebuild(i)} disabled={hud.credits < 300} className="w-full py-1.5 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 text-white disabled:text-slate-600 font-bold text-[11px] rounded transition-all disabled:cursor-not-allowed cursor-pointer">🏗️ Reconstruire (⚡ 300)</button>
                      ) : city.shield ? (
                        <span className="py-1.5 bg-emerald-950/60 text-emerald-300 border border-emerald-600/40 rounded text-[11px] font-bold">🛡️ Bouclier Actif</span>
                      ) : (
                        <button onClick={() => buyShield(i)} disabled={hud.credits < 150} className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white disabled:text-slate-600 font-bold text-[11px] rounded transition-all disabled:cursor-not-allowed cursor-pointer">🛡️ Bouclier (⚡ 150)</button>
                      )}
                    </div>
                  ))}
                </div>

                <button onClick={nextLevel} className="w-full py-3 bg-gradient-to-r from-teal-600 hover:from-teal-500 to-sky-600 hover:to-sky-500 font-black text-base tracking-widest text-white rounded-xl shadow-lg shadow-teal-500/25 border border-teal-400/40 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer">
                  ▶ PASSER AU {LEVELS[(gameRef.current?.currentLevelIdx || 0) + 1]?.name ? 'SECTEUR SUIVANT' : 'NIVEAU FINAL'}
                </button>
              </div>
            </Overlay>
          )}

          {hud.phase === 'gameOver' && (
            <Overlay>
              <div className="p-6 rounded-2xl bg-slate-900/95 border border-red-500/50 shadow-2xl backdrop-blur-md max-w-lg w-full text-center animate-fade-in">
                <span className="text-5xl mb-3 block animate-bounce">☢️</span>
                <h2 className="text-4xl sm:text-5xl font-black text-red-500 tracking-wider mb-2 drop-shadow">ANÉANTISSEMENT</h2>
                <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-4">Toutes vos mégapoles ont été réduites en cendres</p>

                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 mb-4 space-y-2 text-left">
                  <div className="flex justify-between items-center text-sm"><span className="text-slate-400">Secteur final:</span><span className="font-bold text-white">{hud.level.name}</span></div>
                  <div className="flex justify-between items-center text-sm"><span className="text-slate-400">Score final:</span><span className="text-2xl font-black text-sky-400 tabular-nums">{hud.score.toLocaleString()}</span></div>
                  {hud.score >= hud.highScore && hud.score > 0 && (
                    <div className="text-center py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded font-bold text-xs animate-pulse">★ NOUVEAU RECORD ★</div>
                  )}
                </div>

                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Votre nom"
                    maxLength={12}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                  <button onClick={saveScore} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm rounded transition-all cursor-pointer">Sauver</button>
                </div>

                <button onClick={start} className="w-full py-3 bg-red-600 hover:bg-red-500 font-black text-lg tracking-widest text-white rounded-xl shadow-lg shadow-red-900/50 border border-red-400/40 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer">
                  ↻ RETENTER LA DÉFENSE
                </button>
                {leaderboard.length > 0 && (
                  <button onClick={() => { gameRef.current?.startGame(); setHud(prev => ({ ...prev, phase: 'menu' })); }} className="mt-2 text-xs text-sky-400 hover:text-sky-300 underline">Menu principal</button>
                )}
              </div>
            </Overlay>
          )}
        </div>

        <footer className="w-full flex flex-wrap items-center justify-between gap-3 px-2 py-3 mt-1 bg-slate-900/40 border border-slate-800/80 rounded-lg text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-slate-400 font-bold uppercase">Bases:</span>
            {hud.ammo.map((a, i) => (
              <span key={i} className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 border ${a < 0 ? 'bg-red-950/40 text-red-500 border-red-800/50 line-through' : a === 0 ? 'bg-amber-950/40 text-amber-400 border-amber-800/50 animate-pulse' : 'bg-sky-950/40 text-sky-300 border-sky-800/50'}`}>
                <kbd className="px-1 bg-slate-800 rounded text-[10px] text-slate-300 border border-slate-700">{i + 1}</kbd>
                {a < 0 ? 'DÉTRUITE' : `${a} msl`}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase">Mégapoles: </span>
            <div className="flex gap-1">
              {hud.cities.map((c, i) => (
                <span key={i} className={`flex items-center justify-center w-5 h-5 rounded text-xs font-black shadow-sm ${!c.alive ? 'bg-slate-800 text-slate-600 border border-slate-700' : c.shield ? 'bg-teal-500 text-white shadow-teal-500/50 border border-teal-300 animate-pulse' : 'bg-sky-500 text-white shadow-sky-500/50'}`} title={`Mégapole ${i + 1}`}>
                  {!c.alive ? '✕' : c.shield ? '🛡️' : '▮'}
                </span>
              ))}
            </div>
          </div>
        </footer>

        <div className="w-full mt-3 text-center text-[11px] text-slate-500 font-semibold tracking-wider">
          Créateur de l'app : <span className="text-sky-400 font-bold">Geoffroy Streit (Hylst)</span> avec l'aide d'une <span className="text-fuchsia-400 font-bold">IA</span> · Graphismes générés par IA
        </div>
      </div>
    </div>
  );
}

function UpgradeRow({ icon, title, desc, level, cost, credits, onClick, color }: any) {
  const can = credits >= cost;
  const colorClass = color === 'sky' ? 'text-sky-300' : color === 'fuchsia' ? 'text-fuchsia-300' : 'text-teal-300';
  return (
    <div className="flex items-center justify-between p-3 bg-slate-950/70 hover:bg-slate-800/50 rounded-xl border border-slate-800/80 transition-all">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <div className={`font-bold text-sm ${colorClass}`}>{title}</div>
          <div className="text-xs text-slate-400">{desc}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-slate-400">Niv {level}</span>
        <button onClick={onClick} disabled={!can} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 text-white disabled:text-slate-600 font-bold text-xs rounded-lg transition-all shadow cursor-pointer disabled:cursor-not-allowed flex items-center gap-1">
          <span>⚡ {cost}</span>
        </button>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-[3px] p-4 z-50">
      {children}
    </div>
  );
}
