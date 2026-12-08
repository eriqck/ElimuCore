import type { Metadata } from "next";
import { KidsWorld } from "@/components/kids/kids-world";
import { getCurrentMemberContext, hasPremiumAccess } from "@/lib/membership";

export const metadata: Metadata = {
  title: "Kids World",
  description: "Play, explore and learn with KuReVise Kids World."
};

export default async function KidsPage() {
  const memberContext = await getCurrentMemberContext();
  const isPremium = hasPremiumAccess(memberContext);

  return <KidsWorld isPremium={isPremium} isAuthenticated={Boolean(memberContext.user)} />;
}
