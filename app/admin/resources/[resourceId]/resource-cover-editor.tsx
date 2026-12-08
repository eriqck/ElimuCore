"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { saveResourceCover } from "../actions";

const coverTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
} as const;

const MAX_COVER_SIZE = 2 * 1024 * 1024;

export function ResourceCoverEditor({
  resourceId,
  currentPath,
  currentUrl
}: {
  resourceId: string;
  currentPath: string | null;
  currentUrl: string | null;
}) {
  const [coverPath, setCoverPath] = useState(currentPath ?? "");
  const [coverUrl, setCoverUrl] = useState(currentUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const saveCover = saveResourceCover.bind(null, resourceId);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (!file) {
      return;
    }

    const extension = coverTypes[file.type as keyof typeof coverTypes];
    if (!extension || file.size > MAX_COVER_SIZE) {
      setError("Choose a JPG, PNG, or WebP image smaller than 2 MB.");
      return;
    }

    setUploading(true);
    setError("");
    setStatus("");

    try {
      const supabase = createClient();
      const newPath = `${resourceId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("resource-covers")
        .upload(newPath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        setError(`Cover photo upload failed: ${uploadError.message}`);
        return;
      }

      if (coverPath && coverPath !== currentPath) {
        const { error: cleanupError } = await supabase.storage
          .from("resource-covers")
          .remove([coverPath]);

        if (cleanupError) {
          console.error("Could not remove an unsaved replacement cover.", {
            message: cleanupError.message
          });
        }
      }

      setCoverPath(newPath);
      setCoverUrl(
        supabase.storage.from("resource-covers").getPublicUrl(newPath).data
          .publicUrl
      );
      setStatus("Cover uploaded. Save the change to publish it.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Cover photo upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveCover() {
    try {
      if (coverPath && coverPath !== currentPath) {
        const { error: cleanupError } = await createClient()
          .storage.from("resource-covers")
          .remove([coverPath]);

        if (cleanupError) {
          setError(
            `Could not remove the uploaded cover: ${cleanupError.message}`
          );
          return;
        }
      }

      setCoverPath("");
      setCoverUrl(null);
      setError("");
      setStatus("Cover photo will be removed when you save.");
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Could not remove the cover photo."
      );
    }
  }

  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
      {coverUrl ? (
        <div
          role="img"
          aria-label="Current material cover"
          className="h-56 rounded-xl bg-cover bg-center sm:h-64"
          style={{ backgroundImage: `url("${coverUrl}")` }}
        />
      ) : (
        <div className="grid h-56 place-items-center rounded-xl bg-slate-100 text-sm font-medium text-slate-500 sm:h-64">
          No cover photo
        </div>
      )}

      <div>
        <label
          htmlFor={`cover-${resourceId}`}
          className="block text-sm font-semibold text-slate-700"
        >
          Choose cover photo
        </label>
        <input
          id={`cover-${resourceId}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#245ee5] hover:file:bg-blue-100"
        />
        {uploading ? (
          <p className="mt-2 text-sm text-slate-600">Uploading cover photo…</p>
        ) : null}
        {status ? (
          <p role="status" className="mt-2 text-sm text-emerald-700">
            {status}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
        <form action={saveCover} className="mt-4 flex flex-wrap gap-2">
          <input type="hidden" name="cover_image_path" value={coverPath} />
          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-[#2764f5] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d53d5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save cover
          </button>
          {coverPath ? (
            <button
              type="button"
              onClick={handleRemoveCover}
              disabled={uploading}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove cover
            </button>
          ) : null}
        </form>
      </div>
    </div>
  );
}
