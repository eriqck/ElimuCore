import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to manage child profiles." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("kids_child_profiles")
    .select("id, display_name, avatar_key, learning_stage, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Could not load child profiles." }, { status: 500 });
  }

  return NextResponse.json({ profiles: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to create a child profile." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A valid JSON body is required." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid profile details." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
  const avatarKey = typeof input.avatarKey === "string" ? input.avatarKey : "ellie";
  const learningStage = typeof input.learningStage === "string" ? input.learningStage.trim() : null;

  if (!displayName || displayName.length > 40) {
    return NextResponse.json({ error: "Name must be between 1 and 40 characters." }, { status: 400 });
  }

  if (!["ellie", "monica", "elephant", "butterfly"].includes(avatarKey)) {
    return NextResponse.json({ error: "Choose a supported avatar." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("kids_child_profiles")
    .insert({
      parent_user_id: user.id,
      display_name: displayName,
      avatar_key: avatarKey,
      learning_stage: learningStage
    })
    .select("id, display_name, avatar_key, learning_stage, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not create the child profile." }, { status: 500 });
  }

  return NextResponse.json({ profile: data }, { status: 201 });
}
