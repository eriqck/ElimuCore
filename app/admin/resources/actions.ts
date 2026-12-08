"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminMember } from "@/lib/admin";
import { getLibraryFilters } from "@/lib/resources";
import { createAdminResourceDraftClient } from "@/lib/supabase/admin";

const resourceIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function getEditPath(resourceId: string) {
  return `/admin/resources/${resourceId}`;
}

function revalidateResourcePaths(slug: string, resourceId: string) {
  revalidatePath("/resources");
  revalidatePath(`/resources/${slug}`);
  revalidatePath("/admin/resources");
  revalidatePath(getEditPath(resourceId));
}

export async function saveResourceDetails(formData: FormData) {
  const resourceId = getText(formData, "resource_id");
  if (!resourceIdPattern.test(resourceId)) {
    redirect("/admin/resources?error=invalid");
  }

  await requireAdminMember(getEditPath(resourceId));

  const title = getText(formData, "title");
  const summary = getText(formData, "summary");
  const description = String(formData.get("description") ?? "").trim();
  const levelSlug = getText(formData, "school_level_slug");
  const categorySlug = getText(formData, "category_slug");
  const subject = getText(formData, "subject");
  const access = getText(formData, "access");
  const format = getText(formData, "format");
  const yearValue = getText(formData, "resource_year");
  const term = getText(formData, "term");
  const year = yearValue ? Number(yearValue) : null;
  const filters = await getLibraryFilters();

  if (
    title.length < 3 ||
    title.length > 180 ||
    summary.length > 1000 ||
    description.length === 0 ||
    description.length > 5000 ||
    !filters.levels.some((level) => level.slug === levelSlug) ||
    !filters.categories.some((category) => category.slug === categorySlug) ||
    subject.length === 0 ||
    subject.length > 100 ||
    (access !== "free" && access !== "premium") ||
    format.length === 0 ||
    format.length > 80 ||
    (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2200)) ||
    term.length > 80
  ) {
    redirect(`${getEditPath(resourceId)}?error=invalid`);
  }

  const adminClient = createAdminResourceDraftClient();
  const { data: resource, error: resourceError } = await adminClient
    .from("resources")
    .select("id, slug")
    .eq("id", resourceId)
    .maybeSingle();

  if (resourceError || !resource) {
    console.error("Could not load resource for editing.", {
      code: resourceError?.code,
      message: resourceError?.message
    });
    redirect(`${getEditPath(resourceId)}?error=save`);
  }

  const { error: updateError } = await adminClient
    .from("resources")
    .update({
      title,
      summary,
      description,
      school_level_slug: levelSlug,
      category_slug: categorySlug,
      subject,
      access,
      format,
      resource_year: year,
      term: term || null,
      featured: formData.get("featured") === "on"
    })
    .eq("id", resourceId);

  if (updateError) {
    console.error("Could not update resource details.", {
      code: updateError.code,
      message: updateError.message
    });
    redirect(`${getEditPath(resourceId)}?error=save`);
  }

  revalidateResourcePaths(resource.slug, resourceId);
  redirect(`${getEditPath(resourceId)}?saved=details`);
}

export async function saveResourceCover(
  resourceId: string,
  formData: FormData
) {
  if (!resourceIdPattern.test(resourceId)) {
    redirect("/admin/resources?error=invalid");
  }

  await requireAdminMember(getEditPath(resourceId));
  const coverImagePath = getText(formData, "cover_image_path") || null;
  const adminClient = createAdminResourceDraftClient();
  const { data: resource, error: resourceError } = await adminClient
    .from("resources")
    .select("id, slug, cover_image_path")
    .eq("id", resourceId)
    .maybeSingle();

  if (resourceError || !resource) {
    console.error("Could not load resource cover details.", {
      code: resourceError?.code,
      message: resourceError?.message
    });
    redirect(`${getEditPath(resourceId)}?error=cover#cover`);
  }

  if (coverImagePath) {
    const fileName = coverImagePath.split("/").pop() ?? "";
    const validPath = new RegExp(
      `^${resourceId}/[0-9a-f-]{36}\\.(jpg|jpeg|png|webp)$`,
      "i"
    ).test(coverImagePath);

    if (!validPath) {
      redirect(`${getEditPath(resourceId)}?error=cover#cover`);
    }

    const { data: storedObjects, error: listError } = await adminClient.storage
      .from("resource-covers")
      .list(resourceId, { search: fileName });

    if (listError || !storedObjects?.some((object) => object.name === fileName)) {
      console.error("Could not verify uploaded resource cover.", {
        message: listError?.message ?? "Uploaded cover was not found."
      });
      redirect(`${getEditPath(resourceId)}?error=cover#cover`);
    }
  }

  const { error: updateError } = await adminClient
    .from("resources")
    .update({ cover_image_path: coverImagePath })
    .eq("id", resourceId);

  if (updateError) {
    console.error("Could not save resource cover.", {
      code: updateError.code,
      message: updateError.message
    });
    if (coverImagePath && coverImagePath !== resource.cover_image_path) {
      const { error: cleanupError } = await adminClient.storage
        .from("resource-covers")
        .remove([coverImagePath]);

      if (cleanupError) {
        console.error("Could not clean up an unsaved resource cover.", {
          message: cleanupError.message,
          resourceId
        });
      }
    }
    redirect(`${getEditPath(resourceId)}?error=cover#cover`);
  }

  const previousPath = resource.cover_image_path;
  if (
    previousPath &&
    previousPath !== coverImagePath &&
    previousPath.startsWith(`${resourceId}/`)
  ) {
    const { error: removeError } = await adminClient.storage
      .from("resource-covers")
      .remove([previousPath]);

    if (removeError) {
      console.error("Could not remove replaced resource cover.", {
        message: removeError.message,
        resourceId
      });
    }
  }

  revalidateResourcePaths(resource.slug, resourceId);
  redirect(`${getEditPath(resourceId)}?saved=cover#cover`);
}
