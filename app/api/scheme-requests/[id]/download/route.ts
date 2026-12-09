import { NextRequest, NextResponse } from "next/server";
import { encodeNotice } from "@/lib/auth";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";
import {
  getSchemeRequestById,
  getSchemeRequestForGuest,
  getSchemeRequestForUser,
  guestSchemeAccessCookieName
} from "@/lib/scheme-bot";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const memberContext = await getCurrentMemberContext();
  const ownedRequest = memberContext.user
    ? hasAdminAccess(memberContext.profile)
      ? await getSchemeRequestById(id)
      : await getSchemeRequestForUser(id, memberContext.user.id)
    : null;
  const schemeRequest =
    ownedRequest ??
    (await getSchemeRequestForGuest(
      id,
      request.cookies.get(guestSchemeAccessCookieName(id))?.value ?? ""
    ));

  if (!schemeRequest) {
    return NextResponse.json(
      { error: "Scheme request not found." },
      { status: 404 }
    );
  }

  if (
    schemeRequest.accessMode !== "premium" &&
    !schemeRequest.paidAt
  ) {
    return NextResponse.json(
      { error: "Payment is required before downloading this document." },
      { status: 403 }
    );
  }

  if (schemeRequest.status !== "completed") {
    return NextResponse.redirect(
      new URL(
        `/scheme-bot/${schemeRequest.id}?notice=${encodeNotice("This document is not ready to download yet.")}`,
        request.url
      ),
      { status: 303 }
    );
  }

  if (!schemeRequest.storageBucket || !schemeRequest.storagePath) {
    return NextResponse.redirect(
      new URL(
        `/scheme-bot/${schemeRequest.id}?notice=${encodeNotice("This document file is not ready yet.")}`,
        request.url
      ),
      { status: 303 }
    );
  }

  const supabase = createAdminClient();
  const { data: signedUrl, error } = await supabase.storage
    .from(schemeRequest.storageBucket)
    .createSignedUrl(schemeRequest.storagePath, 60 * 5, {
      download:
        schemeRequest.generatedTitle ??
        `${schemeRequest.classLabel} ${schemeRequest.subject} document.docx`
    });

  if (error || !signedUrl?.signedUrl) {
    return NextResponse.json(
      { error: "Could not create a scheme download link right now." },
      { status: 500 }
    );
  }

  return NextResponse.redirect(signedUrl.signedUrl, { status: 302 });
}
