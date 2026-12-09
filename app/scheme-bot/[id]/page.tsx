import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getTeacherDocumentKindLabel } from "@/lib/teacher-documents";
import {
  getSchemeRequestForGuest,
  getSchemeRequestById,
  getSchemeRequestForUser,
  getTeacherDocumentPreviewTitle,
  guestSchemeAccessCookieName
} from "@/lib/scheme-bot";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";

type SchemeRequestDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<{
    notice?: string;
  }>;
};

function formatStageLabel(stage: string) {
  if (stage === "pre-primary") {
    return "Pre-Primary";
  }

  if (stage === "senior-school") {
    return "Senior School";
  }

  return "Junior School";
}

export default async function SchemeRequestDetailPage({
  params,
  searchParams
}: SchemeRequestDetailPageProps) {
  const { id } = await params;
  const memberContext = await getCurrentMemberContext();
  const cookieStore = await cookies();
  const paramsValue = (await searchParams) ?? {};
  const notice =
    typeof paramsValue.notice === "string"
      ? decodeURIComponent(paramsValue.notice)
      : "";

  const guestAccessToken =
    cookieStore.get(guestSchemeAccessCookieName(id))?.value ?? "";
  const ownedRequest = memberContext.user
    ? hasAdminAccess(memberContext.profile)
      ? await getSchemeRequestById(id)
      : await getSchemeRequestForUser(id, memberContext.user.id)
    : null;
  const request =
    ownedRequest ?? (await getSchemeRequestForGuest(id, guestAccessToken));

  if (!request) {
    notFound();
  }

  const documentLabel = getTeacherDocumentKindLabel(request.outputKind);
  const hasPaidAccess =
    request.accessMode === "premium" || Boolean(request.paidAt);
  const canDownload = hasPaidAccess && request.status === "completed";
  const canRetry = hasPaidAccess && request.status === "failed";

  return (
    <main className="scheme-bot-stage min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl">
        <div className="scheme-bot-surface-card p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="scheme-bot-tag scheme-bot-tag-primary">
              {documentLabel}
            </span>
            <span className="scheme-bot-tag scheme-bot-tag-soft">
              {formatStageLabel(request.stage)}
            </span>
            <span className="scheme-bot-tag scheme-bot-tag-neutral">
              {request.status.replaceAll("_", " ")}
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {getTeacherDocumentPreviewTitle(request)}
          </h1>
          <p className="mt-4 text-sm font-semibold text-slate-500">
            {`Term ${request.term} - ${request.year}`}
          </p>

          {notice ? (
            <div className="mt-6 rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-semibold text-emerald-900">
              {notice}
            </div>
          ) : null}

          {request.status === "pending_payment" && !hasPaidAccess ? (
            <p className="mt-6 text-sm leading-7 text-slate-600">
              Complete the KSh 20 payment to generate and download this
              document.
            </p>
          ) : null}

          {request.status === "generating" ? (
            <p className="mt-6 text-sm leading-7 text-slate-600">
              Your document is being prepared. Refresh this page shortly.
            </p>
          ) : null}

          {request.status === "failed" ? (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <h2 className="text-lg font-bold text-slate-950">
                {hasPaidAccess
                  ? `This ${documentLabel.toLowerCase()} needs another try`
                  : "Payment is required"}
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-700">
                {hasPaidAccess
                  ? request.errorMessage ||
                    "We could not finish the document. Please try again."
                  : "Complete the KSh 20 payment before building and downloading this document."}
              </p>
            </div>
          ) : null}

          {request.status === "completed" && !hasPaidAccess ? (
            <p className="mt-6 text-sm font-semibold text-rose-700">
              Payment is required before this document can be downloaded.
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {canDownload ? (
              <Link
                href={`/api/scheme-requests/${request.id}/download`}
                className="scheme-bot-button-primary"
              >
                Download DOCX
              </Link>
            ) : null}

            {canRetry ? (
              <form
                action={`/api/scheme-requests/${request.id}/retry`}
                method="post"
              >
                <button type="submit" className="scheme-bot-button-primary">
                  Build again
                </button>
              </form>
            ) : null}

            <Link href="/scheme-bot" className="scheme-bot-button-secondary">
              Back to document studio
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
