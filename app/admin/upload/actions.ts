"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";
import { gradeOptions, learningAreas } from "@/lib/resource-filters";
import { getLibraryFilters } from "@/lib/resources";
import { createAdminResourceDraftClient } from "@/lib/supabase/admin";

function getValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").replace(/\s+/g, " ").trim();
}

function makeSlug(title: string) {
  const titleSlug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);

  return `${titleSlug || "resource"}-${randomUUID().slice(0, 8)}`;
}

export async function createResourceDraft(formData: FormData) {
  const memberContext = await getCurrentMemberContext();

  if (!memberContext.user) {
    redirect(`/login?next=${encodeURIComponent("/admin/upload")}`);
  }

  if (!hasAdminAccess(memberContext.profile)) {
    redirect("/account");
  }

  const title = getValue(formData, "title");
  const gradeValue = getValue(formData, "grade");
  const subject = getValue(formData, "subject");
  const categorySlug = getValue(formData, "category");
  const description = String(formData.get("description") ?? "").trim();

  if (
    title.length < 3 ||
    title.length > 180 ||
    description.length === 0 ||
    description.length > 5000 ||
    !learningAreas.some((area) => area === subject)
  ) {
    redirect("/admin/upload?error=invalid");
  }

  const grade = gradeOptions.find((option) => option.value === gradeValue);
  const filters = await getLibraryFilters();
  const category = filters.categories.find(
    (item) => item.slug === categorySlug
  );
  const level = grade
    ? filters.levels.find((item) => item.slug === grade.levelSlug)
    : null;

  if (!grade || !category || !level) {
    redirect("/admin/upload?error=invalid");
  }

  const adminClient = createAdminResourceDraftClient();
  const { error } = await adminClient.from("resources").insert({
    slug: makeSlug(title),
    title,
    summary: description,
    description,
    school_level_slug: level.slug,
    category_slug: category.slug,
    subject,
    access: "premium",
    format: "PDF",
    published: false
  });

  if (error) {
    console.error("Could not save admin resource draft.", {
      code: error.code,
      message: error.message
    });
    redirect("/admin/upload?error=save");
  }

  redirect("/admin/upload?saved=1#drafts");
}

export async function approveResourceDraft(formData: FormData) {
  const memberContext = await getCurrentMemberContext();

  if (!memberContext.user) {
    redirect(`/login?next=${encodeURIComponent("/admin/upload#drafts")}`);
  }

  if (!hasAdminAccess(memberContext.profile)) {
    redirect("/account");
  }

  const resourceId = getValue(formData, "resource_id");
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      resourceId
    )
  ) {
    redirect("/admin/upload?error=approve#drafts");
  }

  const { data, error } = await createAdminResourceDraftClient()
    .from("resources")
    .update({ published: true })
    .eq("id", resourceId)
    .eq("published", false)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not approve admin resource draft.", {
      code: error.code,
      message: error.message
    });
    redirect("/admin/upload?error=approve#drafts");
  }

  if (!data) {
    redirect("/admin/upload?error=approve#drafts");
  }

  redirect("/admin/upload?approved=1#drafts");
}
