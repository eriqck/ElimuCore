"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type SafariChallenge = {
  prompt: string;
  count: number;
  animal: string;
  animalName: string;
  choices: number[];
  hint: string;
  voiceGreeting: string;
  voiceAnimalClip: string;
  hintClip: string;
};

const safariChallenges: SafariChallenge[] = [
  {
    prompt: "How many elephants are walking to the water?",
    count: 3,
    animal: "🐘",
    animalName: "Ellie the Elephant",
    choices: [2, 3, 4],
    hint: "Touch each elephant as you count: one, two, three!",
    voiceGreeting: "elephantWelcome",
    voiceAnimalClip: "elephantTap",
    hintClip: "hintElephant"
  },
  {
    prompt: "How many colourful birds are flying above the trees?",
    count: 4,
    animal: "🦜",
    animalName: "Pip the Parrot",
    choices: [3, 4, 5],
    hint: "Look up! Count each flying bird slowly.",
    voiceGreeting: "parrotWelcome",
    voiceAnimalClip: "parrotTap",
    hintClip: "hintParrot"
  },
  {
    prompt: "How many cheeky monkeys are playing in the forest?",
    count: 5,
    animal: "🐒",
    animalName: "Momo the Monkey",
    choices: [4, 5, 6],
    hint: "Follow the monkeys one by one. How many can you see?",
    voiceGreeting: "monkeyWelcome",
    voiceAnimalClip: "monkeyTap",
    hintClip: "hintMonkey"
  }
];

export function SafariAdventure({
  completedIndexes,
  onChallengeComplete
}: {
  completedIndexes: number[];
  onChallengeComplete: (indexes: number[]) => void;
}) {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceError, setVoiceError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const [celebrating, setCelebrating] = useState(false);
  const challenge = safariChallenges[challengeIndex];
  const done = safariChallenges.every((_, index) => completedIndexes.includes(index));
  const alreadyDone = completedIndexes.includes(challengeIndex);
  const objects = useMemo(
    () => Array.from({ length: challenge.count }, (_, index) => index),
    [challenge.count]
  );

  async function speak(clipId: string) {
    if (!voiceOn) return;
    setVoiceError("");
    audioRef.current?.pause();

    try {
      let audioUrl = audioCacheRef.current.get(clipId);
      if (!audioUrl) {
        const response = await fetch(`/api/kids/voice?clip=${encodeURIComponent(clipId)}`, {
          cache: "force-cache"
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || "Teacher Monica's voice is unavailable.");
        }
        audioUrl = URL.createObjectURL(await response.blob());
        audioCacheRef.current.set(clipId, audioUrl);
      }

      if (!voiceOn) return;
      const player = new Audio(audioUrl);
      audioRef.current = player;
      await player.play();
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : "Teacher Monica's voice is unavailable.");
    }
  }

  useEffect(() => () => {
    audioRef.current?.pause();
    audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
    audioCacheRef.current.clear();
  }, []);

  function chooseAnswer(choice: number) {
    if (alreadyDone || celebrating) return;
    setAnswer(choice);
    if (choice === challenge.count) {
      const next = [...new Set([...completedIndexes, challengeIndex])];
      onChallengeComplete(next);
      setCelebrating(true);
      void speak("correct");
    } else {
      void speak("tryAgain");
    }
  }

  function nextAdventure() {
    const nextIndex = safariChallenges.findIndex(
      (_, index) => !completedIndexes.includes(index)
    );
    const targetIndex = nextIndex === -1 ? 0 : nextIndex;
    setChallengeIndex(targetIndex);
    setAnswer(null);
    setHintOpen(false);
    setCelebrating(false);
    void speak(safariChallenges[targetIndex].voiceGreeting);
  }

  function restartAdventure() {
    onChallengeComplete([]);
    setChallengeIndex(0);
    setAnswer(null);
    setHintOpen(false);
    setCelebrating(false);
    void speak("replay");
  }

  return (
    <section className="overflow-hidden rounded-[2rem] border border-emerald-100 bg-white shadow-xl shadow-emerald-900/5">
      <div className="bg-gradient-to-r from-[#176b58] via-[#20866d] to-[#35a77e] px-5 py-6 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-100">Animated learning adventure</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">Animal Safari 🌿</h2>
            <p className="mt-2 text-sm text-emerald-50">Meet your animal friends, listen, count and collect stars!</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (voiceOn) audioRef.current?.pause();
              setVoiceOn((value) => !value);
            }}
            aria-pressed={voiceOn}
            className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/25"
          >
            {voiceOn ? "🔊 Monica on" : "🔇 Monica off"}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-sm font-extrabold text-slate-600">Safari stars</span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-black text-amber-700">⭐ {completedIndexes.length} / 3</span>
        </div>
        <div className="mb-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 transition-all duration-700" style={{ width: `${(completedIndexes.length / 3) * 100}%` }} />
        </div>

        {done ? (
          <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-50 to-emerald-50 px-5 py-10 text-center">
            <div className="safari-trophy text-7xl">🏆</div>
            <h3 className="mt-4 text-3xl font-black text-emerald-800">Safari superstar!</h3>
            <p className="mx-auto mt-2 max-w-md text-slate-600">You helped all your animal friends. You are a brilliant little explorer!</p>
            <div className="my-5 text-3xl">⭐ 🌟 ⭐ 🌟 ⭐</div>
            <button type="button" onClick={restartAdventure} className="rounded-full bg-[#176b58] px-7 py-3 font-extrabold text-white shadow-lg transition hover:-translate-y-0.5">Explore again ↻</button>
          </div>
        ) : (
          <>
            <div className="safari-scene relative isolate min-h-[265px] overflow-hidden rounded-[1.7rem] border border-sky-100 sm:min-h-[320px]">
              <div className="safari-sun absolute right-7 top-5 h-14 w-14 rounded-full bg-amber-300 shadow-[0_0_45px_12px_rgba(253,224,71,0.35)] sm:right-12 sm:top-8 sm:h-20 sm:w-20" />
              <div className="absolute left-7 top-8 text-3xl opacity-80 sm:left-16 sm:text-4xl">☁️</div>
              <div className="absolute right-1/3 top-14 text-2xl opacity-70">☁️</div>
              <div className="safari-hill safari-hill-back absolute -bottom-12 -left-8 h-36 w-[75%] rounded-[50%] bg-[#a6d78c]" />
              <div className="safari-hill absolute -bottom-16 -right-12 h-44 w-[75%] rounded-[50%] bg-[#72bd78]" />
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#4e9d65] to-transparent" />
              <div className="absolute bottom-4 left-4 text-4xl sm:bottom-6 sm:left-10 sm:text-5xl">🌴</div>
              <div className="absolute bottom-5 right-5 text-4xl sm:bottom-7 sm:right-12 sm:text-5xl">🌳</div>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-2xl">🌼 🌱 🌼</div>

              <div className="absolute left-1/2 top-5 z-10 w-[85%] -translate-x-1/2 text-center sm:top-7">
                <span className="inline-flex rounded-full border border-white/80 bg-white/85 px-4 py-2 text-xs font-extrabold text-emerald-800 shadow-sm sm:text-sm">Tap an animal to hear Teacher Monica!</span>
              </div>

              <div className="absolute inset-x-0 bottom-12 z-10 flex items-end justify-center gap-1 px-3 sm:bottom-14 sm:gap-4">
                {objects.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => void speak(challenge.voiceAnimalClip)}
                    aria-label={`Hear animal number ${item + 1}`}
                    className="safari-animal group relative rounded-2xl px-0.5 text-5xl drop-shadow-[0_9px_5px_rgba(30,70,45,0.2)] transition hover:scale-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white sm:text-7xl"
                    style={{ animationDelay: `${item * 160}ms` }}
                  >
                    <span className="inline-block">{challenge.animal}</span>
                    <span className="absolute -bottom-2 left-1/2 h-2 w-7 -translate-x-1/2 rounded-full bg-emerald-950/15 blur-[2px]" />
                  </button>
                ))}
              </div>
              <div className="absolute bottom-2 left-3 z-10 text-[10px] font-bold uppercase tracking-widest text-emerald-950/60 sm:left-5">Sunny Savanna</div>
              <div className="absolute bottom-2 right-3 z-10 text-[10px] font-bold text-emerald-950/60 sm:right-5">🌿 Wild friends</div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Your animal guide</p>
                <p className="mt-1 text-lg font-black text-slate-800">{challenge.animalName}</p>
              </div>
              <button type="button" onClick={() => void speak(challenge.voiceGreeting)} className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-extrabold text-emerald-800 hover:bg-emerald-100">🗣️ Talk to Teacher Monica</button>
            </div>

            <div className="mt-5 rounded-3xl bg-[#f0faf5] p-5 sm:p-6">
              <p className="text-center text-xl font-black text-slate-800 sm:text-2xl">{challenge.prompt}</p>
              <p className="mt-2 text-center text-sm font-semibold text-slate-500">Choose the right number</p>
              <div className="mt-5 flex justify-center gap-3">
                {challenge.choices.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => chooseAnswer(choice)}
                    disabled={alreadyDone || celebrating}
                    aria-pressed={answer === choice}
                    className={`grid h-14 w-14 place-items-center rounded-2xl border-2 text-xl font-black transition hover:-translate-y-1 sm:h-16 sm:w-16 ${answer === choice ? (choice === challenge.count ? "border-emerald-500 bg-emerald-100 text-emerald-800" : "border-rose-300 bg-rose-50 text-rose-700") : "border-white bg-white text-slate-700 shadow-sm hover:border-emerald-300"} disabled:cursor-default`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-5 min-h-12 text-center">
                {celebrating && <div className="safari-success"><p className="text-lg font-black text-emerald-700">Hooray! You did it! ⭐</p><p className="mt-1 text-sm font-semibold text-emerald-700">Your animal friend is dancing because you got it right!</p><div className="mt-2 text-3xl">🎉 🥳 ✨</div></div>}
                {answer !== null && answer !== challenge.count && !celebrating && <p className="font-bold text-rose-700">Lovely try! Count the animals again. You can do it! 💚</p>}
                {alreadyDone && !celebrating && <p className="font-bold text-emerald-700">You have already earned this safari star! ⭐</p>}
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => { setHintOpen((value) => !value); void speak(challenge.hintClip); }} className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">{hintOpen ? "Hide my hint" : "💡 Give me a hint"}</button>
                {(celebrating || alreadyDone) && <button type="button" onClick={nextAdventure} className="rounded-full bg-[#176b58] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#105440]">Next adventure →</button>}
              </div>
              {hintOpen && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-900">💡 {challenge.hint}</p>}
              {voiceError && <p role="status" className="mt-3 text-center text-xs font-semibold text-rose-600">{voiceError}</p>}
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        .safari-scene { background: linear-gradient(180deg, #9de1f5 0%, #c9f0f4 55%, #d9efb6 100%); }
        .safari-sun { animation: sun-glow 3s ease-in-out infinite alternate; }
        .safari-animal { animation: animal-bob 1.5s ease-in-out infinite; transform-origin: center bottom; }
        .safari-animal:nth-child(even) { animation-name: animal-walk; }
        .safari-hill { animation: hill-drift 8s ease-in-out infinite alternate; }
        .safari-hill-back { animation-duration: 11s; }
        .safari-success { animation: pop-in .45s cubic-bezier(.2,1.4,.4,1) both; }
        .safari-trophy { animation: trophy-bounce 1.2s ease-in-out infinite; }
        @keyframes animal-bob { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-12px) rotate(2deg); } }
        @keyframes animal-walk { 0%,100% { transform: translateY(0) rotate(3deg); } 50% { transform: translateY(-7px) rotate(-3deg); } }
        @keyframes hill-drift { from { transform: translateX(-3%); } to { transform: translateX(3%); } }
        @keyframes sun-glow { from { transform: scale(.96); } to { transform: scale(1.05); } }
        @keyframes pop-in { from { opacity: 0; transform: scale(.8); } to { opacity: 1; transform: scale(1); } }
        @keyframes trophy-bounce { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-9px) rotate(3deg); } }
        @media (prefers-reduced-motion: reduce) { .safari-animal, .safari-hill, .safari-sun, .safari-success, .safari-trophy { animation: none !important; } }
      `}</style>
    </section>
  );
}
