const HEADER_IMAGE_URL =
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85";
const LOGO_URL = "https://alexanderdbridge.com/favicon.ico";
const BRAND_NAME = "Bridge Daily Devotional";
const DEFAULT_PROFILE_IMAGE_URL =
  "https://res.cloudinary.com/glqzvvh2/image/upload/v1791448597/Sos20231224_112632_a87hnk.jpg";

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

export function getWelcomeEmailHtml(
  recipientName?: string,
  devotionalUrl?: string,
  unsubscribeUrl?: string,
): string {
  const nameGreeting = formatGreeting(recipientName);
  const readUrl = escapeHtml(
    (devotionalUrl || "https://alexanderdbridge.com/devotional").trim(),
  );
  const safeUnsubscribeUrl = escapeHtml(
    (unsubscribeUrl || "https://alexanderdbridge.com/unsubscribe").trim(),
  );
  const profileImageUrl = escapeHtml(DEFAULT_PROFILE_IMAGE_URL);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>Welcome to Bridge Daily Devotional</title>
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
                  src="${HEADER_IMAGE_URL}"
                  alt="Quiet Bible study in warm light"
                  class="hero-img"
                  style="display: block; width: 100%; max-width: 100%; height: 210px; object-fit: cover; object-position: center 45%; opacity: 0.78; -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%);"
                />
                <div style="position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.28) 38%, rgba(0,0,0,0.78) 74%, #000000 100%); pointer-events: none;"></div>
              </div>
            </td>
          </tr>

          <!-- Brand Masthead & Welcome Heading -->
          <tr>
            <td class="section-pad" style="padding: 0 28px 24px 28px; margin-top: -12px; background-color: #000000; border: none; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width: 38px; vertical-align: middle;">
                    <img
                      src="${LOGO_URL}"
                      alt="Bridge Daily logo"
                      width="38"
                      height="38"
                      style="display: block; width: 38px; height: 38px; object-fit: contain; border-radius: 10px;"
                    />
                  </td>
                  <td style="padding-left: 12px; vertical-align: middle;">
                    <div class="brand-title" style="font-size: 23px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.2; color: #ffffff; word-wrap: break-word;">
                      ${BRAND_NAME}
                    </div>
                  </td>
                </tr>
              </table>

              <div style="margin-top: 18px; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #a1a1aa;">
                Welcome aboard
              </div>
              <h1 style="margin: 6px 0 0 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.25; color: #fafafa; word-wrap: break-word;">
                Welcome to Bridge Daily Devotional
              </h1>
            </td>
          </tr>

          <!-- Welcome Letter Body -->
          <tr>
            <td class="section-pad" style="padding: 28px 28px 24px 28px; background-color: #000000; border: none;">
              <p style="margin: 0 0 20px 0; font-size: 16px; font-weight: 600; color: #ffffff; letter-spacing: -0.01em;">
                ${nameGreeting}
              </p>

              <p style="margin: 0 0 18px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">
                I’m really glad to have you here. ❤️
              </p>

              <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">
                Welcome to Bridge Daily Devotional. This started from a simple desire to help people stay consistent with God and His Word, and I’m grateful that you’ve decided to be part of it.
              </p>

              <div style="margin: 24px 0 14px 0; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #a1a1aa;">
                Want to read today&rsquo;s devotional?
              </div>

              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 0 0 26px 0;">
                <tr>
                  <td style="border-radius: 9999px; background-color: #dc2626;">
                    <a href="${readUrl}" target="_blank" style="display: inline-block; padding: 13px 26px; border-radius: 9999px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #ffffff; text-decoration: none;">
                      Explore More
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 18px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">
                My prayer is that as you read, meditate and practise the Word each day, you will grow stronger in your walk with God and become everything He has called you to be.
              </p>

              <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">
                Welcome to the family. 🙏🏽❤️
              </p>

              <!-- Author Profile Card -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #09090b; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px;">
                <tr>
                  <td style="padding: 16px 18px;">
                    <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="width: 68px; vertical-align: middle;">
                          <img
                            src="${profileImageUrl}"
                            alt="Alexander D. Bridge"
                            width="64"
                            height="64"
                            style="display: block; width: 64px; height: 64px; border-radius: 9999px; object-fit: cover;"
                          />
                        </td>
                        <td style="padding-left: 14px; vertical-align: middle;">
                          <div style="font-size: 15px; font-weight: 700; color: #ffffff; margin: 0 0 3px 0;">
                            Alexander D. Bridge
                          </div>
                          <div style="font-size: 12px; color: #a1a1aa; margin: 0 0 2px 0;">
                            Founder &amp; Author
                          </div>
                          <div style="font-size: 12px; color: #71717a; margin: 0;">
                            Bridge Daily Devotional
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer & Unsubscribe -->
          <tr>
            <td class="section-pad" style="padding: 24px 28px 36px 28px; background-color: #000000; border: none; border-top: 1px solid rgba(255,255,255,0.08);">
              <p style="margin: 0 0 6px 0; font-size: 13px; color: #a1a1aa; line-height: 1.6;">
                &ldquo;Your word is a lamp for my feet, a light for my path.&rdquo; <span style="color: #71717a;">&mdash; Psalm 119:105</span>
              </p>
              <p style="margin: 14px 0 12px 0; font-size: 11px; color: #71717a;">
                &copy; ${new Date().getFullYear()} Bridge Daily. All rights reserved.
              </p>
              <a href="${safeUnsubscribeUrl}" target="_blank" style="font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #71717a; text-decoration: none;">
                Unsubscribe
              </a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function getWelcomeEmailText(
  recipientName?: string,
  devotionalUrl?: string,
  unsubscribeUrl?: string,
): string {
  const nameGreeting = formatGreeting(recipientName).replace(/&amp;/g, "&");
  const readUrl = (
    devotionalUrl || "https://alexanderdbridge.com/devotional"
  ).trim();
  const unsubUrl = (
    unsubscribeUrl || "https://alexanderdbridge.com/unsubscribe"
  ).trim();

  return `BRIDGE DAILY DEVOTIONAL
Welcome to Bridge Daily Devotional

${nameGreeting}

I’m really glad to have you here. ❤️

Welcome to Bridge Daily Devotional. This started from a simple desire to help people stay consistent with God and His Word, and I’m grateful that you’ve decided to be part of it.

WANT TO READ TODAY'S DEVOTIONAL?
Explore More: ${readUrl}

My prayer is that as you read, meditate and practise the Word each day, you will grow stronger in your walk with God and become everything He has called you to be.

Welcome to the family. 🙏🏽❤️

Alexander D. Bridge
Founder & Author · Bridge Daily Devotional

"Your word is a lamp for my feet, a light for my path." — Psalm 119:105
Unsubscribe: ${unsubUrl}`;
}
