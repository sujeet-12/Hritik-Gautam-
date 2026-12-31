import type { ArcadeGameId } from './officeLogic';
import { computeArcadeTier, formatGameTitle } from './studioLogic';

export interface ScoreCardOptions {
  gameId: ArcadeGameId;
  score: number;
  playerName: string;
  rank?: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Generates a 1200x630 PNG data URL suitable for sharing Arcade scores on X, LinkedIn, or WhatsApp.
 */
export function buildArcadeScoreCardDataUrl(opts: ScoreCardOptions): string {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const tier = computeArcadeTier(opts.gameId, opts.score);
  const gameTitle = formatGameTitle(opts.gameId);
  const cleanName = (opts.playerName || 'Studio Player').trim().slice(0, 32);
  const cleanScore = Math.max(0, Math.floor(opts.score));

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#09090C');
  bg.addColorStop(0.55, '#121118');
  bg.addColorStop(1, '#1A110C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Warm ember ambient glow
  const glowA = ctx.createRadialGradient(930, 210, 20, 930, 210, 420);
  glowA.addColorStop(0, 'rgba(249, 115, 22, 0.34)');
  glowA.addColorStop(0.55, 'rgba(234, 88, 12, 0.12)');
  glowA.addColorStop(1, 'rgba(10, 10, 14, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);

  const glowB = ctx.createRadialGradient(180, 560, 10, 180, 560, 320);
  glowB.addColorStop(0, 'rgba(251, 146, 60, 0.18)');
  glowB.addColorStop(1, 'rgba(10, 10, 14, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 34);
  ctx.fillStyle = 'rgba(18, 17, 24, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top orange accent strip
  const accent = ctx.createLinearGradient(42, 42, width - 42, 42);
  accent.addColorStop(0, '#FDBA74');
  accent.addColorStop(0.5, '#F97316');
  accent.addColorStop(1, '#EA580C');
  ctx.save();
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 34);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.fillRect(42, 42, width - 84, 10);
  ctx.restore();

  // Brand eyebrow
  ctx.fillStyle = '#FB923C';
  ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('HRITIK GAUTAM · STUDIO ARCADE', 92, 118);

  // Tier pill on right
  drawRoundedRect(ctx, width - 332, 92, 240, 52, 26);
  ctx.fillStyle = tier.accentBg;
  ctx.fill();
  ctx.strokeStyle = tier.colorHex;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tier.colorHex;
  ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tier.label.toUpperCase(), width - 212, 119);

  // Game title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F7F5F0';
  ctx.font = '700 54px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(gameTitle, 92, 208);

  // Big score readout
  const scoreGrad = ctx.createLinearGradient(92, 250, 520, 415);
  scoreGrad.addColorStop(0, '#FED7AA');
  scoreGrad.addColorStop(0.45, '#FB923C');
  scoreGrad.addColorStop(1, '#EA580C');
  ctx.fillStyle = scoreGrad;
  ctx.font = '800 132px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(String(cleanScore), 90, 342);

  const scoreMetrics = ctx.measureText(String(cleanScore));
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '700 30px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('PTS', 112 + scoreMetrics.width, 376);

  // Right emblem badge
  const cx = 960;
  const cy = 328;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(249,115,22,0.12)';
  ctx.fill();
  ctx.strokeStyle = tier.colorHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  if (opts.rank && opts.rank >= 1 && opts.rank <= 99) {
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '700 18px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('GLOBAL RANK', cx, cy - 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 68px ui-monospace, monospace';
    ctx.fillText(`#${opts.rank}`, cx, cy + 26);
  } else {
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '700 17px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('PERSONAL BEST', cx, cy - 26);
    ctx.fillStyle = tier.colorHex;
    ctx.font = '800 34px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(tier.id.toUpperCase(), cx, cy + 20);
  }

  // Divider line
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(92, 466);
  ctx.lineTo(width - 92, 466);
  ctx.stroke();

  // Player meta bottom row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#71717A';
  ctx.font = '700 16px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('PLAYER', 92, 504);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(cleanName, 92, 540);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#71717A';
  ctx.font = '700 16px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('BEAT MY SCORE IN THE ARCADE', width - 92, 504);
  ctx.fillStyle = '#FB923C';
  ctx.font = '700 24px ui-monospace, monospace';
  ctx.fillText('3D Portfolio · #/arcade', width - 92, 540);

  return canvas.toDataURL('image/png');
}

export async function dataUrlToPngBlob(dataUrl: string): Promise<Blob | null> {
  try {
    const res = await fetch(dataUrl);
    return await res.blob();
  } catch {
    return null;
  }
}
