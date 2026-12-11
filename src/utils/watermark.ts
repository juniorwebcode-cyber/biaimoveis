export type WatermarkPosition = 'corner' | 'center' | 'both';

export interface WatermarkOptions {
  enabled: boolean;
  position?: WatermarkPosition;
  brandName?: string;
  logoUrl?: string;
}

const ROOFLINE_PATH = 'M8 22L32 9L56 22';
const SUBBEAM_PATH = 'M16 25H48';
const MONOGRAM_B_PATH =
  'M22 30V51M22 30H31.5C34.8 30 37 31.8 37 34.6C37 37.1 35 38.8 32.2 39.2M22 39.4H32.6C36.1 39.4 38.6 41.5 38.6 44.7C38.6 48 36 50.2 32.2 50.2H22';
const MONOGRAM_L_PATH = 'M36.5 35.5V51H46.5';

function loadCorsImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const trimmed = src.trim();
    if (!trimmed) {
      resolve(null);
      return;
    }

    const img = new Image();
    if (!trimmed.startsWith('data:') && !trimmed.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = trimmed;
  });
}

function drawVectorBrandMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  opacity: number,
  withShadow: boolean
): void {
  const scale = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (withShadow) {
    ctx.shadowColor = 'rgba(10, 12, 16, 0.55)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1.5;
  }

  // Open cantilevered architectural roofline (champagne gold)
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = '#D4B483';
  ctx.lineWidth = 2.05;
  ctx.stroke(new Path2D(ROOFLINE_PATH));

  ctx.globalAlpha = opacity * 0.68;
  ctx.lineWidth = 1.3;
  ctx.stroke(new Path2D(SUBBEAM_PATH));

  // Interlocking B monogram (pure crisp white)
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.35;
  ctx.stroke(new Path2D(MONOGRAM_B_PATH));

  // Sculptural L extension (champagne gold)
  ctx.strokeStyle = '#D4B483';
  ctx.lineWidth = 2.35;
  ctx.stroke(new Path2D(MONOGRAM_L_PATH));

  ctx.restore();
}

function drawSignatureLockup(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  brandName: string,
  customLogo: HTMLImageElement | null
): void {
  const minDim = Math.min(canvasWidth, canvasHeight);
  const marginX = Math.max(18, Math.round(canvasWidth * 0.032));
  const marginY = Math.max(18, Math.round(canvasHeight * 0.032));

  // Keep proportions balanced across horizontal, square, and vertical photos
  const iconSize = Math.max(38, Math.min(92, Math.round(minDim * 0.078)));
  const titleFontSize = Math.max(15, Math.round(iconSize * 0.42));
  const subFontSize = Math.max(8, Math.round(iconSize * 0.165));
  const gap = Math.max(10, Math.round(iconSize * 0.24));

  const titleText = brandName.trim() || 'Bia Luft Imóveis';
  const subText = 'ALTO PADRÃO';

  ctx.save();
  ctx.font = `500 ${titleFontSize}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  const titleWidth = ctx.measureText(titleText).width;
  ctx.font = `500 ${subFontSize}px Inter, system-ui, -apple-system, sans-serif`;
  const subWidth = ctx.measureText(subText).width * 1.18;

  const customIconWidth =
    customLogo && customLogo.naturalWidth > 0 && customLogo.naturalHeight > 0
      ? Math.min(iconSize * 2.4, Math.round((customLogo.naturalWidth / customLogo.naturalHeight) * iconSize))
      : iconSize;

  const textBlockWidth = Math.max(titleWidth, subWidth);
  const maxAllowedTotalWidth = canvasWidth - marginX * 2;
  const rawTotalWidth = customIconWidth + gap + 1 + gap + textBlockWidth;
  const fitScale = rawTotalWidth > maxAllowedTotalWidth ? maxAllowedTotalWidth / rawTotalWidth : 1;

  const lockupWidth = rawTotalWidth * fitScale;
  const startX = canvasWidth - marginX - lockupWidth;
  const centerY = canvasHeight - marginY - (iconSize * fitScale) / 2;

  ctx.translate(startX, centerY);
  ctx.scale(fitScale, fitScale);

  const iconTop = -iconSize / 2;

  if (customLogo) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.shadowColor = 'rgba(10, 12, 16, 0.55)';
    ctx.shadowBlur = Math.max(6, Math.round(iconSize * 0.14));
    ctx.shadowOffsetY = 2;
    ctx.drawImage(customLogo, 0, iconTop, customIconWidth, iconSize);
    ctx.restore();
  } else {
    drawVectorBrandMark(ctx, 0, iconTop, iconSize, 0.9, true);
  }

  // Hairline architectural divider (no box or pill)
  const dividerX = customIconWidth + gap;
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = '#D4B483';
  ctx.lineWidth = Math.max(1, iconSize * 0.022);
  ctx.beginPath();
  ctx.moveTo(dividerX, -iconSize * 0.34);
  ctx.lineTo(dividerX, iconSize * 0.34);
  ctx.stroke();
  ctx.restore();

  // Brand name + subtle tracking subtitle
  const textX = dividerX + gap;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(10, 12, 16, 0.62)';
  ctx.shadowBlur = Math.max(6, Math.round(iconSize * 0.16));
  ctx.shadowOffsetY = 1.5;

  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `500 ${titleFontSize}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  ctx.fillText(titleText, textX, iconSize * 0.04);

  ctx.globalAlpha = 0.86;
  ctx.fillStyle = '#D4B483';
  ctx.font = `600 ${subFontSize}px Inter, system-ui, -apple-system, sans-serif`;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(subFontSize * 0.28)}px`;
  }
  ctx.fillText(subText, textX + 1, iconSize * 0.31);
  ctx.restore();

  ctx.restore();
}

function drawCenterSeal(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  brandName: string,
  customLogo: HTMLImageElement | null,
  opacity: number
): void {
  const minDim = Math.min(canvasWidth, canvasHeight);
  const markSize = Math.max(76, Math.min(220, Math.round(minDim * 0.24)));
  const titleFontSize = Math.max(20, Math.round(markSize * 0.26));
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;

  ctx.save();
  if (customLogo && customLogo.naturalWidth > 0 && customLogo.naturalHeight > 0) {
    const customW = Math.min(
      canvasWidth * 0.42,
      Math.round((customLogo.naturalWidth / customLogo.naturalHeight) * markSize)
    );
    ctx.globalAlpha = opacity;
    ctx.shadowColor = 'rgba(10, 12, 16, 0.35)';
    ctx.shadowBlur = 10;
    ctx.drawImage(customLogo, cx - customW / 2, cy - markSize * 0.62, customW, markSize);
  } else {
    drawVectorBrandMark(ctx, cx - markSize / 2, cy - markSize * 0.68, markSize, opacity, true);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(10, 12, 16, 0.38)';
  ctx.shadowBlur = 10;
  ctx.globalAlpha = opacity * 0.92;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `500 ${titleFontSize}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  ctx.fillText(
    (brandName.trim() || 'Bia Luft Imóveis').toUpperCase(),
    cx,
    cy + markSize * 0.34,
    canvasWidth * 0.86
  );
  ctx.restore();
}

/**
 * Draws the transparent Bia Luft Imóveis architectural logo watermark
 * directly onto the resized photo canvas before upload.
 */
export async function applyBrandWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options?: WatermarkOptions
): Promise<boolean> {
  if (!options?.enabled || width < 120 || height < 120) {
    return false;
  }

  // Ensure editorial font metrics are ready when available
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ]);
    } catch {
      // Proceed cleanly with system serif fallback
    }
  }

  const customLogo = options.logoUrl ? await loadCorsImage(options.logoUrl) : null;
  const brandName = options.brandName || 'Bia Luft Imóveis';
  const position = options.position ?? 'corner';

  if (position === 'center') {
    drawCenterSeal(ctx, width, height, brandName, customLogo, 0.28);
  } else if (position === 'both') {
    drawCenterSeal(ctx, width, height, brandName, customLogo, 0.14);
    drawSignatureLockup(ctx, width, height, brandName, customLogo);
  } else {
    drawSignatureLockup(ctx, width, height, brandName, customLogo);
  }

  return true;
}
