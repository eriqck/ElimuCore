import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to view learning progress." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const childProfileId = searchParams.get("childProfileId");

  if (!childProfileId) {
    return NextResponse.json({ error: "childProfileId is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("kids_game_progress")
    .select("game_slug, completed_challenges, stars, progress, last_played_at")
    .eq("child_profile_id", childProfileId);

  if (error) {
    return NextResponse.json({ error: "Could not load game progress." }, { status: 500 });
  }

  return NextResponse.json({ progress: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to save learning progress." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A valid JSON body is required." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid progress details." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const childProfileId = typeof input.childProfileId === "string" ? input.childProfileId : "";
  const gameSlug = typeof input.gameSlug === "string" ? input.gameSlug : "";
  const completedChallenges = input.completedChallenges;
  const stars = input.stars;
  const progress = input.progress;

  if (!childProfileId || !/^[a-z0-9-]{1,80}$/.test(gameSlug)) {
    return NextResponse.json({ error: "A valid child profile and game are required." }, { status: 400 });
  }

  if (
    !Number.isInteger(completedChallenges) ||
    (completedChallenges as number) < 0 ||
    !Number.isInteger(stars) ||
    (stars as number) < 0
  ) {
    return NextResponse.json({ error: "Progress counts must be non-negative whole numbers." }, { status: 400 });
  }

  if (!progress || typeof progress !== "object" || Array.isArray(progress)) {
    return NextResponse.json({ error: "Progress data must be an object." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("kids_game_progress")
    .upsert({
      child_profile_id: childProfileId,
      game_slug: gameSlug,
      completed_challenges: completedChallenges,
      stars,
      progress
    }, { onConflict: "child_profile_id,game_slug" })
    .select("game_slug, completed_challenges, stars, progress, last_played_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not save progress for this child profile." }, { status: 500 });
  }

  return NextResponse.json({ progress: data });
}
