import { NextResponse } from "next/server";

// Only pre-approved game dialogue can be synthesized through this public endpoint.
// This prevents the endpoint from becoming an unrestricted text-to-speech proxy.
const teacherMonicaClips: Record<string, string> = {
  elephantWelcome: "[warmly] Hello, little explorer! I'm Teacher Monica. Ellie and her elephant friends are waiting. Shall we count them together?",
  parrotWelcome: "[cheerfully] Hello, superstar! I'm Teacher Monica. Pip the Parrot is ready to count the colourful birds with you. Are you ready?",
  monkeyWelcome: "[playfully] Hi, little explorer! Teacher Monica here. Momo the Monkey has a fun counting challenge for us. Let's do it together!",
  elephantTap: "[gently] Look at these lovely elephants! Let's count them slowly, one by one. How many can you see?",
  parrotTap: "[excitedly] What beautiful birds! Follow them with your eyes and count each one. You are doing brilliantly!",
  monkeyTap: "[playfully] Those cheeky monkeys are having fun! Let's count every single one. Ready? Here we go!",
  hintElephant: "[encouragingly] Touch each elephant as you count. One, two, three. Take your time!",
  hintParrot: "[gently] Look up into the sky. Point to each colourful bird and count them slowly.",
  hintMonkey: "[warmly] Follow the monkeys one by one. Count carefully, and don't leave anyone out!",
  correct: "[excitedly] Wonderful work! You got it right! You've earned a bright safari star. Give yourself a big clap!",
  tryAgain: "[gently] That was a lovely try! Let's look again and count slowly together. I know you can do it!",
  replay: "[cheerfully] Hooray! Let's go on another safari adventure. Teacher Monica is right here with you!"
};

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clip = searchParams.get("clip") ?? "";
  const text = teacherMonicaClips[clip];

  if (!text) {
    return NextResponse.json({ error: "Unknown Teacher Monica audio clip." }, { status: 404 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID || "HcMTEGMYRNQb2ZzfMkEK";
  const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_v4";

  if (!apiKey || !voiceId) {
    return NextResponse.json(
      { error: "Teacher Monica's voice is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: {
            stability: 0.42,
            similarity_boost: 0.8,
            style: 0.35,
            use_speaker_boost: true
          }
        }),
        signal: AbortSignal.timeout(25000)
      }
    );

    if (!response.ok) {
      console.error("ElevenLabs speech request failed:", response.status);
      return NextResponse.json(
        { error: "Teacher Monica's voice is temporarily unavailable." },
        { status: 502 }
      );
    }

    const audio = await response.arrayBuffer();
    return new NextResponse(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400"
      }
    });
  } catch (error) {
    console.error("Teacher Monica speech generation error:", error);
    return NextResponse.json(
      { error: "Could not generate Teacher Monica's voice right now." },
      { status: 502 }
    );
  }
}
