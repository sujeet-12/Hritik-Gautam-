import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  ScoreCardModal,
  type ScoreCardPayload,
} from '../components/ScoreCardModal';
import { useFirebase } from '../context/FirebaseProvider';
import {
  deleteArcadeScore,
  fetchArcadeLeaderboard,
  submitArcadeScore,
  type ArcadeScoreRecord,
} from '../services/portfolioBackend';
import type { PageId } from '../types/navigation';
import { unlockAchievement } from '../utils/achievements';
import {
  clampCatcherX,
  clampPaddleX,
  computeBreakerBounceVx,
  computeCatcherPoints,
  computeRunnerSpeed,
  computeSnakeStepMs,
  createBreakerBricks,
  isOppositeSnakeDir,
  rectsOverlap,
  spawnSnakeFood,
  stepSnake,
  updateHighScore,
  type BrickDef,
  type GridPoint,
  type SnakeDir,
} from '../utils/arcadeLogic';
import { rankLeaderboardEntries, type ArcadeGameId } from '../utils/officeLogic';
import { soundEngine } from '../utils/soundEngine';

interface ArcadePageProps {
  onNavigate: (page: PageId, scrollId?: string) => void;
}

const STORAGE_KEYS: Record<ArcadeGameId, string> = {
  runner: 'hg_arcade_runner_best',
  breaker: 'hg_arcade_breaker_best',
  snake: 'hg_arcade_snake_best',
  catcher: 'hg_arcade_catcher_best',
};

interface GameMeta {
  id: ArcadeGameId;
  title: string;
  shortTitle: string;
  genre: string;
  difficulty: string;
  icon: string;
  summary: string;
  accentFrom: string;
  accentTo: string;
}

const ARCADE_GAMES: GameMeta[] = [
  {
    id: 'runner',
    title: 'Flame Runner',
    shortTitle: 'Runner',
    genre: 'Endless Reflex',
    difficulty: 'Medium',
    icon: 'lucide:flame',
    summary: 'Double-jump ember pillars & collect glowing orbs.',
    accentFrom: '#f97316',
    accentTo: '#ea580c',
  },
  {
    id: 'breaker',
    title: 'Code Block Breaker',
    shortTitle: 'Breaker',
    genre: 'Brick Arcade',
    difficulty: 'Classic',
    icon: 'lucide:layout-grid',
    summary: 'Smash every skill block across the studio grid.',
    accentFrom: '#fb923c',
    accentTo: '#d97706',
  },
  {
    id: 'snake',
    title: 'Ember Snake',
    shortTitle: 'Snake',
    genre: 'Grid Strategy',
    difficulty: 'Rising Speed',
    icon: 'lucide:zap',
    summary: 'Guide the glowing chain, eat orbs & beat your speed.',
    accentFrom: '#f59e0b',
    accentTo: '#ea580c',
  },
  {
    id: 'catcher',
    title: 'Code Catcher',
    shortTitle: 'Catcher',
    genre: 'Combo Catch',
    difficulty: 'Fast',
    icon: 'lucide:shield',
    summary: 'Catch code & gold orbs for combos, dodge red bugs.',
    accentFrom: '#ea580c',
    accentTo: '#c2410c',
  },
];

function readBestScore(key: string): number {
  try {
    const val = Number(window.localStorage.getItem(key) || '0');
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(key: string, val: number): void {
  try {
    window.localStorage.setItem(key, String(Math.floor(val)));
  } catch {
    // Ignore storage quota issues
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/* ============================================================
   GAME 1: FLAME RUNNER
============================================================ */
function FlameRunnerGame({
  soundEnabled,
  onBestChange,
  onRunFinished,
}: {
  soundEnabled: boolean;
  onBestChange: (score: number) => void;
  onRunFinished: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readBestScore(STORAGE_KEYS.runner));

  const stateRef = useRef({
    status: 'idle' as 'idle' | 'playing' | 'over',
    playerY: 0,
    vy: 0,
    jumpsLeft: 2,
    score: 0,
    spawnTimer: 0.9,
    orbTimer: 1.4,
    obstacles: [] as { x: number; w: number; h: number }[],
    orbs: [] as { x: number; y: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number }[],
  });

  const GROUND_Y = 236;
  const WIDTH = 640;
  const HEIGHT = 292;
  const PLAYER_X = 86;
  const PLAYER_SIZE = 30;

  const triggerJump = useCallback(() => {
    const st = stateRef.current;
    if (st.status === 'idle' || st.status === 'over') {
      st.status = 'playing';
      st.playerY = GROUND_Y - PLAYER_SIZE;
      st.vy = -440;
      st.jumpsLeft = 1;
      st.score = 0;
      st.spawnTimer = 0.9;
      st.orbTimer = 1.2;
      st.obstacles = [];
      st.orbs = [];
      st.particles = [];
      setScore(0);
      setStatus('playing');
      if (soundEnabled) soundEngine.playSfx('jump');
      return;
    }
    if (st.jumpsLeft > 0) {
      st.vy = -425;
      st.jumpsLeft -= 1;
      if (soundEnabled) soundEngine.playSfx('jump');
      for (let i = 0; i < 6; i++) {
        st.particles.push({
          x: PLAYER_X + PLAYER_SIZE / 2,
          y: st.playerY + PLAYER_SIZE,
          vx: (Math.random() - 0.5) * 140,
          vy: 20 + Math.random() * 80,
          life: 0.35,
        });
      }
    }
  }, [soundEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;
    st.playerY = GROUND_Y - PLAYER_SIZE;
    let rafId = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;

      if (st.status === 'playing') {
        const speed = computeRunnerSpeed(st.score);
        st.vy += 1260 * dt;
        st.playerY += st.vy * dt;
        if (st.playerY >= GROUND_Y - PLAYER_SIZE) {
          st.playerY = GROUND_Y - PLAYER_SIZE;
          st.vy = 0;
          st.jumpsLeft = 2;
        }

        st.score += dt * 10;
        setScore(Math.floor(st.score));

        st.spawnTimer -= dt;
        if (st.spawnTimer <= 0) {
          const h = 28 + Math.random() * 34;
          const w = 18 + Math.random() * 14;
          st.obstacles.push({ x: WIDTH + 16, w, h });
          st.spawnTimer = Math.max(0.68, 1.45 - speed / 680) + Math.random() * 0.45;
        }

        st.orbTimer -= dt;
        if (st.orbTimer <= 0) {
          st.orbs.push({ x: WIDTH + 20, y: GROUND_Y - 58 - Math.random() * 72 });
          st.orbTimer = 1.6 + Math.random() * 1.4;
        }

        const pBox = {
          x: PLAYER_X + 4,
          y: st.playerY + 4,
          w: PLAYER_SIZE - 8,
          h: PLAYER_SIZE - 6,
        };

        for (let i = st.obstacles.length - 1; i >= 0; i--) {
          const ob = st.obstacles[i];
          ob.x -= speed * dt;
          if (ob.x + ob.w < -10) {
            st.obstacles.splice(i, 1);
            continue;
          }
          if (
            rectsOverlap(pBox, {
              x: ob.x,
              y: GROUND_Y - ob.h,
              w: ob.w,
              h: ob.h,
            })
          ) {
            st.status = 'over';
            setStatus('over');
            if (soundEnabled) soundEngine.playSfx('hit');
            const finalScore = Math.floor(st.score);
            const nextBest = updateHighScore(readBestScore(STORAGE_KEYS.runner), finalScore);
            saveBestScore(STORAGE_KEYS.runner, nextBest);
            setBest(nextBest);
            onBestChange(nextBest);
            onRunFinished(finalScore);
          }
        }

        for (let i = st.orbs.length - 1; i >= 0; i--) {
          const orb = st.orbs[i];
          orb.x -= speed * dt;
          if (orb.x < -20) {
            st.orbs.splice(i, 1);
            continue;
          }
          if (
            rectsOverlap(pBox, {
              x: orb.x - 10,
              y: orb.y - 10,
              w: 20,
              h: 20,
            })
          ) {
            st.orbs.splice(i, 1);
            st.score += 15;
            if (soundEnabled) soundEngine.playSfx('score');
            for (let k = 0; k < 8; k++) {
              st.particles.push({
                x: orb.x,
                y: orb.y,
                vx: (Math.random() - 0.5) * 180,
                vy: (Math.random() - 0.5) * 180,
                life: 0.45,
              });
            }
          }
        }
      }

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }

      ctx.fillStyle = '#0D0C10';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Subtle starfield / grid horizon
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < WIDTH; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, GROUND_Y);
        ctx.stroke();
      }

      const glow = ctx.createRadialGradient(WIDTH * 0.5, GROUND_Y, 20, WIDTH * 0.5, GROUND_Y, 300);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
      glow.addColorStop(1, 'rgba(13, 12, 16, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.fillStyle = '#18161E';
      ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(WIDTH, GROUND_Y);
      ctx.stroke();

      for (const orb of st.orbs) {
        ctx.fillStyle = '#FDBA74';
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      for (const ob of st.obstacles) {
        const grad = ctx.createLinearGradient(0, GROUND_Y - ob.h, 0, GROUND_Y);
        grad.addColorStop(0, '#FB923C');
        grad.addColorStop(1, '#9A3412');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(ob.x, GROUND_Y - ob.h, ob.w, ob.h, [6, 6, 0, 0]);
        ctx.fill();
      }

      const pGrad = ctx.createLinearGradient(
        PLAYER_X,
        st.playerY,
        PLAYER_X + PLAYER_SIZE,
        st.playerY + PLAYER_SIZE,
      );
      pGrad.addColorStop(0, '#FDBA74');
      pGrad.addColorStop(0.5, '#F97316');
      pGrad.addColorStop(1, '#EA580C');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(PLAYER_X, st.playerY, PLAYER_SIZE, PLAYER_SIZE, 8);
      ctx.fill();

      ctx.fillStyle = '#111015';
      ctx.fillRect(PLAYER_X + 18, st.playerY + 9, 4, 6);
      ctx.fillRect(PLAYER_X + 24, st.playerY + 9, 4, 6);

      for (const pt of st.particles) {
        ctx.fillStyle = `rgba(253, 186, 116, ${Math.max(0, pt.life * 2)})`;
        ctx.fillRect(pt.x, pt.y, 4, 4);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [onBestChange, onRunFinished, soundEnabled]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-mono-tabular">
          <span className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-1.5 text-[#57534E]">
            Score <strong className="text-[#1C1917] text-sm ml-1">{score}</strong>
          </span>
          <span className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-orange-700">
            Best <strong className="text-orange-600 text-sm ml-1">{best}</strong>
          </span>
        </div>
        <span className="text-xs font-semibold text-[#6A645B]">
          Tap / Space / W to double-jump · Orbs +15
        </span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/15 bg-[#0D0C10] shadow-xl">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={(e) => {
            e.preventDefault();
            triggerJump();
          }}
          className="w-full h-auto block cursor-pointer touch-none select-none"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/62 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center mb-2.5 shadow-lg shadow-orange-950/60">
              <iconify-icon icon="lucide:flame" width="20" height="20" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {status === 'over' ? `Run Over · ${score} pts` : 'Flame Runner'}
            </h3>
            <p className="mt-1 text-xs text-[#D6D1C7] max-w-xs">
              Double-jump over ember pillars and grab glowing orbs for +15 pts.
            </p>
            <button
              type="button"
              onClick={triggerJump}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:play" width="14" height="14" />
              <span>{status === 'over' ? 'Play Again' : 'Start Run'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex sm:hidden justify-center">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerJump();
          }}
          className="w-full py-3 rounded-2xl bg-[#141317] text-white text-xs font-bold active:scale-[0.98] transition-transform cursor-pointer inline-flex items-center justify-center gap-2"
        >
          <iconify-icon icon="lucide:arrow-up" width="15" height="15" />
          <span>{status === 'playing' ? 'Jump / Double-Jump' : 'Tap to Start'}</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   GAME 2: CODE BLOCK BREAKER
============================================================ */
function CodeBlockBreakerGame({
  soundEnabled,
  onBestChange,
  onRunFinished,
}: {
  soundEnabled: boolean;
  onBestChange: (score: number) => void;
  onRunFinished: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'won' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(() => readBestScore(STORAGE_KEYS.breaker));

  const WIDTH = 640;
  const HEIGHT = 340;
  const PADDLE_W = 104;
  const PADDLE_H = 12;
  const PADDLE_Y = HEIGHT - 28;
  const BALL_R = 7;

  const stateRef = useRef({
    status: 'idle' as 'idle' | 'playing' | 'won' | 'over',
    paddleX: (WIDTH - PADDLE_W) / 2,
    ballX: WIDTH / 2,
    ballY: PADDLE_Y - 12,
    vx: 190,
    vy: -250,
    score: 0,
    lives: 3,
    moveLeft: false,
    moveRight: false,
    bricks: createBreakerBricks(WIDTH, 4, 8) as BrickDef[],
  });

  const startGame = useCallback(() => {
    const st = stateRef.current;
    st.status = 'playing';
    st.paddleX = (WIDTH - PADDLE_W) / 2;
    st.ballX = WIDTH / 2;
    st.ballY = PADDLE_Y - 14;
    st.vx = 185 * (Math.random() > 0.5 ? 1 : -1);
    st.vy = -265;
    st.score = 0;
    st.lives = 3;
    st.bricks = createBreakerBricks(WIDTH, 4, 8);
    setScore(0);
    setLives(3);
    setStatus('playing');
    if (soundEnabled) soundEngine.playSfx('ping');
  }, [soundEnabled]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.moveLeft = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.moveRight = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.moveLeft = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.moveRight = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const handlePointerMove = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaledX = ((clientX - rect.left) / rect.width) * WIDTH;
    stateRef.current.paddleX = clampPaddleX(scaledX - PADDLE_W / 2, PADDLE_W, WIDTH);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;
    let rafId = 0;
    let prev = performance.now();
    const ROW_COLORS = ['#FDBA74', '#FB923C', '#F97316', '#EA580C'];

    const draw = (now: number) => {
      const dt = Math.min(0.035, (now - prev) / 1000);
      prev = now;

      if (st.status === 'playing') {
        if (st.moveLeft) st.paddleX = clampPaddleX(st.paddleX - 420 * dt, PADDLE_W, WIDTH);
        if (st.moveRight) st.paddleX = clampPaddleX(st.paddleX + 420 * dt, PADDLE_W, WIDTH);

        st.ballX += st.vx * dt;
        st.ballY += st.vy * dt;

        if (st.ballX - BALL_R <= 0) {
          st.ballX = BALL_R;
          st.vx = Math.abs(st.vx);
        } else if (st.ballX + BALL_R >= WIDTH) {
          st.ballX = WIDTH - BALL_R;
          st.vx = -Math.abs(st.vx);
        }
        if (st.ballY - BALL_R <= 0) {
          st.ballY = BALL_R;
          st.vy = Math.abs(st.vy);
        }

        if (
          st.vy > 0 &&
          rectsOverlap(
            { x: st.ballX - BALL_R, y: st.ballY - BALL_R, w: BALL_R * 2, h: BALL_R * 2 },
            { x: st.paddleX, y: PADDLE_Y, w: PADDLE_W, h: PADDLE_H },
          )
        ) {
          st.ballY = PADDLE_Y - BALL_R;
          st.vy = -Math.abs(st.vy);
          st.vx = computeBreakerBounceVx(st.ballX, st.paddleX, PADDLE_W, 300);
          if (soundEnabled) soundEngine.playSfx('soft');
        }

        let remaining = 0;
        for (const brick of st.bricks) {
          if (!brick.alive) continue;
          remaining += 1;
          if (
            rectsOverlap(
              { x: st.ballX - BALL_R, y: st.ballY - BALL_R, w: BALL_R * 2, h: BALL_R * 2 },
              brick,
            )
          ) {
            brick.alive = false;
            remaining -= 1;
            st.vy = -st.vy;
            st.score += 20;
            setScore(st.score);
            if (soundEnabled) soundEngine.playSfx('score');
            const prevBest = readBestScore(STORAGE_KEYS.breaker);
            const nextBest = updateHighScore(prevBest, st.score);
            if (nextBest > prevBest) {
              saveBestScore(STORAGE_KEYS.breaker, nextBest);
              setBest(nextBest);
              onBestChange(nextBest);
            }
            break;
          }
        }

        if (remaining === 0) {
          st.status = 'won';
          setStatus('won');
          if (soundEnabled) soundEngine.playSfx('unlock');
          onRunFinished(st.score);
        }

        if (st.ballY - BALL_R > HEIGHT) {
          st.lives -= 1;
          setLives(st.lives);
          if (st.lives <= 0) {
            st.status = 'over';
            setStatus('over');
            if (soundEnabled) soundEngine.playSfx('hit');
            onRunFinished(st.score);
          } else {
            st.ballX = st.paddleX + PADDLE_W / 2;
            st.ballY = PADDLE_Y - 14;
            st.vx = 185 * (Math.random() > 0.5 ? 1 : -1);
            st.vy = -265;
            if (soundEnabled) soundEngine.playSfx('hit');
          }
        }
      }

      ctx.fillStyle = '#0D0C10';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      for (const brick of st.bricks) {
        if (!brick.alive) continue;
        ctx.fillStyle = ROW_COLORS[brick.row % ROW_COLORS.length];
        ctx.beginPath();
        ctx.roundRect(brick.x, brick.y, brick.w, brick.h, 6);
        ctx.fill();
        ctx.fillStyle = '#111015';
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(brick.label, brick.x + brick.w / 2, brick.y + brick.h / 2);
      }

      const pGrad = ctx.createLinearGradient(st.paddleX, PADDLE_Y, st.paddleX + PADDLE_W, PADDLE_Y);
      pGrad.addColorStop(0, '#FDBA74');
      pGrad.addColorStop(0.5, '#F97316');
      pGrad.addColorStop(1, '#EA580C');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(st.paddleX, PADDLE_Y, PADDLE_W, PADDLE_H, 6);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.ballX, st.ballY, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [onBestChange, onRunFinished, soundEnabled]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-mono-tabular">
          <span className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-1.5 text-[#57534E]">
            Score <strong className="text-[#1C1917] text-sm ml-1">{score}</strong>
          </span>
          <span className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-rose-700 inline-flex items-center gap-1">
            <iconify-icon icon="lucide:heart" width="12" height="12" />
            <strong className="text-sm">{lives}</strong>
          </span>
          <span className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-orange-700">
            Best <strong className="text-orange-600 text-sm ml-1">{best}</strong>
          </span>
        </div>
        <span className="text-xs font-semibold text-[#6A645B]">
          Drag / Mouse / Arrow keys
        </span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/15 bg-[#0D0C10] shadow-xl">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerMove={(e) => handlePointerMove(e.clientX)}
          onPointerDown={(e) => handlePointerMove(e.clientX)}
          className="w-full h-auto block cursor-pointer touch-none select-none"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/62 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center mb-2.5 shadow-lg shadow-orange-950/60">
              <iconify-icon icon="lucide:layout-grid" width="20" height="20" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {status === 'won'
                ? 'Stack Cleared!'
                : status === 'over'
                  ? `Game Over · ${score} pts`
                  : 'Code Block Breaker'}
            </h3>
            <p className="mt-1 text-xs text-[#D6D1C7] max-w-xs">
              Clear every HTML, CSS, JS, TS, PY, C++, UI, and 3D block.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:play" width="14" height="14" />
              <span>{status === 'idle' ? 'Start Game' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex sm:hidden gap-2">
        <button
          type="button"
          onPointerDown={() => (stateRef.current.moveLeft = true)}
          onPointerUp={() => (stateRef.current.moveLeft = false)}
          onPointerLeave={() => (stateRef.current.moveLeft = false)}
          className="flex-1 py-3 rounded-2xl bg-[#141317] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Left</span>
        </button>
        <button
          type="button"
          onPointerDown={() => (stateRef.current.moveRight = true)}
          onPointerUp={() => (stateRef.current.moveRight = false)}
          onPointerLeave={() => (stateRef.current.moveRight = false)}
          className="flex-1 py-3 rounded-2xl bg-[#141317] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Right</span>
          <iconify-icon icon="lucide:arrow-right" width="15" height="15" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   GAME 3: EMBER SNAKE
============================================================ */
function EmberSnakeGame({
  soundEnabled,
  onBestChange,
  onRunFinished,
}: {
  soundEnabled: boolean;
  onBestChange: (score: number) => void;
  onRunFinished: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [length, setLength] = useState(3);
  const [best, setBest] = useState(() => readBestScore(STORAGE_KEYS.snake));

  const COLS = 24;
  const ROWS = 14;
  const CELL = 26;
  const WIDTH = COLS * CELL;
  const HEIGHT = ROWS * CELL;

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const stateRef = useRef({
    status: 'idle' as 'idle' | 'playing' | 'over',
    body: [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 },
    ] as GridPoint[],
    dir: 'right' as SnakeDir,
    nextDir: 'right' as SnakeDir,
    food: { x: 16, y: 7 } as GridPoint,
    score: 0,
    accMs: 0,
  });

  const queueDir = useCallback((dir: SnakeDir) => {
    const st = stateRef.current;
    if (st.status !== 'playing') return;
    if (!isOppositeSnakeDir(st.dir, dir)) {
      st.nextDir = dir;
    }
  }, []);

  const startGame = useCallback(() => {
    const initialBody: GridPoint[] = [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 },
    ];
    const st = stateRef.current;
    st.status = 'playing';
    st.body = initialBody;
    st.dir = 'right';
    st.nextDir = 'right';
    st.food = spawnSnakeFood(COLS, ROWS, initialBody);
    st.score = 0;
    st.accMs = 0;
    setScore(0);
    setLength(initialBody.length);
    setStatus('playing');
    if (soundEnabled) soundEngine.playSfx('ping');
  }, [soundEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        queueDir('up');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        queueDir('down');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        queueDir('left');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        queueDir('right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queueDir]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;
    let rafId = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      const dtMs = Math.min(80, now - prev);
      prev = now;

      if (st.status === 'playing') {
        st.accMs += dtMs;
        const stepMs = computeSnakeStepMs(st.score);
        if (st.accMs >= stepMs) {
          st.accMs -= stepMs;
          st.dir = st.nextDir;
          const result = stepSnake(st.body, st.dir, COLS, ROWS, st.food);
          if (result.collided) {
            st.status = 'over';
            setStatus('over');
            if (soundEnabled) soundEngine.playSfx('hit');
            const nextBest = updateHighScore(readBestScore(STORAGE_KEYS.snake), st.score);
            saveBestScore(STORAGE_KEYS.snake, nextBest);
            setBest(nextBest);
            onBestChange(nextBest);
            onRunFinished(st.score);
          } else {
            st.body = result.nextBody;
            setLength(st.body.length);
            if (result.ate) {
              st.score += 15;
              setScore(st.score);
              st.food = spawnSnakeFood(COLS, ROWS, st.body);
              if (soundEnabled) soundEngine.playSfx('score');
              const prevBest = readBestScore(STORAGE_KEYS.snake);
              const nextBest = updateHighScore(prevBest, st.score);
              if (nextBest > prevBest) {
                saveBestScore(STORAGE_KEYS.snake, nextBest);
                setBest(nextBest);
                onBestChange(nextBest);
              }
            }
          }
        }
      }

      ctx.fillStyle = '#0D0C10';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Subtle dark grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL, 0);
        ctx.lineTo(x * CELL, HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL);
        ctx.lineTo(WIDTH, y * CELL);
        ctx.stroke();
      }

      // Food glowing orb
      const fx = st.food.x * CELL + CELL / 2;
      const fy = st.food.y * CELL + CELL / 2;
      const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, CELL * 0.65);
      fg.addColorStop(0, 'rgba(253, 186, 116, 0.95)');
      fg.addColorStop(0.55, 'rgba(249, 115, 22, 0.45)');
      fg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, CELL * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(fx, fy, CELL * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // Snake segments
      st.body.forEach((seg, idx) => {
        const isHead = idx === 0;
        const pad = isHead ? 2 : 3;
        ctx.fillStyle = isHead
          ? '#F97316'
          : idx % 2 === 0
            ? '#FB923C'
            : '#EA580C';
        ctx.beginPath();
        ctx.roundRect(
          seg.x * CELL + pad,
          seg.y * CELL + pad,
          CELL - pad * 2,
          CELL - pad * 2,
          isHead ? 7 : 5,
        );
        ctx.fill();

        if (isHead) {
          ctx.fillStyle = '#111015';
          const ex = seg.x * CELL + CELL / 2;
          const ey = seg.y * CELL + CELL / 2;
          ctx.beginPath();
          ctx.arc(ex - 4, ey - 3, 2, 0, Math.PI * 2);
          ctx.arc(ex + 4, ey - 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [onBestChange, onRunFinished, soundEnabled]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-mono-tabular">
          <span className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-1.5 text-[#57534E]">
            Score <strong className="text-[#1C1917] text-sm ml-1">{score}</strong>
          </span>
          <span className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-1.5 text-[#57534E]">
            Length <strong className="text-[#1C1917] text-sm ml-1">{length}</strong>
          </span>
          <span className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-orange-700">
            Best <strong className="text-orange-600 text-sm ml-1">{best}</strong>
          </span>
        </div>
        <span className="text-xs font-semibold text-[#6A645B]">
          Arrow keys / WASD / Swipe
        </span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/15 bg-[#0D0C10] shadow-xl">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStartRef.current;
            const t = e.changedTouches[0];
            if (!start || !t) return;
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            if (Math.hypot(dx, dy) < 20) return;
            if (Math.abs(dx) > Math.abs(dy)) queueDir(dx > 0 ? 'right' : 'left');
            else queueDir(dy > 0 ? 'down' : 'up');
            touchStartRef.current = null;
          }}
          className="w-full h-auto block cursor-pointer touch-none select-none"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/62 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center mb-2.5 shadow-lg shadow-orange-950/60">
              <iconify-icon icon="lucide:zap" width="20" height="20" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {status === 'over' ? `Run Over · ${score} pts` : 'Ember Snake'}
            </h3>
            <p className="mt-1 text-xs text-[#D6D1C7] max-w-xs">
              Collect glowing ember orbs to grow longer and ramp up speed.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:play" width="14" height="14" />
              <span>{status === 'idle' ? 'Start Snake' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Touch-friendly D-pad for mobile & mouse players */}
      <div className="grid grid-cols-3 gap-2 max-w-[216px] mx-auto pt-1 sm:hidden">
        <div />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDir('up');
          }}
          aria-label="Move up"
          className="h-11 rounded-xl bg-[#141317] text-white inline-flex items-center justify-center active:bg-orange-600 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-up" width="17" height="17" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDir('left');
          }}
          aria-label="Move left"
          className="h-11 rounded-xl bg-[#141317] text-white inline-flex items-center justify-center active:bg-orange-600 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="17" height="17" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDir('down');
          }}
          aria-label="Move down"
          className="h-11 rounded-xl bg-[#141317] text-white inline-flex items-center justify-center active:bg-orange-600 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-down" width="17" height="17" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDir('right');
          }}
          aria-label="Move right"
          className="h-11 rounded-xl bg-[#141317] text-white inline-flex items-center justify-center active:bg-orange-600 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-right" width="17" height="17" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   GAME 4: CODE CATCHER
============================================================ */
function CodeCatcherGame({
  soundEnabled,
  onBestChange,
  onRunFinished,
}: {
  soundEnabled: boolean;
  onBestChange: (score: number) => void;
  onRunFinished: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(() => readBestScore(STORAGE_KEYS.catcher));

  const WIDTH = 640;
  const HEIGHT = 340;
  const BASKET_W = 92;
  const BASKET_H = 16;
  const BASKET_Y = HEIGHT - 34;

  const stateRef = useRef({
    status: 'idle' as 'idle' | 'playing' | 'over',
    basketX: (WIDTH - BASKET_W) / 2,
    moveLeft: false,
    moveRight: false,
    score: 0,
    lives: 3,
    combo: 0,
    spawnTimer: 0.65,
    drops: [] as {
      x: number;
      y: number;
      vy: number;
      kind: 'code' | 'gold' | 'bug';
      label: string;
    }[],
  });

  const LABELS = ['TS', 'JS', 'PY', 'UI', '3D', 'C#'];

  const startGame = useCallback(() => {
    const st = stateRef.current;
    st.status = 'playing';
    st.basketX = (WIDTH - BASKET_W) / 2;
    st.score = 0;
    st.lives = 3;
    st.combo = 0;
    st.spawnTimer = 0.55;
    st.drops = [];
    setScore(0);
    setLives(3);
    setCombo(0);
    setStatus('playing');
    if (soundEnabled) soundEngine.playSfx('ping');
  }, [soundEnabled]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.moveLeft = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.moveRight = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.moveLeft = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.moveRight = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const handlePointerMove = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaledX = ((clientX - rect.left) / rect.width) * WIDTH;
    stateRef.current.basketX = clampCatcherX(scaledX - BASKET_W / 2, BASKET_W, WIDTH);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;
    let rafId = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;

      if (st.status === 'playing') {
        if (st.moveLeft) st.basketX = clampCatcherX(st.basketX - 420 * dt, BASKET_W, WIDTH);
        if (st.moveRight) st.basketX = clampCatcherX(st.basketX + 420 * dt, BASKET_W, WIDTH);

        st.spawnTimer -= dt;
        if (st.spawnTimer <= 0) {
          const r = Math.random();
          const kind: 'code' | 'gold' | 'bug' =
            r < 0.25 ? 'bug' : r < 0.42 ? 'gold' : 'code';
          const speedBoost = Math.min(180, Math.floor(st.score / 50) * 18);
          st.drops.push({
            x: 28 + Math.random() * (WIDTH - 56),
            y: -22,
            vy: (kind === 'gold' ? 210 : kind === 'bug' ? 190 : 160) + speedBoost + Math.random() * 40,
            kind,
            label:
              kind === 'bug'
                ? 'BUG'
                : kind === 'gold'
                  ? '★'
                  : LABELS[Math.floor(Math.random() * LABELS.length)],
          });
          st.spawnTimer = Math.max(0.32, 0.78 - Math.floor(st.score / 80) * 0.06);
        }

        const basketBox = {
          x: st.basketX,
          y: BASKET_Y,
          w: BASKET_W,
          h: BASKET_H,
        };

        for (let i = st.drops.length - 1; i >= 0; i--) {
          const d = st.drops[i];
          d.y += d.vy * dt;

          if (rectsOverlap(basketBox, { x: d.x - 14, y: d.y - 14, w: 28, h: 28 })) {
            st.drops.splice(i, 1);
            if (d.kind === 'bug') {
              st.combo = 0;
              st.lives -= 1;
              setCombo(0);
              setLives(st.lives);
              if (soundEnabled) soundEngine.playSfx('hit');
              if (st.lives <= 0) {
                st.status = 'over';
                setStatus('over');
                const nextBest = updateHighScore(readBestScore(STORAGE_KEYS.catcher), st.score);
                saveBestScore(STORAGE_KEYS.catcher, nextBest);
                setBest(nextBest);
                onBestChange(nextBest);
                onRunFinished(st.score);
              }
            } else {
              st.combo += 1;
              const pts = computeCatcherPoints(d.kind, st.combo);
              st.score += pts;
              setCombo(st.combo);
              setScore(st.score);
              if (soundEnabled) soundEngine.playSfx('score');
              const prevBest = readBestScore(STORAGE_KEYS.catcher);
              const nextBest = updateHighScore(prevBest, st.score);
              if (nextBest > prevBest) {
                saveBestScore(STORAGE_KEYS.catcher, nextBest);
                setBest(nextBest);
                onBestChange(nextBest);
              }
            }
            continue;
          }

          if (d.y > HEIGHT + 24) {
            st.drops.splice(i, 1);
            if (d.kind !== 'bug' && st.combo > 0) {
              st.combo = 0;
              setCombo(0);
            }
          }
        }
      }

      ctx.fillStyle = '#0D0C10';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Floor glow
      const glow = ctx.createRadialGradient(
        st.basketX + BASKET_W / 2,
        BASKET_Y,
        10,
        st.basketX + BASKET_W / 2,
        BASKET_Y,
        140,
      );
      glow.addColorStop(0, 'rgba(249,115,22,0.22)');
      glow.addColorStop(1, 'rgba(13,12,16,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Drops
      for (const d of st.drops) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, 15, 0, Math.PI * 2);
        if (d.kind === 'bug') {
          ctx.fillStyle = '#E11D48';
          ctx.fill();
          ctx.strokeStyle = '#FDA4AF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (d.kind === 'gold') {
          ctx.fillStyle = '#F59E0B';
          ctx.fill();
          ctx.strokeStyle = '#FEF3C7';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#EA580C';
          ctx.fill();
          ctx.strokeStyle = '#FDBA74';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.label, d.x, d.y + 0.5);
      }

      // Catcher tray
      const grad = ctx.createLinearGradient(st.basketX, BASKET_Y, st.basketX + BASKET_W, BASKET_Y);
      grad.addColorStop(0, '#FDBA74');
      grad.addColorStop(0.5, '#F97316');
      grad.addColorStop(1, '#EA580C');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(st.basketX, BASKET_Y, BASKET_W, BASKET_H, 8);
      ctx.fill();
      ctx.fillStyle = '#111015';
      ctx.font = 'bold 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DEV TRAY', st.basketX + BASKET_W / 2, BASKET_Y + BASKET_H / 2 + 1);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [onBestChange, onRunFinished, soundEnabled]);

  const multiplier = Math.max(1, Math.min(4, 1 + Math.floor(combo / 4)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono-tabular">
          <span className="rounded-xl bg-[#FAF8F4] border border-[#1C1917]/10 px-3 py-1.5 text-[#57534E]">
            Score <strong className="text-[#1C1917] text-sm ml-1">{score}</strong>
          </span>
          <span className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-amber-800">
            x{multiplier} <span className="text-amber-600 ml-0.5">({combo})</span>
          </span>
          <span className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-rose-700 inline-flex items-center gap-1">
            <iconify-icon icon="lucide:heart" width="12" height="12" />
            <strong className="text-sm">{lives}</strong>
          </span>
          <span className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-orange-700">
            Best <strong className="text-orange-600 text-sm ml-1">{best}</strong>
          </span>
        </div>
        <span className="text-xs font-semibold text-[#6A645B]">
          Catch orbs &amp; stars · Dodge red BUGs
        </span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/15 bg-[#0D0C10] shadow-xl">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerMove={(e) => handlePointerMove(e.clientX)}
          onPointerDown={(e) => handlePointerMove(e.clientX)}
          className="w-full h-auto block cursor-pointer touch-none select-none"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/62 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-11 h-11 rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center mb-2.5 shadow-lg shadow-orange-950/60">
              <iconify-icon icon="lucide:shield" width="20" height="20" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {status === 'over' ? `Game Over · ${score} pts` : 'Code Catcher'}
            </h3>
            <p className="mt-1 text-xs text-[#D6D1C7] max-w-xs">
              Catch stack orbs (+10) &amp; gold stars (+25) to build combos. Avoid red bugs!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <iconify-icon icon="lucide:play" width="14" height="14" />
              <span>{status === 'idle' ? 'Start Catcher' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex sm:hidden gap-2">
        <button
          type="button"
          onPointerDown={() => (stateRef.current.moveLeft = true)}
          onPointerUp={() => (stateRef.current.moveLeft = false)}
          onPointerLeave={() => (stateRef.current.moveLeft = false)}
          className="flex-1 py-3 rounded-2xl bg-[#141317] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Left</span>
        </button>
        <button
          type="button"
          onPointerDown={() => (stateRef.current.moveRight = true)}
          onPointerUp={() => (stateRef.current.moveRight = false)}
          onPointerLeave={() => (stateRef.current.moveRight = false)}
          className="flex-1 py-3 rounded-2xl bg-[#141317] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Right</span>
          <iconify-icon icon="lucide:arrow-right" width="15" height="15" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ARCADE PAGE & PODIUM LEADERBOARD
============================================================ */
export function ArcadePage({ onNavigate }: ArcadePageProps) {
  const { user, isAdmin, signInWithGoogle } = useFirebase();
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('runner');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bests, setBests] = useState<Record<ArcadeGameId, number>>(() => ({
    runner: readBestScore(STORAGE_KEYS.runner),
    breaker: readBestScore(STORAGE_KEYS.breaker),
    snake: readBestScore(STORAGE_KEYS.snake),
    catcher: readBestScore(STORAGE_KEYS.catcher),
  }));

  const [leaderboard, setLeaderboard] = useState<ArcadeScoreRecord[]>([]);
  const [boardLoading, setBoardLoading] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [scoreCardPayload, setScoreCardPayload] =
    useState<ScoreCardPayload | null>(null);

  useEffect(() => {
    if (user?.displayName && !playerName) {
      setPlayerName(user.displayName.slice(0, 28));
    }
  }, [playerName, user]);

  const loadBoard = useCallback(async () => {
    setBoardLoading(true);
    try {
      const items = await fetchArcadeLeaderboard();
      setLeaderboard(items);
    } catch {
      // Keep previous list if offline
    } finally {
      setBoardLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const handleRunFinished = useCallback((finalScore: number) => {
    unlockAchievement('arcade_player');
    if (finalScore >= 100) {
      unlockAchievement('high_scorer');
    }
  }, []);

  const updateGameBest = useCallback((id: ArcadeGameId, score: number) => {
    setBests((prev) => ({ ...prev, [id]: Math.max(prev[id], score) }));
  }, []);

  const currentMeta =
    ARCADE_GAMES.find((g) => g.id === activeGame) ?? ARCADE_GAMES[0];
  const currentBest = bests[activeGame];
  const totalArcadePoints =
    bests.runner + bests.breaker + bests.snake + bests.catcher;

  const gameBoard = useMemo(
    () => rankLeaderboardEntries(leaderboard, activeGame, 10),
    [activeGame, leaderboard],
  );

  const podiumTop3 = gameBoard.slice(0, 3);
  const restBoard = gameBoard.slice(3);

  const handleSubmitScore = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitStatus(null);
    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }
    if (currentBest < 1) {
      setSubmitError('Play a round first to earn a score above 0.');
      return;
    }
    setSubmitting(true);
    try {
      await submitArcadeScore({
        uid: user.uid,
        playerName: playerName || user.displayName || 'Player',
        gameId: activeGame,
        score: currentBest,
      });
      setSubmitStatus(`Saved ${currentBest} pts to the global leaderboard!`);
      await loadBoard();
    } catch (err) {
      setSubmitError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not post your score right now. Check connection and retry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteScore = async (entryId: string) => {
    try {
      await deleteArcadeScore(entryId);
      setLeaderboard((prev) => prev.filter((item) => item.id !== entryId));
    } catch {
      // Ignore moderation errors silently
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 border-b-4 text-[#1C1917] hover:bg-orange-50 hover:border-orange-400 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <iconify-icon icon="lucide:arrow-left" width="15" height="15" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141317] text-white text-xs font-mono-tabular">
            <iconify-icon icon="lucide:trophy" width="13" height="13" className="text-orange-400" />
            <span className="text-zinc-400">Combined Best</span>
            <strong className="text-orange-400">{totalArcadePoints}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white border border-[#1C1917]/15 text-[#1C1917] hover:bg-orange-50 cursor-pointer"
          >
            <iconify-icon
              icon={soundEnabled ? 'lucide:volume-2' : 'lucide:volume-x'}
              width="14"
              height="14"
            />
            <span>SFX {soundEnabled ? 'On' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Studio Arcade Hero Banner */}
      <section className="rounded-3xl bg-[#111015] text-white border border-white/10 p-6 sm:p-8 shadow-xl overflow-hidden relative animate-fade-up">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-orange-gradient-warm"
        />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400">
              <iconify-icon icon="lucide:gamepad-2" width="15" height="15" />
              <span>Studio Arcade · 4 Playable Mini-Games</span>
            </div>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              Play, chase combos &amp;{' '}
              <span className="text-orange-gradient-light">
                claim the podium.
              </span>
            </h1>
            <p className="mt-2.5 text-sm text-[#C8C2B8] max-w-2xl">
              Four crisp, zero-dependency HTML5 Canvas games built for both desktop
              keyboards and mobile touch controls. Post your personal best to the
              live global Top 10 leaderboard.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-4 py-3 text-center">
              <div className="font-display font-mono-tabular text-xl font-bold text-orange-400">
                4
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Games
              </div>
            </div>
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-4 py-3 text-center">
              <div className="font-display font-mono-tabular text-xl font-bold text-white">
                {leaderboard.length}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Scores
              </div>
            </div>
            <div className="rounded-2xl bg-[#1A1822] border border-white/10 px-4 py-3 text-center">
              <div className="font-display font-mono-tabular text-xl font-bold text-amber-400">
                {totalArcadePoints}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Your Total
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Game Selector Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {ARCADE_GAMES.map((game) => {
          const active = activeGame === game.id;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                setActiveGame(game.id);
                setSubmitStatus(null);
                setSubmitError(null);
              }}
              className={`group text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col gap-3 ${
                active
                  ? 'bg-[#141317] text-white border-orange-500 shadow-lg -translate-y-0.5'
                  : 'bg-white text-[#1C1917] border-[#1C1917]/12 hover:border-orange-400 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                    active
                      ? 'bg-orange-gradient text-white'
                      : 'bg-orange-gradient-soft text-orange-600'
                  }`}
                >
                  <iconify-icon icon={game.icon} width="19" height="19" />
                </span>
                <span
                  className={`font-mono-tabular text-xs font-bold ${
                    active ? 'text-orange-400' : 'text-orange-600'
                  }`}
                >
                  Best {bests[game.id]}
                </span>
              </div>

              <div>
                <div className="font-display font-bold text-base leading-snug">
                  {game.title}
                </div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? 'text-[#B5AEA4]' : 'text-[#57534E]'
                  }`}
                >
                  {game.summary}
                </p>
              </div>

              <div
                className={`mt-auto pt-2 border-t flex items-center justify-between text-[10px] font-bold uppercase tracking-wider ${
                  active
                    ? 'border-white/10 text-zinc-400'
                    : 'border-[#1C1917]/8 text-[#78716C]'
                }`}
              >
                <span>{game.genre}</span>
                <span>{game.difficulty}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Arena + Podium Leaderboard */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-[#1C1917]/10 p-4 sm:p-6 shadow-sm">
          <div className="mb-4 pb-3 border-b border-[#1C1917]/8 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-orange-gradient text-white inline-flex items-center justify-center">
                <iconify-icon icon={currentMeta.icon} width="15" height="15" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1C1917] leading-tight">
                  {currentMeta.title}
                </h2>
                <div className="text-[11px] font-semibold text-[#6A645B]">
                  {currentMeta.genre} · {currentMeta.difficulty}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-tabular font-bold text-orange-600">
                Personal Best: {currentBest} pts
              </span>
              {currentBest > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const matchedRank = gameBoard.findIndex(
                      (e) =>
                        user && e.uid === user.uid && e.score === currentBest,
                    );
                    setScoreCardPayload({
                      gameId: activeGame,
                      score: currentBest,
                      playerName:
                        playerName.trim() ||
                        user?.displayName ||
                        'Studio Player',
                      rank: matchedRank >= 0 ? matchedRank + 1 : undefined,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-xl bg-[#141317] text-white hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  <iconify-icon icon="lucide:share-2" width="12" height="12" />
                  <span>Share Card</span>
                </button>
              )}
            </div>
          </div>

          {activeGame === 'runner' && (
            <FlameRunnerGame
              soundEnabled={soundEnabled}
              onBestChange={(s) => updateGameBest('runner', s)}
              onRunFinished={handleRunFinished}
            />
          )}
          {activeGame === 'breaker' && (
            <CodeBlockBreakerGame
              soundEnabled={soundEnabled}
              onBestChange={(s) => updateGameBest('breaker', s)}
              onRunFinished={handleRunFinished}
            />
          )}
          {activeGame === 'snake' && (
            <EmberSnakeGame
              soundEnabled={soundEnabled}
              onBestChange={(s) => updateGameBest('snake', s)}
              onRunFinished={handleRunFinished}
            />
          )}
          {activeGame === 'catcher' && (
            <CodeCatcherGame
              soundEnabled={soundEnabled}
              onBestChange={(s) => updateGameBest('catcher', s)}
              onRunFinished={handleRunFinished}
            />
          )}
        </div>

        {/* Elevated Podium Global Leaderboard */}
        <aside className="lg:col-span-4 rounded-3xl bg-[#111015] text-white border border-white/10 p-5 shadow-xl space-y-4 overflow-hidden relative">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-1 bg-orange-gradient-warm"
          />
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-400">
                <iconify-icon icon="lucide:trophy" width="13" height="13" />
                <span>Global Top 10</span>
              </div>
              <h2 className="font-display text-lg font-bold text-white mt-0.5">
                {currentMeta.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void loadBoard()}
              aria-label="Refresh leaderboard"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-orange-600 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <iconify-icon icon="lucide:rotate-ccw" width="14" height="14" />
            </button>
          </div>

          {boardLoading ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              Loading leaderboard...
            </div>
          ) : gameBoard.length === 0 ? (
            <div className="rounded-2xl bg-[#1A1822] border border-white/8 p-5 text-center text-xs text-zinc-400">
              <iconify-icon
                icon="lucide:crown"
                width="22"
                height="22"
                className="text-orange-400 mb-1.5"
              />
              <div>No global scores yet for {currentMeta.shortTitle}.</div>
              <div className="mt-0.5 text-zinc-500">Be the first champion!</div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Top 3 Podium */}
              <div className="grid grid-cols-3 gap-2 items-end pt-1">
                {[podiumTop3[1], podiumTop3[0], podiumTop3[2]].map((entry, slot) => {
                  const rank = slot === 1 ? 1 : slot === 0 ? 2 : 3;
                  if (!entry) {
                    return (
                      <div
                        key={`empty-${rank}`}
                        className={`rounded-2xl bg-[#181620]/60 border border-dashed border-white/10 p-2 text-center ${
                          rank === 1 ? 'min-h-[118px]' : 'min-h-[96px]'
                        } flex flex-col items-center justify-center text-[10px] text-zinc-500`}
                      >
                        <span>#{rank}</span>
                        <span className="mt-0.5">Open</span>
                      </div>
                    );
                  }
                  const tone =
                    rank === 1
                      ? 'bg-gradient-to-b from-amber-500/30 to-orange-950/60 border-amber-400/70 min-h-[122px]'
                      : rank === 2
                        ? 'bg-[#1D1B26] border-zinc-400/50 min-h-[104px]'
                        : 'bg-[#1A1821] border-orange-700/55 min-h-[96px]';
                  const badgeBg =
                    rank === 1
                      ? 'bg-amber-400 text-black'
                      : rank === 2
                        ? 'bg-zinc-200 text-black'
                        : 'bg-orange-700 text-white';

                  return (
                    <div
                      key={entry.id}
                      className={`relative rounded-2xl border p-2.5 text-center flex flex-col items-center justify-between ${tone}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-[10px] font-bold inline-flex items-center justify-center font-mono-tabular ${badgeBg}`}
                      >
                        {rank === 1 ? (
                          <iconify-icon icon="lucide:crown" width="12" height="12" />
                        ) : (
                          rank
                        )}
                      </span>
                      <div className="my-1.5 w-8 h-8 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-white inline-flex items-center justify-center">
                        {getInitials(entry.playerName)}
                      </div>
                      <div className="w-full text-[11px] font-bold text-white truncate">
                        {entry.playerName}
                      </div>
                      <div className="font-mono-tabular text-xs font-bold text-orange-400">
                        {entry.score}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setScoreCardPayload({
                            gameId: activeGame,
                            score: entry.score,
                            playerName: entry.playerName,
                            rank,
                          })
                        }
                        aria-label={`Share ${entry.playerName}'s score card`}
                        className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/8 hover:bg-orange-600 text-[10px] font-bold text-zinc-200 hover:text-white transition-colors cursor-pointer"
                      >
                        <iconify-icon icon="lucide:share-2" width="10" height="10" />
                        <span>Card</span>
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteScore(entry.id)}
                          aria-label={`Remove ${entry.playerName}'s score`}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white inline-flex items-center justify-center p-0 shrink-0 hover:bg-rose-500 cursor-pointer"
                        >
                          <iconify-icon icon="lucide:x" width="12" height="12" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Ranks 4–10 */}
              {restBoard.length > 0 && (
                <ol className="space-y-1.5">
                  {restBoard.map((entry, idx) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#1A1822] border border-white/8 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-white/10 text-zinc-300 font-mono-tabular text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                          {idx + 4}
                        </span>
                        <span className="font-semibold text-white truncate">
                          {entry.playerName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-tabular font-bold text-orange-400">
                          {entry.score}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setScoreCardPayload({
                              gameId: activeGame,
                              score: entry.score,
                              playerName: entry.playerName,
                              rank: idx + 4,
                            })
                          }
                          aria-label={`Share ${entry.playerName}'s score card`}
                          className="w-6 h-6 rounded-full bg-white/8 text-zinc-300 hover:bg-orange-600 hover:text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                        >
                          <iconify-icon icon="lucide:share-2" width="11" height="11" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteScore(entry.id)}
                            aria-label={`Remove ${entry.playerName}'s score`}
                            className="w-6 h-6 rounded-full bg-white/10 text-zinc-300 hover:bg-rose-600 hover:text-white inline-flex items-center justify-center p-0 shrink-0 transition-colors cursor-pointer"
                          >
                            <iconify-icon icon="lucide:x" width="12" height="12" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* Post High Score Form */}
          <form
            onSubmit={handleSubmitScore}
            className="pt-3.5 border-t border-white/10 space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Post Your Best</span>
              <span className="font-mono-tabular font-bold text-orange-400">
                {currentBest} pts
              </span>
            </div>
            <input
              type="text"
              maxLength={32}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your player name"
              className="w-full rounded-xl bg-[#0A0A0D] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-2 focus:outline-orange-500"
            />
            {submitStatus && (
              <p className="text-[11px] font-semibold text-emerald-400">
                {submitStatus}
              </p>
            )}
            {submitError && (
              <p className="text-[11px] font-semibold text-rose-400">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-xs font-bold text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
            >
              {!user
                ? 'Sign in with Google to Post'
                : submitting
                  ? 'Posting Score...'
                  : 'Submit High Score'}
            </button>
          </form>
        </aside>
      </div>

      <ScoreCardModal
        payload={scoreCardPayload}
        onClose={() => setScoreCardPayload(null)}
      />
    </div>
  );
}
