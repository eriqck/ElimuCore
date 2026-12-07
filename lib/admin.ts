import "server-only";
import { redirect } from "next/navigation";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";

export async function requireAdminMember(nextPath = "/admin") {
  const memberContext = await getCurrentMemberContext();

  if (!memberContext.user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!hasAdminAccess(memberContext.profile)) {
    redirect("/account");
  }

  return memberContext;
}
