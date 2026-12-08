"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ResourceFile, ResourceFileKind } from "@/lib/types";

type ResourceFileRow = {
  id: string;
  label: string;
  file_kind: ResourceFileKind;
  bucket_path: string;
  mime_type: string | null;
  file_size_bytes: number | null;
  created_at: string | null;
};

const fileKinds: Array<{ value: ResourceFileKind; label: string }> = [
  { value: "download", label: "Download" },
  { value: "paper", label: "Past paper" },
  { value: "marking-scheme", label: "Marking scheme" },
  { value: "notes", label: "Notes" },
  { value: "zip", label: "ZIP bundle" }
];
const MAX_RESOURCE_FILE_SIZE = 50 * 1024 * 1024;

function getFileSizeLabel(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toResourceFile(row: ResourceFileRow): ResourceFile {
  return {
    id: row.id,
    label: row.label,
    fileKind: row.file_kind,
    bucketPath: row.bucket_path,
    mimeType: row.mime_type,
    fileSizeBytes: row.file_size_bytes,
    fileSizeLabel: row.file_size_bytes
      ? getFileSizeLabel(row.file_size_bytes)
      : null,
    createdAt: row.created_at
  };
}

export function ResourceFileManager({
  resourceId,
  initialFiles
}: {
  resourceId: string;
  initialFiles: ResourceFile[];
}) {
  const [files, setFiles] = useState(initialFiles);
  const [label, setLabel] = useState("");
  const [fileKind, setFileKind] = useState<ResourceFileKind>("download");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const router = useRouter();

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = selectedFile;
    const fileLabel = label.trim();

    if (!file || !fileLabel) {
      setError("Enter a label and choose a PDF file.");
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF attachments are supported.");
      return;
    }

    if (file.size > MAX_RESOURCE_FILE_SIZE) {
      setError("Choose a PDF smaller than 50 MB.");
      return;
    }

    setBusy(true);
    setError("");
    setStatus("");

    try {
      const supabase = createClient();
      const bucketPath = `${resourceId}/${crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from("resource-files")
        .upload(bucketPath, file, {
          cacheControl: "3600",
          contentType: "application/pdf",
          upsert: false
        });

      if (uploadError) {
        setError(`PDF upload failed: ${uploadError.message}`);
        return;
      }

      const { data, error: insertError } = await supabase
        .from("resource_files")
        .insert({
          resource_id: resourceId,
          label: fileLabel,
          file_kind: fileKind,
          bucket_path: bucketPath,
          mime_type: "application/pdf",
          file_size_bytes: file.size,
          is_public: false
        })
        .select(
          "id, label, file_kind, bucket_path, mime_type, file_size_bytes, created_at"
        )
        .single();

      if (insertError || !data) {
        const { error: cleanupError } = await supabase.storage
          .from("resource-files")
          .remove([bucketPath]);

        if (cleanupError) {
          console.error("Could not clean up unattached resource PDF.", {
            message: cleanupError.message,
            resourceId
          });
        }

        setError(
          insertError
            ? `PDF uploaded, but its resource record could not be saved: ${insertError.message}`
            : "PDF uploaded, but its resource record was not returned."
        );
        return;
      }

      const inserted = toResourceFile(data as ResourceFileRow);
      setFiles((currentFiles) => [...currentFiles, inserted]);
      setLabel("");
      setSelectedFile(null);
      form.reset();
      setStatus("PDF added to this material.");
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The PDF could not be added."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(file: ResourceFile) {
    if (!window.confirm(`Remove "${file.label}" from this material?`)) {
      return;
    }

    setBusy(true);
    setError("");
    setStatus("");

    try {
      const supabase = createClient();
      const { data, error: deleteError } = await supabase
        .from("resource_files")
        .delete()
        .eq("id", file.id)
        .eq("resource_id", resourceId)
        .select("id")
        .maybeSingle();

      if (deleteError || !data) {
        setError(
          deleteError
            ? `Could not remove attachment: ${deleteError.message}`
            : "Attachment could not be found."
        );
        return;
      }

      setFiles((currentFiles) =>
        currentFiles.filter((currentFile) => currentFile.id !== file.id)
      );
      if (file.fileKind === "link") {
        setStatus("Attachment removed.");
        router.refresh();
        return;
      }

      const { error: storageError } = await supabase.storage
        .from("resource-files")
        .remove([file.bucketPath]);

      if (storageError) {
        console.error("Could not delete removed resource PDF from storage.", {
          message: storageError.message,
          resourceId,
          fileId: file.id
        });
        setError(
          "The attachment was removed from the material, but its stored PDF could not be deleted. Contact support."
        );
      } else {
        setStatus("Attachment removed.");
      }

      router.refresh();
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "The attachment could not be removed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      {files.length ? (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-slate-900">
                  {file.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {file.fileKind.replace(/-/g, " ")}
                  {file.fileSizeLabel ? ` · ${file.fileSizeLabel}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(file)}
                disabled={busy}
                className="w-fit rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
          No downloadable files attached yet.
        </p>
      )}

      <form onSubmit={handleUpload} className="mt-5 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`file-label-${resourceId}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            File label
          </label>
          <input
            id={`file-label-${resourceId}`}
            value={label}
            onChange={(event) => setLabel(event.currentTarget.value)}
            maxLength={180}
            required
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <div>
          <label
            htmlFor={`file-kind-${resourceId}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            File type
          </label>
          <select
            id={`file-kind-${resourceId}`}
            value={fileKind}
            onChange={(event) =>
              setFileKind(event.currentTarget.value as ResourceFileKind)
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
          >
            {fileKinds.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {kind.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor={`resource-pdf-${resourceId}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            PDF file (maximum 50 MB)
          </label>
          <input
            id={`resource-pdf-${resourceId}`}
            type="file"
            accept="application/pdf,.pdf"
            required
            onChange={(event) =>
              setSelectedFile(event.currentTarget.files?.[0] ?? null)
            }
            disabled={busy}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#245ee5] hover:file:bg-blue-100"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-fit rounded-lg bg-[#2764f5] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d53d5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Working…" : "Add PDF"}
        </button>
      </form>

      {status ? (
        <p role="status" className="mt-3 text-sm text-emerald-700">
          {status}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
