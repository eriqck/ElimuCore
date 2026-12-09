import { NextRequest, NextResponse } from "next/server";
import { encodeNotice } from "@/lib/auth";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";
import {
  generateSchemeRequestOutput,
  getSchemeRequestById,
  getSchemeRequestForGuest,
  getSchemeRequestForUser,
  guestSchemeAccessCookieName
} from "@/lib/scheme-bot";
import { getTeacherDocumentKindLabel } from "@/lib/teacher-documents";

export async function POST(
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
    return NextResponse.redirect(
      new URL(
        `/scheme-bot?notice=${encodeNotice("That scheme request could not be found.")}`,
        request.url
      ),
      { status: 303 }
    );
  }

  if (schemeRequest.accessMode !== "premium" && !schemeRequest.paidAt) {
    return NextResponse.redirect(
      new URL(
        `/scheme-bot/${schemeRequest.id}?notice=${encodeNotice("Complete payment before retrying this document.")}`,
        request.url
      ),
      { status: 303 }
    );
  }

  try {
    const generatedRequest = await generateSchemeRequestOutput(schemeRequest.id);
    const documentLabel = getTeacherDocumentKindLabel(generatedRequest.outputKind);

    return NextResponse.redirect(
      new URL(
        `/scheme-bot/${schemeRequest.id}?notice=${encodeNotice(`${documentLabel} prepared successfully.`)}`,
        request.url
      ),
      { status: 303 }
    );
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim()
        ? error.message
        : "We could not retry that document right now.";

    return NextResponse.redirect(
      new URL(
        `/scheme-bot/${schemeRequest.id}?notice=${encodeNotice(message)}`,
        request.url
      ),
      { status: 303 }
    );
  }
}
