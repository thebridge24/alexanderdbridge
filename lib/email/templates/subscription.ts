import { getServerBaseUrl } from "@/lib/utils/auth";

type Kind = "started" | "reminder" | "grace" | "removed" | "winback";

interface TemplateInput {
  name: string;
  planTitle: string;
  expiresOn: string; // human readable
  daysLeft?: number;
  graceDaysLeft?: number;
  complimentary?: boolean;
}

const HEADER_IMAGE_URL =
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85";
const LOGO_URL = "https://alexanderdbridge.com/favicon.ico";
const BRAND_NAME = "Bridge Daily Devotional";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatGreeting(rawName?: string): string {
  const cleaned = rawName?.trim();
  if (!cleaned) return "Hey there,";
  const firstName = cleaned.split(/\s+/)[0];
  return `Hey ${escapeHtml(firstName)},`;
}

function shell(
  eyebrow: string,
  badgeColor: string,
  heading: string,
  greeting: string,
  introHtml: string,
  rowsHtml: string,
  footerNote: string,
  ctaText: string,
) {
  const url = `${getServerBaseUrl()}/devotional`;
  const safeHeading = escapeHtml(heading);
  const safeEyebrow = escapeHtml(eyebrow);
  const safeCta = escapeHtml(ctaText);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${safeHeading}</title>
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

          <!-- Brand Masthead & Status Heading -->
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

              <div style="margin-top: 18px; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: ${badgeColor};">
                ${safeEyebrow}
              </div>
              <h1 style="margin: 6px 0 0 0; font-size: 20px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.35; color: #fafafa; word-wrap: break-word;">
                ${safeHeading}
              </h1>
            </td>
          </tr>

          <!-- Letter Body & Plan Details -->
          <tr>
            <td class="section-pad" style="padding: 28px 28px 28px 28px; background-color: #000000; border: none;">
              <p style="margin: 0 0 20px 0; font-size: 16px; font-weight: 600; color: #ffffff; letter-spacing: -0.01em;">
                ${greeting}
              </p>

              <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.8; color: #d4d4d8; word-wrap: break-word; overflow-wrap: break-word;">
                ${introHtml}
              </p>

              <!-- Minimalist Summary Block -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #09090b; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; margin: 0 0 22px 0;">
                <tr>
                  <td style="padding: 14px 20px;">
                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
                      ${rowsHtml}
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 14px; line-height: 1.75; color: #a1a1aa; word-wrap: break-word; overflow-wrap: break-word;">
                ${escapeHtml(footerNote)}
              </p>

              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-top: 26px;">
                <tr>
                  <td style="border-radius: 9999px; background-color: #dc2626;">
                    <a href="${escapeHtml(url)}" target="_blank" style="display: inline-block; padding: 13px 26px; border-radius: 9999px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #ffffff; text-decoration: none;">
                      ${safeCta}
                    </a>
                  </td>
                </tr>
              </table>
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

const row = (label: string, value: string, isLast = false) =>
  `<tr>
    <td style="color: #a1a1aa; padding: 10px 0;${isLast ? "" : " border-bottom: 1px solid rgba(255,255,255,0.06);"}">${escapeHtml(label)}</td>
    <td style="color: #ffffff; text-align: right; font-weight: 700; padding: 10px 0;${isLast ? "" : " border-bottom: 1px solid rgba(255,255,255,0.06);"}">${escapeHtml(value)}</td>
  </tr>`;

export function getSubscriptionEmail(
  kind: Kind,
  i: TemplateInput,
): { subject: string; html: string; text: string } {
  const greeting = formatGreeting(i.name);
  const plainGreeting = greeting.replace(/&amp;/g, "&");
  const safePlan = escapeHtml(i.planTitle);
  const safeExpires = escapeHtml(i.expiresOn);

  if (kind === "started") {
    const subject = `You're now a Bridge Daily ${i.planTitle} 🎉`;
    const introHtml = i.complimentary
      ? `You've been given a complimentary <strong style="color:#ffffff;">${safePlan}</strong> membership. Thank you for being part of this community.`
      : `Your <strong style="color:#ffffff;">${safePlan}</strong> subscription is now active. Thank you for supporting Bridge Daily.`;

    return {
      subject,
      html: shell(
        "Subscription Active",
        "#10b981",
        "Welcome aboard ❤️",
        greeting,
        introHtml,
        row("Plan", i.planTitle) + row("Active until", i.expiresOn, true),
        "Your verified badge now shows next to your name across the community.",
        "Return to Devotional",
      ),
      text: `${plainGreeting} You are now a Bridge Daily ${i.planTitle}. Active until ${i.expiresOn}.`,
    };
  }

  if (kind === "reminder") {
    const d = i.daysLeft ?? 0;
    const when = d === 1 ? "tomorrow" : `in ${d} days`;
    return {
      subject: `Your ${i.planTitle} plan ends ${when}`,
      html: shell(
        "Plan Ending Soon",
        "#f59e0b",
        `Your plan ends ${when}`,
        greeting,
        `Your <strong style="color:#ffffff;">${safePlan}</strong> membership ends on <strong style="color:#ffffff;">${safeExpires}</strong>.`,
        row("Plan", i.planTitle) +
          row("Ends on", i.expiresOn) +
          row("Days left", String(d), true),
        "Renew before it ends to keep your verified badge and supporter perks without a break.",
        "Renew Now",
      ),
      text: `${plainGreeting} Your ${i.planTitle} plan ends on ${i.expiresOn} (${d} day${d === 1 ? "" : "s"} left). Renew to keep your badge.`,
    };
  }

  if (kind === "grace") {
    const g = i.graceDaysLeft ?? 3;
    return {
      subject: `Your ${i.planTitle} plan has ended — ${g} days to renew`,
      html: shell(
        "Grace Period",
        "#f59e0b",
        "Your plan has ended",
        greeting,
        `Your <strong style="color:#ffffff;">${safePlan}</strong> membership ended on <strong style="color:#ffffff;">${safeExpires}</strong>. We've kept your badge active for ${g} more days.`,
        row("Plan", i.planTitle) +
          row("Ended on", i.expiresOn) +
          row("Grace days left", String(g), true),
        "Renew within the grace period and nothing changes. After that your account returns to the free level.",
        "Renew Now",
      ),
      text: `${plainGreeting} Your ${i.planTitle} plan ended on ${i.expiresOn}. You have ${g} days of grace to renew before your badge is removed.`,
    };
  }

  // A gentle, occasional note to someone whose membership ended a while ago
  if (kind === "winback") {
    return {
      subject: "You are still part of the Bridge Daily family ❤️",
      html: shell(
        "A Note From Us",
        "#10b981",
        "You are still part of this family",
        greeting,
        `Thank you for walking with Bridge Daily. Your <strong style="color:#ffffff;">${safePlan}</strong> membership ended on <strong style="color:#ffffff;">${safeExpires}</strong>, but your support helped put God's Word in front of more people, and we have not forgotten it.`,
        row("Your plan", i.planTitle) + row("Ended on", i.expiresOn, true),
        "There is so much more we can do together. Come back any time and your verified badge returns the moment you renew. No pressure, you are always welcome here.",
        "Rejoin the Supporters",
      ),
      text: `${plainGreeting} Thank you for walking with Bridge Daily. Your ${i.planTitle} membership ended on ${i.expiresOn}, but you are still part of this family. There is so much more we can do together. Come back any time and your verified badge returns the moment you renew.`,
    };
  }

  return {
    subject: `Your ${i.planTitle} plan has ended`,
    html: shell(
      "Plan Ended",
      "#ef4444",
      "We'll miss your support",
      greeting,
      `Your <strong style="color:#ffffff;">${safePlan}</strong> membership and grace period have ended, so your account is back to the free level.`,
      row("Plan", i.planTitle) + row("Ended on", i.expiresOn, true),
      "You can come back any time and your badge returns the moment you renew. Thank you for everything you've given.",
      "Renew Membership",
    ),
    text: `${plainGreeting} Your ${i.planTitle} plan has ended and your account is back to the free level. Renew any time to get your badge back.`,
  };
}
