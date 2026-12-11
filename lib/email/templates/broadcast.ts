/**
 * Letterhead HTML Email Template for Bulk Survey & Devotional Broadcasts.
 */

export interface BroadcastEmailOptions {
  subject: string;
  paragraphs: string[];
  recipientName?: string;
  eyebrow?: string;
  ctaText?: string;
  ctaUrl?: string;
  headerImageUrl?: string;
  logoUrl?: string;
  brandName?: string;
}

/**
 * Escapes sensitive HTML entities to prevent markup injection in user-entered email content.
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatGreeting(recipientName?: string): string {
  const cleaned = recipientName?.trim();
  if (!cleaned) return "Hey there,";
  const firstName = cleaned.split(/\s+/)[0];
  return `Hey ${escapeHtml(firstName)},`;
}

export function getBroadcastEmailHtml({
  subject,
  paragraphs,
  recipientName,
  eyebrow = "A personal reminder",
  ctaText = "Join Today's Devotional",
  ctaUrl = "https://alexanderdbridge.com/devotional",
  headerImageUrl = "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85",
  logoUrl = "https://alexanderdbridge.com/favicon.ico",
  brandName = "Bridge Daily Devotional",
}: BroadcastEmailOptions): string {
  const safeSubject = escapeHtml(subject.trim());
  const safeBrand = escapeHtml(brandName.trim());
  const safeEyebrow = escapeHtml(eyebrow.trim());
  const safeHeaderImage = escapeHtml(headerImageUrl.trim());
  const safeLogoUrl = escapeHtml(logoUrl.trim());
  const greeting = formatGreeting(recipientName);

  const paragraphsHtml = paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin: 0 0 18px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">${escapeHtml(p)}</p>`,
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${safeSubject}</title>
  <style>
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      background-color: #000000 !important;
    }
    img {
      max-width: 100%;
      border: 0;
      outline: none;
      text-decoration: none;
    }
    @media only screen and (max-width: 600px) {
      .email-shell {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 0 !important;
      }
      .section-pad {
        padding-left: 20px !important;
        padding-right: 20px !important;
      }
      .brand-title {
        font-size: 20px !important;
      }
      .hero-wrap {
        height: 185px !important;
      }
      .hero-img {
        height: 185px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; width: 100%; max-width: 100%; background-color: #000000; color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 0; padding: 0; width: 100%; max-width: 100%; table-layout: fixed; background-color: #000000;">
    <tr>
      <td align="center" style="margin: 0; padding: 0; width: 100%; background-color: #000000;">
        <!-- Zero-padding, borderless pure black container -->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" class="email-shell" style="width: 100%; max-width: 600px; margin: 0 auto; table-layout: fixed; background-color: #000000; border: none;">

          <!-- Top Bible study image dissolving smoothly into pure black -->
          <tr>
            <td style="padding: 0; margin: 0; background-color: #000000; border: none;">
              <div class="hero-wrap" style="position: relative; width: 100%; height: 210px; overflow: hidden; background-color: #000000;">
                <img
                  src="${safeHeaderImage}"
                  alt="Quiet Bible study in warm light"
                  class="hero-img"
                  style="display: block; width: 100%; max-width: 100%; height: 210px; object-fit: cover; object-position: center 45%; opacity: 0.78; -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%);"
                />
                <div style="position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.28) 38%, rgba(0,0,0,0.78) 74%, #000000 100%); pointer-events: none;"></div>
              </div>
            </td>
          </tr>

          <!-- Brand and subject -->
          <tr>
            <td class="section-pad" style="padding: 0 28px 24px 28px; margin-top: -12px; background-color: #000000; border: none; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width: 38px; vertical-align: middle;">
                    <img
                      src="${safeLogoUrl}"
                      alt="Bridge Daily logo"
                      width="38"
                      height="38"
                      style="display: block; width: 38px; height: 38px; object-fit: contain; border-radius: 10px;"
                    />
                  </td>
                  <td style="padding-left: 12px; vertical-align: middle;">
                    <div class="brand-title" style="font-size: 23px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.2; color: #ffffff; word-wrap: break-word;">
                      ${safeBrand}
                    </div>
                  </td>
                </tr>
              </table>

              <div style="margin-top: 18px; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #a1a1aa;">
                ${safeEyebrow}
              </div>
              <h1 style="margin: 6px 0 0 0; font-size: 20px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.35; color: #fafafa; word-wrap: break-word;">
                ${safeSubject}
              </h1>
            </td>
          </tr>

          <!-- Email body -->
          <tr>
            <td class="section-pad" style="padding: 28px 28px 28px 28px; background-color: #000000; border: none;">
              <p style="margin: 0 0 20px 0; font-size: 16px; font-weight: 600; color: #ffffff; letter-spacing: -0.01em;">
                ${greeting}
              </p>

              <div>
                ${paragraphsHtml}
              </div>

              ${
                ctaUrl
                  ? `
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-top: 26px;">
                <tr>
                  <td style="border-radius: 9999px; background-color: #dc2626;">
                    <a href="${escapeHtml(ctaUrl)}" target="_blank" style="display: inline-block; padding: 13px 26px; border-radius: 9999px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #ffffff; text-decoration: none;">
                      ${escapeHtml(ctaText)}
                    </a>
                  </td>
                </tr>
              </table>
              `
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="section-pad" style="padding: 24px 28px 36px 28px; background-color: #000000; border: none; border-top: 1px solid rgba(255,255,255,0.08);">
              <p style="margin: 0 0 6px 0; font-size: 13px; color: #a1a1aa; line-height: 1.6;">
                &ldquo;Your word is a lamp for my feet, a light for my path.&rdquo; <span style="color: #71717a;">&mdash; Psalm 119:105</span>
              </p>
              <p style="margin: 14px 0 4px 0; font-size: 13px; color: #d4d4d8;">
                Warmly, <strong style="color: #ffffff;">Alexander D. Bridge</strong>
              </p>
              <p style="margin: 0; font-size: 11px; color: #a1a1aa;">
                &copy; ${new Date().getFullYear()} Bridge Daily. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function getBroadcastEmailText({
  subject,
  paragraphs,
  recipientName,
  ctaText = "Join Today's Devotional",
  ctaUrl = "https://alexanderdbridge.com/devotional",
  brandName = "Bridge Daily Devotional",
}: BroadcastEmailOptions): string {
  const greeting = formatGreeting(recipientName).replace(/&amp;/g, "&");
  const bodyText = paragraphs.map((p) => p.trim()).filter(Boolean).join("\n\n");

  return [
    brandName.toUpperCase(),
    subject,
    "",
    greeting,
    "",
    bodyText,
    ctaUrl ? `\n${ctaText}: ${ctaUrl}` : "",
    "",
    '"Your word is a lamp for my feet, a light for my path." — Psalm 119:105',
    "Warmly, Alexander D. Bridge",
    `© ${new Date().getFullYear()} Bridge Daily. All rights reserved.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export const renderBroadcastEmail = getBroadcastEmailHtml;
