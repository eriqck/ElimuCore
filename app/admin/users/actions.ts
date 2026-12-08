"use server";

import { redirect } from "next/navigation";
import { requireAdminMember } from "@/lib/admin";
import { sendMail } from "@/lib/mailer";
import { createAdminClient } from "@/lib/supabase/admin";

type UserEmailProfile = {
  id: string;
  email: string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendAdminEmail(formData: FormData) {
  await requireAdminMember("/admin/users");

  const userId = String(formData.get("user_id") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const userAnchor = /^[0-9a-f-]{36}$/i.test(userId)
    ? `#user-${userId}`
    : "";

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      userId
    ) ||
    subject.length < 2 ||
    subject.length > 160 ||
    /[\r\n]/.test(subject) ||
    message.length === 0 ||
    message.length > 10000
  ) {
    redirect(`/admin/users?error=invalid${userAnchor}`);
  }

  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, email")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not look up admin email recipient.", {
      code: error.code,
      message: error.message
    });
    redirect(`/admin/users?error=lookup${userAnchor}`);
  }

  const recipient = (data ?? null) as UserEmailProfile | null;
  const email = recipient?.email?.trim();

  if (!email) {
    redirect(`/admin/users?error=recipient${userAnchor}`);
  }

  try {
    await sendMail({
      to: email,
      subject,
      text: message,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.7;color:#172a45;">${escapeHtml(
        message
      ).replace(/\r?\n/g, "<br>")}</div>`
    });
  } catch (sendError) {
    console.error("Admin email delivery failed.", {
      userId,
      message:
        sendError instanceof Error ? sendError.message : String(sendError)
    });
    redirect(`/admin/users?error=delivery${userAnchor}`);
  }

  redirect(`/admin/users?sent=1${userAnchor}`);
}
