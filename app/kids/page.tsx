import type { Metadata } from "next";
import { KidsWorld } from "@/components/kids/kids-world";

export const metadata: Metadata = {
  title: "Kids World",
  description: "Play, explore and learn with KuReVise Kids World."
};

export default function KidsPage() {
  return <KidsWorld />;
}
