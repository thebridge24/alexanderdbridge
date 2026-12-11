/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import {
  sendMultipleEmails,
  getSendByteApiKey,
  getDefaultFromEmail,
} from "@/lib/email/sendbyte";
import {
  getBroadcastEmailHtml,
  getBroadcastEmailText,
} from "@/lib/email/templates/broadcast";
import { sendPushToAll, sendPushToUser } from "@/lib/notifications/sender";
import { computeStreaks } from "@/lib/utils/streak";

const STREAK_RE = /^streak_(\d+)$/;
const SITE_ORIGIN = "https://alexanderdbridge.com";

function normalizeCtaUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return `${SITE_ORIGIN}/devotional`;
  if (trimmed.startsWith("/")) return `${SITE_ORIGIN}${trimmed}`;
  return trimmed;
}

function extractNameFromMetadata(meta: Record<string, any> | undefined): string | undefined {
  if (!meta) return undefined;
  const candidate =
    meta.full_name ||
    meta.name ||
    meta.display_name ||
    meta.first_name ||
    "";
  return typeof candidate === "string" && candidate.trim()
    ? candidate.trim()
    : undefined;
}

/** Loads email and display name for all auth users (paginated). */
async function loadAuthUsersMap(
  supabase: ReturnType<typeof createSupabaseAdmin>,
): Promise<{
  emailToId: Map<string, string>;
  idToEmail: Map<string, string>;
  emailToName: Map<string, string>;
}> {
  const emailToId = new Map<string, string>();
  const idToEmail = new Map<string, string>();
  const emailToName = new Map<string, string>();

  const perPage = 1000;
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) break;

    data.users.forEach((u: any) => {
      if (u.id) idToEmail.set(u.id, (u.email || "").trim().toLowerCase());
      if (u.email) {
        const normalizedEmail = u.email.trim().toLowerCase();
        emailToId.set(normalizedEmail, u.id);
        const name = extractNameFromMetadata(u.user_metadata);
        if (name) emailToName.set(normalizedEmail, name);
      }
    });

    if (data.users.length < perPage) break;
  }

  return { emailToId, idToEmail, emailToName };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const {
      subject,
      paragraphs,
      target = "survey_respondents",
      channels = ["email", "push"],
      ctaText = "Join Today's Devotional",
      ctaUrl = "/devotional",
    } = body || {};

    if (!subject || typeof subject !== "string" || subject.trim().length === 0) {
      return NextResponse.json(
        { error: "A valid subject string is required" },
        { status: 400 },
      );
    }

    if (!paragraphs || !Array.isArray(paragraphs) || paragraphs.length === 0) {
      return NextResponse.json(
        { error: "Paragraphs array must contain at least one text block" },
        { status: 400 },
      );
    }

    const cleanSubject = subject.trim().slice(0, 200);
    const cleanParagraphs = paragraphs
      .map((p: unknown) => (typeof p === "string" ? p.trim() : ""))
      .filter((p: string) => p.length > 0)
      .slice(0, 20);

    if (cleanParagraphs.length === 0) {
      return NextResponse.json(
        { error: "At least one non-empty paragraph is required" },
        { status: 400 },
      );
    }

    const cleanCtaText = (
      typeof ctaText === "string" ? ctaText.trim() : "Join Today's Devotional"
    ).slice(0, 100);
    const cleanCtaUrl = normalizeCtaUrl(
      typeof ctaUrl === "string" ? ctaUrl : "/devotional",
    ).slice(0, 500);

    const supabase = createSupabaseAdmin();
    const recipientEmails = new Set<string>();
    const recipientUserIds = new Set<string>();
    const nameByEmail = new Map<string, string>();

    const { emailToId, idToEmail, emailToName } = await loadAuthUsersMap(supabase);
    emailToName.forEach((name, email) => nameByEmail.set(email, name));

    const streakMatch = STREAK_RE.exec(String(target));
    let targetedUserIds: string[] | null = null;

    if (streakMatch || target === "selected_users") {
      if (streakMatch) {
        const streak = Number(streakMatch[1]);
        const { data: streakRows } = await supabase
          .from("user_streaks")
          .select("user_id, display_name, attendance_history, completed_devotionals");

        targetedUserIds = (streakRows ?? [])
          .filter(
            (r: any) =>
              computeStreaks(r.attendance_history, r.completed_devotionals)
                .currentStreak === streak,
          )
          .map((r: any) => {
            const email = idToEmail.get(r.user_id);
            if (email && r.display_name && !nameByEmail.has(email)) {
              nameByEmail.set(email, String(r.display_name).trim());
            }
            return r.user_id;
          });
      } else {
        const picked: string[] = Array.isArray(body?.recipientEmails)
          ? body.recipientEmails
              .filter((e: unknown) => typeof e === "string")
              .map((e: string) => e.trim().toLowerCase())
          : [];
        picked.forEach((e) => {
          if (e.includes("@")) recipientEmails.add(e);
        });
        targetedUserIds = Array.from(emailToId.entries())
          .filter(([, email]) => picked.includes(email))
          .map(([email]) => emailToId.get(email)!)
          .filter(Boolean);
      }

      targetedUserIds.forEach((uid) => {
        recipientUserIds.add(uid);
        const email = idToEmail.get(uid);
        if (email) recipientEmails.add(email);
      });
    } else if (target === "survey_respondents" || target === "willing") {
      const { data: responses, error } = await supabase
        .from("survey_responses")
        .select("user_email, user_id, answers");

      if (!error && responses) {
        responses.forEach((r: any) => {
          if (target === "willing") {
            const willing = r.answers?.membership_willingness;
            if (willing !== "yes_definitely" && willing !== "maybe") return;
          }
          if (r.user_email && r.user_email.includes("@")) {
            const normalized = r.user_email.trim().toLowerCase();
            recipientEmails.add(normalized);
            const surveyName =
              r.answers?.name || r.answers?.full_name || r.answers?.first_name;
            if (
              typeof surveyName === "string" &&
              surveyName.trim() &&
              !nameByEmail.has(normalized)
            ) {
              nameByEmail.set(normalized, surveyName.trim());
            }
          }
          if (r.user_id) {
            recipientUserIds.add(r.user_id);
          }
        });
      }
    } else if (target === "all_users") {
      const [prefsRes, surveyRes] = await Promise.all([
        supabase.from("notification_preferences").select("user_id"),
        supabase.from("survey_responses").select("user_email, user_id"),
      ]);

      emailToId.forEach((_uid, email) => {
        if (email.includes("@")) recipientEmails.add(email);
      });
      idToEmail.forEach((_email, uid) => {
        if (uid) recipientUserIds.add(uid);
      });

      if (prefsRes?.data) {
        prefsRes.data.forEach((p: any) => p.user_id && recipientUserIds.add(p.user_id));
      }
      if (surveyRes?.data) {
        surveyRes.data.forEach((s: any) => {
          if (s.user_email && s.user_email.includes("@")) {
            recipientEmails.add(s.user_email.trim().toLowerCase());
          }
          if (s.user_id) recipientUserIds.add(s.user_id);
        });
      }
    } else {
      return NextResponse.json(
        { error: `Unknown audience: ${target}` },
        { status: 400 },
      );
    }

    const emailList = Array.from(recipientEmails);
    const userIdList = Array.from(recipientUserIds);
    let emailsSentCount = 0;
    let emailsFailedCount = 0;
    let emailFailedDetails: {
      email: string;
      error: string;
      statusCode?: number;
      timestamp: string;
    }[] = [];
    let pushSentCount = 0;
    let emailError: string | null = null;

    if (channels.includes("email")) {
      if (emailList.length === 0) {
        emailError = "No recipient email addresses found for the selected audience.";
      } else {
        const apiKey = getSendByteApiKey();
        if (apiKey) {
          const fromEmail = getDefaultFromEmail();

          // Group recipients by name so each person gets their own personalized greeting
          const groupsByName = new Map<string | undefined, string[]>();
          emailList.forEach((email) => {
            const name = nameByEmail.get(email);
            const bucket = groupsByName.get(name) ?? [];
            bucket.push(email);
            groupsByName.set(name, bucket);
          });

          for (const [recipientName, groupEmails] of groupsByName.entries()) {
            const htmlContent = getBroadcastEmailHtml({
              subject: cleanSubject,
              paragraphs: cleanParagraphs,
              recipientName,
              ctaText: cleanCtaText,
              ctaUrl: cleanCtaUrl,
            });

            const textContent = getBroadcastEmailText({
              subject: cleanSubject,
              paragraphs: cleanParagraphs,
              recipientName,
              ctaText: cleanCtaText,
              ctaUrl: cleanCtaUrl,
            });

            const result = await sendMultipleEmails(groupEmails, {
              from: fromEmail,
              subject: cleanSubject,
              html: htmlContent,
              text: textContent,
              metadata: { type: "admin_broadcast", target },
            });

            emailsSentCount += result.sentCount;
            emailsFailedCount += result.failedCount;
            if (result.failedDetails?.length) {
              emailFailedDetails.push(...result.failedDetails);
            }
          }

          if (emailsFailedCount > 0) {
            emailError = `Delivered to ${emailsSentCount} recipients; ${emailsFailedCount} email(s) failed.`;
          }
        } else {
          emailError =
            "SENDBYTE_API_KEY environment variable is not configured on the server.";
        }
      }
    }

    if (channels.includes("push")) {
      const summaryText = cleanParagraphs[0] || cleanSubject;

      if (userIdList.length > 0) {
        const notifInserts = userIdList.map((uid) => ({
          user_id: uid,
          type: "admin",
          title: cleanSubject,
          body: summaryText,
          link: cleanCtaUrl,
        }));

        await supabase.from("notification_events").insert(notifInserts);
      }

      if (target === "all_users") {
        const pushRes = await sendPushToAll(
          cleanSubject,
          summaryText,
          cleanCtaUrl,
          "admin",
        );
        if (pushRes.ok) {
          pushSentCount = userIdList.length || 1;
        }
      } else {
        for (let i = 0; i < userIdList.length; i += 10) {
          const results = await Promise.all(
            userIdList
              .slice(i, i + 10)
              .map((uid) =>
                sendPushToUser(uid, cleanSubject, summaryText, cleanCtaUrl, "admin"),
              ),
          );
          pushSentCount += results.reduce((sum, n) => sum + n, 0);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      recipientsTargeted: Math.max(emailList.length, userIdList.length),
      totalTargeted: Math.max(emailList.length, userIdList.length),
      emailsSent: emailsSentCount,
      emailsFailed: emailsFailedCount,
      failedDetails: emailFailedDetails,
      pushSent: pushSentCount,
      inAppNotificationsInserted: channels.includes("push") ? userIdList.length : 0,
      emailError,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Bulk broadcast API error:", err);
    return NextResponse.json(
      { error: err.message || "Broadcast failed" },
      { status: 500 },
    );
  }
}
