export interface PostcardOptions {
  rawDataUrl: string;
  moodLabel: string;
  seatLabel?: string;
  styled?: boolean;
}

/**
 * Composites a raw 3D Office WebGL PNG data URL into a crisp downloadable postcard
 * (1600×1040) with Hritik Gautam's studio branding, lighting mood, and date.
 */
export function buildOfficePostcardDataUrl(
  options: PostcardOptions,
): Promise<string> {
  if (!options.styled) {
    return Promise.resolve(options.rawDataUrl);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = 1600;
      const height = 1040;
      const pad = 44;
      const footerH = 112;
      const innerW = width - pad * 2;
      const innerH = height - pad * 2 - footerH;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(options.rawDataUrl);
        return;
      }

      // Deep studio background
      ctx.fillStyle = '#0D0C10';
      ctx.fillRect(0, 0, width, height);

      // Subtle top orange accent bar
      const topGrad = ctx.createLinearGradient(0, 0, width, 0);
      topGrad.addColorStop(0, '#EA580C');
      topGrad.addColorStop(0.5, '#FB923C');
      topGrad.addColorStop(1, '#FACC15');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, 6);

      // Rounded frame clip for the 3D render
      const r = 28;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, innerW, innerH, r);
      ctx.clip();

      // Cover-fit image into inner frame
      const srcRatio = img.width / Math.max(1, img.height);
      const dstRatio = innerW / Math.max(1, innerH);
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (srcRatio > dstRatio) {
        sw = img.height * dstRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / dstRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, pad, pad, innerW, innerH);
      ctx.restore();

      // Crisp border around photo
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, innerW, innerH, r);
      ctx.stroke();

      // Postcard footer metadata
      const fy = pad + innerH + 26;

      // Brand monogram square
      const badgeGrad = ctx.createLinearGradient(pad, fy, pad + 56, fy + 56);
      badgeGrad.addColorStop(0, '#EA580C');
      badgeGrad.addColorStop(1, '#F97316');
      ctx.fillStyle = badgeGrad;
      ctx.beginPath();
      ctx.roundRect(pad, fy, 56, 56, 14);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 28px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', pad + 28, fy + 29);

      // Left caption text
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#FAF8F4';
      ctx.font = '800 26px system-ui, -apple-system, sans-serif';
      ctx.fillText("Hritik's 3D Office Studio", pad + 74, fy + 4);

      ctx.fillStyle = '#A1A1AA';
      ctx.font = '600 17px system-ui, -apple-system, sans-serif';
      const subParts = ['Blender & Three.js', `${options.moodLabel} Lighting`];
      if (options.seatLabel) subParts.push(options.seatLabel);
      ctx.fillText(subParts.join(' · '), pad + 74, fy + 36);

      // Right date & signature
      const dateStr = new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date());

      ctx.textAlign = 'right';
      ctx.fillStyle = '#FB923C';
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.fillText('HRITIK GAUTAM · CHANDIGARH', width - pad, fy + 8);

      ctx.fillStyle = '#71717A';
      ctx.font = '600 16px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(`SNAPSHOT · ${dateStr.toUpperCase()}`, width - pad, fy + 38);

      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(options.rawDataUrl);
    img.src = options.rawDataUrl;
  });
}

export function triggerDataUrlDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
