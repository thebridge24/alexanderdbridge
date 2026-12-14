// src/lib/utils/generateCommentQuoteImage.ts

export interface ShareableCommentPayload {
  id: string;
  name: string;
  text: string;
  avatarUrl?: string;
  authorVerificationTier?: string | null;
}

const VERIFIED_TIERS = new Set([
  "reader",
  "supporter",
  "partner",
  "sponsor",
  "patron",
  "visionary",
]);

const TIER_BADGE_COLORS: Record<string, string> = {
  reader: "#38BDF8",
  supporter: "#34D399",
  partner: "#A78BFA",
  sponsor: "#FBBF24",
  patron: "#FB7185",
  visionary: "#22C55E", // matches your green verified checkmark in the screenshot
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }

    const words = paragraph.split(" ");
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const { width } = ctx.measureText(testLine);

      if (width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

function drawVerifiedCheckmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
) {
  ctx.save();
  // Scalloped / Rosette badge feel
  const spikes = 10;
  const outerR = radius;
  const innerR = radius * 0.82;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / spikes;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Crisp check stroke
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.36, cy + radius * 0.04);
  ctx.lineTo(cx - radius * 0.1, cy + radius * 0.3);
  ctx.lineTo(cx + radius * 0.4, cy - radius * 0.28);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2.5, radius * 0.19);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export async function generateCommentQuoteBlob(
  payload: ShareableCommentPayload,
): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const width = 1080;
  const paddingX = 96;
  const topPadding = 104;
  const bottomPadding = 92;
  const contentWidth = width - paddingX * 2;

  const fontFamily =
    'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  // Measure text first on an offscreen canvas to determine dynamic height
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d")!;
  const quoteFontSize = payload.text.length > 220 ? 38 : 44;
  const lineHeight = Math.round(quoteFontSize * 1.44);
  mCtx.font = `500 ${quoteFontSize}px ${fontFamily}`;

  const lines = wrapText(mCtx, payload.text.trim(), contentWidth);

  const headerHeight = 84;
  const headerToQuoteGap = 52;
  const quoteBlockHeight = Math.max(lines.length, 1) * lineHeight;
  const quoteToFooterGap = 76;
  const footerHeight = 64;

  const height = Math.max(
    640,
    topPadding +
      headerHeight +
      headerToQuoteGap +
      quoteBlockHeight +
      quoteToFooterGap +
      footerHeight +
      bottomPadding,
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // 1. Pure Black Background (#000000)
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  // Subtle editorial hairline frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Faint crimson top accent bar matching Bridge Daily Devotional theme
  ctx.fillStyle = "rgba(220, 38, 38, 0.65)";
  ctx.fillRect(paddingX, topPadding - 28, 48, 3);

  // 2. Author Row (Avatar + Name + Verified Icon)
  const avatarSize = 72;
  const avatarX = paddingX;
  const avatarY = topPadding;

  let avatarImg: HTMLImageElement | null = null;
  if (payload.avatarUrl) {
    // Load directly or fallback cleanly if CORS blocks third-party avatar
    avatarImg = await loadImage(payload.avatarUrl);
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2,
    0,
    Math.PI * 2,
  );
  ctx.closePath();
  ctx.fillStyle = "#171717";
  ctx.fill();

  if (avatarImg) {
    ctx.clip();
    // Cover crop
    const scale = Math.max(
      avatarSize / avatarImg.width,
      avatarSize / avatarImg.height,
    );
    const drawW = avatarImg.width * scale;
    const drawH = avatarImg.height * scale;
    ctx.drawImage(
      avatarImg,
      avatarX + (avatarSize - drawW) / 2,
      avatarY + (avatarSize - drawH) / 2,
      drawW,
      drawH,
    );
  } else {
    ctx.fillStyle = "#E5E5E5";
    ctx.font = `700 28px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const initial = (payload.name || "U").charAt(0).toUpperCase();
    ctx.fillText(initial, avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 1);
  }
  ctx.restore();

  // Avatar border ring
  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2,
    0,
    Math.PI * 2,
  );
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Author Name
  const nameX = avatarX + avatarSize + 24;
  const nameCenterY = avatarY + avatarSize / 2;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#D4D4D4";
  ctx.font = `600 30px ${fontFamily}`;

  const tierNormalized = (payload.authorVerificationTier || "")
    .toLowerCase()
    .trim();
  const isVerified = VERIFIED_TIERS.has(tierNormalized);
  const badgeRadius = 14;
  const maxNameWidth = contentWidth - avatarSize - 24 - (isVerified ? 44 : 0);

  let displayName = payload.name || "Reader";
  while (
    ctx.measureText(displayName).width > maxNameWidth &&
    displayName.length > 3
  ) {
    displayName = `${displayName.slice(0, -2)}…`;
  }

  ctx.fillText(displayName, nameX, nameCenterY);

  if (isVerified) {
    const nameWidth = ctx.measureText(displayName).width;
    const badgeColor = TIER_BADGE_COLORS[tierNormalized] || "#22C55E";
    drawVerifiedCheckmark(
      ctx,
      nameX + nameWidth + 24,
      nameCenterY,
      badgeRadius,
      badgeColor,
    );
  }

  // 3. Quote Body (Substack editorial typography with @mention crimson tint)
  let currentY = topPadding + headerHeight + headerToQuoteGap;
  ctx.font = `500 ${quoteFontSize}px ${fontFamily}`;
  ctx.textBaseline = "top";

  for (const line of lines) {
    if (!line) {
      currentY += lineHeight * 0.65;
      continue;
    }

    const words = line.split(" ");
    let cursorX = paddingX;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const isMention = word.startsWith("@") && word.length > 1;
      ctx.fillStyle = isMention ? "#EF4444" : "#FAFAFA";
      ctx.font = `${isMention ? "700" : "500"} ${quoteFontSize}px ${fontFamily}`;

      const token = i < words.length - 1 ? `${word} ` : word;
      ctx.fillText(token, cursorX, currentY);
      cursorX += ctx.measureText(token).width;
    }

    currentY += lineHeight;
  }

  // 4. Faint Brand Footer (Small Favicon + Spaced "BRIDGE DAILY DEVOTIONAL" + Domain)
  const footerTopY = height - bottomPadding - footerHeight;

  // Faint divider line
  ctx.beginPath();
  ctx.moveTo(paddingX, footerTopY - 26);
  ctx.lineTo(width - paddingX, footerTopY - 26);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const faviconImg =
    (await loadImage("/favicon.ico")) || (await loadImage("/icon.png"));

  const iconSize = 22;
  let brandTextX = paddingX;
  const brandRowY = footerTopY + 10;

  if (faviconImg) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.roundRect(paddingX, brandRowY - iconSize / 2, iconSize, iconSize, 5);
    ctx.clip();
    ctx.drawImage(
      faviconImg,
      paddingX,
      brandRowY - iconSize / 2,
      iconSize,
      iconSize,
    );
    ctx.restore();
    brandTextX += iconSize + 12;
  }

  // Spaced letters: BRIDGE DAILY DEVOTIONAL
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
  ctx.font = `600 17px ${fontFamily}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      "4.5px";
  }
  ctx.fillText("BRIDGE DAILY DEVOTIONAL", brandTextX, brandRowY);
  ctx.restore();

  // Domain underneath
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.font = `400 18px ${fontFamily}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      "0.6px";
  }
  ctx.fillText("alexanderdbridge.com/devotionals", paddingX, footerTopY + 34);
  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode quote image."));
      },
      "image/png",
      1,
    );
  });
}

export async function shareCommentQuoteGraphic(
  payload: ShareableCommentPayload,
): Promise<void> {
  const blob = await generateCommentQuoteBlob(payload);
  const fileName = `bridge-daily-quote-${payload.id.slice(0, 8)}.png`;
  const file = new File([blob], fileName, { type: "image/png" });

  if (
    typeof navigator !== "undefined" &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      files: [file],
      title: `${payload.name} on Bridge Daily Devotional`,
      text: `"${payload.text}" — Join us on Bridge Daily Devotional - https:alexanderdbridge.com/devotional`,
    });
    return;
  }

  // Fallback for desktop browsers without Web Share file support: download PNG
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
