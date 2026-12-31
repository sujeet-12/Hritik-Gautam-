/**
 * Pure simulation helpers for the portfolio Mini-Game Arcade.
 * Decoupled from Canvas/React for fast deterministic unit testing.
 */

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function rectsOverlap(a: RectBox, b: RectBox): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function computeRunnerSpeed(score: number): number {
  const safeScore = Math.max(0, Number.isFinite(score) ? score : 0);
  return Math.min(540, 250 + Math.floor(safeScore / 12) * 16);
}

export function clampPaddleX(
  x: number,
  paddleWidth: number,
  arenaWidth: number,
): number {
  const maxX = Math.max(0, arenaWidth - paddleWidth);
  if (!Number.isFinite(x)) return maxX / 2;
  return Math.max(0, Math.min(maxX, x));
}

export function computeBreakerBounceVx(
  ballCenterX: number,
  paddleX: number,
  paddleWidth: number,
  baseSpeed: number,
): number {
  const safeWidth = Math.max(1, paddleWidth);
  const relative = (ballCenterX - (paddleX + safeWidth / 2)) / (safeWidth / 2);
  const clamped = Math.max(-0.92, Math.min(0.92, relative));
  return clamped * baseSpeed * 0.92;
}

export interface BrickDef extends RectBox {
  id: number;
  row: number;
  alive: boolean;
  label: string;
}

const BRICK_LABELS = ['HTML', 'CSS', 'JS', 'TS', 'PY', 'C++', 'UI', '3D'];

export function createBreakerBricks(
  arenaWidth: number,
  rows = 4,
  cols = 8,
): BrickDef[] {
  const padX = 20;
  const gap = 8;
  const topOffset = 46;
  const brickH = 24;
  const usableW = Math.max(120, arenaWidth - padX * 2 - gap * (cols - 1));
  const brickW = usableW / cols;

  const bricks: BrickDef[] = [];
  let id = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        id: id++,
        row: r,
        x: padX + c * (brickW + gap),
        y: topOffset + r * (brickH + gap),
        w: brickW,
        h: brickH,
        alive: true,
        label: BRICK_LABELS[(c + r) % BRICK_LABELS.length],
      });
    }
  }
  return bricks;
}

export function updateHighScore(currentBest: number, candidate: number): number {
  const best = Math.max(0, Math.floor(Number.isFinite(currentBest) ? currentBest : 0));
  const next = Math.max(0, Math.floor(Number.isFinite(candidate) ? candidate : 0));
  return Math.max(best, next);
}

/* ---------- Ember Snake helpers ---------- */

export interface GridPoint {
  x: number;
  y: number;
}

export type SnakeDir = 'up' | 'down' | 'left' | 'right';

export function isOppositeSnakeDir(a: SnakeDir, b: SnakeDir): boolean {
  return (
    (a === 'up' && b === 'down') ||
    (a === 'down' && b === 'up') ||
    (a === 'left' && b === 'right') ||
    (a === 'right' && b === 'left')
  );
}

export function stepSnake(
  body: GridPoint[],
  dir: SnakeDir,
  cols: number,
  rows: number,
  food: GridPoint,
): { nextBody: GridPoint[]; ate: boolean; collided: boolean } {
  const head = body[0];
  if (!head) return { nextBody: [], ate: false, collided: true };
  let nx = head.x;
  let ny = head.y;
  if (dir === 'up') ny -= 1;
  else if (dir === 'down') ny += 1;
  else if (dir === 'left') nx -= 1;
  else nx += 1;

  if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
    return { nextBody: body, ate: false, collided: true };
  }

  const ate = nx === food.x && ny === food.y;
  const checkSlice = ate ? body : body.slice(0, -1);
  if (checkSlice.some((seg) => seg.x === nx && seg.y === ny)) {
    return { nextBody: body, ate: false, collided: true };
  }

  const nextBody = [{ x: nx, y: ny }, ...(ate ? body : body.slice(0, -1))];
  return { nextBody, ate, collided: false };
}

export function spawnSnakeFood(
  cols: number,
  rows: number,
  occupied: GridPoint[],
  rng: () => number = Math.random,
): GridPoint {
  const used = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const open: GridPoint[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!used.has(`${x},${y}`)) {
        open.push({ x, y });
      }
    }
  }
  if (open.length === 0) return { x: 0, y: 0 };
  const idx = Math.floor(Math.max(0, Math.min(0.99999, rng())) * open.length);
  return open[idx];
}

export function computeSnakeStepMs(score: number): number {
  const safe = Math.max(0, Number.isFinite(score) ? score : 0);
  return Math.max(72, 150 - Math.floor(safe / 40) * 8);
}

/* ---------- Code Catcher helpers ---------- */

export function clampCatcherX(
  x: number,
  basketWidth: number,
  arenaWidth: number,
): number {
  return clampPaddleX(x, basketWidth, arenaWidth);
}

export function computeCatcherPoints(
  kind: 'code' | 'gold' | 'bug',
  combo: number,
): number {
  if (kind === 'bug') return 0;
  const mult = Math.max(1, Math.min(4, 1 + Math.floor(combo / 4)));
  return (kind === 'gold' ? 25 : 10) * mult;
}

