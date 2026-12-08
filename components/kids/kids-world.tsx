"use client";

import { useEffect, useMemo, useState } from "react";

type Challenge = {
  prompt: string;
  count: number;
  emoji: string;
  choices: number[];
  hint: string;
};

type ChildProfile = {
  id: string;
  display_name: string;
  avatar_key: string;
  learning_stage: string | null;
};

const challenges: Challenge[] = [
  { prompt: "How many butterflies can you see?", count: 3, emoji: "🦋", choices: [2, 3, 4], hint: "Touch each butterfly and count slowly." },
  { prompt: "How many elephants are on the path?", count: 4, emoji: "🐘", choices: [3, 4, 5], hint: "Point to each elephant as you count." },
  { prompt: "How many bright yellow stars are there?", count: 5, emoji: "⭐", choices: [4, 5, 6], hint: "Let's count all the stars together." }
];

export function KidsWorld({ isPremium, isAuthenticated }: { isPremium: boolean; isAuthenticated: boolean }) {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [newName, setNewName] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [progressMessage, setProgressMessage] = useState("");
  const [profilesLoading, setProfilesLoading] = useState(isAuthenticated);
  const challenge = challenges[challengeIndex];
  const isCorrect = selected === challenge.count;
  const finished = completed.length === challenges.length;
  const stars = completed.length;
  const objects = useMemo(
    () => Array.from({ length: challenge.count }, (_, index) => index),
    [challenge.count]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setProfilesLoading(false);
      return;
    }

    let cancelled = false;
    fetch("/api/kids/profiles", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load profiles.");
        if (!cancelled) {
          const nextProfiles = (body.profiles ?? []) as ChildProfile[];
          setProfiles(nextProfiles);
          setSelectedProfileId((current) => current || nextProfiles[0]?.id || "");
        }
      })
      .catch((error: Error) => {
        if (!cancelled) setProfileMessage(error.message);
      })
      .finally(() => {
        if (!cancelled) setProfilesLoading(false);
      });

    return () => { cancelled = true; };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !selectedProfileId) {
      setCompleted([]);
      return;
    }

    let cancelled = false;
    fetch(`/api/kids/progress?childProfileId=${encodeURIComponent(selectedProfileId)}`, { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load saved progress.");
        const saved = (body.progress ?? []).find((item: { game_slug: string }) => item.game_slug === "counting-safari");
        const indexes = saved?.progress?.challengeIndexes;
        if (!cancelled && Array.isArray(indexes)) {
          setCompleted(indexes.filter((value: unknown) => Number.isInteger(value) && Number(value) >= 0 && Number(value) < challenges.length));
        }
      })
      .catch((error: Error) => {
        if (!cancelled) setProgressMessage(error.message);
      });

    return () => { cancelled = true; };
  }, [isAuthenticated, selectedProfileId]);

  async function createProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim()) return;
    setProfileBusy(true);
    setProfileMessage("");
    try {
      const response = await fetch("/api/kids/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: newName.trim(), avatarKey: "ellie" })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not create profile.");
      setProfiles((current) => [...current, body.profile as ChildProfile]);
      setSelectedProfileId(body.profile.id);
      setNewName("");
      setProfileMessage("Child profile created. Learning progress will be saved to this profile.");
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : "Could not create profile.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function saveProgress(nextCompleted: number[]) {
    if (!isAuthenticated || !selectedProfileId) return;
    setProgressMessage("Saving progress…");
    try {
      const response = await fetch("/api/kids/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childProfileId: selectedProfileId,
          gameSlug: "counting-safari",
          completedChallenges: nextCompleted.length,
          stars: nextCompleted.length,
          progress: { challengeIndexes: nextCompleted }
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save progress.");
      setProgressMessage("Progress saved ✓");
    } catch (error) {
      setProgressMessage(error instanceof Error ? error.message : "Progress could not be saved.");
    }
  }

  function chooseAnswer(answer: number) {
    if (completed.includes(challengeIndex)) return;
    setSelected(answer);
    if (answer === challenge.count) {
      const nextCompleted = [...completed, challengeIndex];
      setCompleted(nextCompleted);
      void saveProgress(nextCompleted);
    }
  }

  function nextChallenge() {
    setSelected(null);
    setShowHint(false);
    setChallengeIndex((current) => (current + 1) % challenges.length);
  }

  function restart() {
    setChallengeIndex(0);
    setSelected(null);
    setCompleted([]);
    setShowHint(false);
    if (isAuthenticated && selectedProfileId) {
      void saveProgress([]);
    }
  }

  useEffect(() => {
    setChallengeIndex(0);
    setSelected(null);
    setShowHint(false);
  }, [selectedProfileId]);

  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#26334a]">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fff0cf] via-[#f4f8ff] to-[#e7f8f1]">
        <div className="pointer-events-none absolute -left-16 top-12 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-12 bottom-0 h-56 w-56 rounded-full bg-sky-200/50 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a href="/" className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-extrabold text-[#841239] shadow-sm">
              <span aria-hidden="true">❤️</span> KuReVise
            </a>
            <div className="rounded-full border border-amber-200 bg-white/85 px-4 py-2 text-sm font-bold text-amber-800">
              ⭐ {stars} / {challenges.length} stars
            </div>
          </div>

          <div className="grid items-center gap-8 py-10 md:grid-cols-[1.1fr_0.9fr] md:py-16">
            <div>
              <p className="mb-3 inline-flex rounded-full bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#8b1038]">
                Welcome to Kids World
              </p>
              <h1 className="max-w-2xl text-4xl font-black leading-tight text-[#26334a] sm:text-5xl lg:text-6xl">
                Big adventures for <span className="text-[#8b1038]">little learners!</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Explore playful learning, solve little challenges and collect stars as you learn.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#play" className="rounded-full bg-[#8b1038] px-6 py-3 font-extrabold text-white shadow-lg shadow-rose-900/15 transition hover:-translate-y-0.5 hover:bg-[#6e0d2b]">
                  Play counting game <span aria-hidden="true">→</span>
                </a>
                <span className="rounded-full border border-white bg-white/80 px-5 py-3 text-sm font-bold text-slate-600">Learn • Play • Grow</span>
              </div>
            </div>
            <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
              <div className="absolute h-72 w-72 rounded-full bg-white/70 shadow-inner sm:h-80 sm:w-80" />
              <div className="relative grid h-64 w-64 place-items-center rounded-[2.5rem] border-8 border-white bg-gradient-to-br from-emerald-100 to-sky-100 shadow-2xl sm:h-72 sm:w-72">
                <span className="text-[8rem] drop-shadow-md" role="img" aria-label="Friendly elephant">🐘</span>
                <span className="absolute -right-3 top-5 rounded-2xl bg-white px-3 py-2 text-2xl shadow-lg">🦋</span>
                <span className="absolute -bottom-3 -left-3 rounded-2xl bg-white px-3 py-2 text-2xl shadow-lg">⭐</span>
              </div>
              <div className="absolute -bottom-5 right-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-[#8b1038] shadow-lg">Hello, explorer! 👋</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-violet-700">Little learner profile</p>
              <h2 className="mt-1 text-xl font-black">Who is playing today?</h2>
            </div>
            {isAuthenticated ? <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Parent account connected</span> : <a href="/login?next=%2Fkids" className="rounded-full bg-[#8b1038] px-4 py-2 text-sm font-bold text-white">Sign in to save progress</a>}
          </div>
          {isAuthenticated && (
            <>
              {profilesLoading ? <p className="mt-4 text-sm text-slate-500">Loading child profiles…</p> : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {profiles.map((profile) => (
                    <button key={profile.id} onClick={() => setSelectedProfileId(profile.id)} className={`rounded-full border px-4 py-2 text-sm font-bold transition ${selectedProfileId === profile.id ? "border-violet-500 bg-violet-50 text-violet-800" : "border-slate-200 bg-white text-slate-600"}`}>
                      {profile.avatar_key === "ellie" ? "🧒" : "🌟"} {profile.display_name}
                    </button>
                  ))}
                  {profiles.length === 0 && <p className="text-sm text-slate-500">Create a profile to keep each child's stars and learning progress separate.</p>}
                </div>
              )}
              <form onSubmit={createProfile} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <label htmlFor="child-name" className="sr-only">Child's first name or nickname</label>
                <input id="child-name" value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={40} placeholder="Child's first name or nickname" className="min-h-11 flex-1 rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100" />
                <button disabled={profileBusy || !newName.trim()} className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50">{profileBusy ? "Creating…" : "＋ Add child"}</button>
              </form>
              {profileMessage && <p aria-live="polite" className="mt-2 text-sm text-slate-600">{profileMessage}</p>}
              {progressMessage && <p aria-live="polite" className="mt-1 text-xs text-slate-500">{progressMessage}</p>}
            </>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#8b1038]">Choose your adventure</p>
            <h2 className="mt-2 text-3xl font-black">What shall we learn today?</h2>
          </div>
          <p className="text-sm text-slate-500">More adventures are coming soon.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-3xl border border-amber-100 bg-white p-5 shadow-sm">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-amber-100 text-4xl">🔢</div>
            <h3 className="text-xl font-extrabold">Counting Safari</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Count butterflies, elephants and stars in a fun mini-game.</p>
            <a href="#play" className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-700">FREE • PLAY NOW →</a>
          </article>
          <article className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-sky-100 text-4xl">🔤</div>
            <h3 className="text-xl font-extrabold">Alphabet Adventures</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Meet letters, discover sounds and build first words.</p>
            <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">{isPremium ? "PREMIUM MEMBER • COMING SOON" : "PREMIUM • LOCKED"}</span>
            {!isPremium && <a href="/account" className="mt-3 inline-flex rounded-full border border-amber-200 px-4 py-2 text-sm font-bold text-amber-800 hover:bg-amber-50">View membership</a>}
          </article>
          <article className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-rose-100 text-4xl">🎨</div>
            <h3 className="text-xl font-extrabold">Colour & Create</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Bring friendly animals to life with bright colours.</p>
            <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">{isPremium ? "PREMIUM MEMBER • COMING SOON" : "PREMIUM • LOCKED"}</span>
            {!isPremium && <a href="/account" className="mt-3 inline-flex rounded-full border border-amber-200 px-4 py-2 text-sm font-bold text-amber-800 hover:bg-amber-50">View membership</a>}
          </article>
        </div>
      </section>

      <section id="play" className="mx-auto max-w-4xl scroll-mt-8 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-emerald-100 bg-white shadow-xl shadow-emerald-900/5">
          <div className="bg-gradient-to-r from-[#176b58] to-[#239779] px-6 py-6 text-white sm:px-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-100">Free mini-game</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">Counting Safari 🦋</h2>
            <p className="mt-2 text-sm text-emerald-50">Help our animal friends by counting the pictures.</p>
          </div>
          <div className="p-6 sm:p-8">
            {finished ? (
              <div className="py-8 text-center">
                <div className="text-6xl">🏆</div>
                <h3 className="mt-4 text-3xl font-black text-[#176b58]">Safari superstar!</h3>
                <p className="mt-2 text-slate-600">You completed every challenge and earned {stars} stars. Amazing work!</p>
                <button onClick={restart} className="mt-6 rounded-full bg-[#8b1038] px-6 py-3 font-extrabold text-white">Play again</button>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-slate-500">Challenge {challengeIndex + 1} of {challenges.length}</span>
                  <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(completed.length / challenges.length) * 100}%` }} />
                  </div>
                </div>
                <h3 className="text-center text-xl font-extrabold sm:text-2xl">{challenge.prompt}</h3>
                <div className="my-8 flex min-h-36 flex-wrap items-center justify-center gap-4 rounded-3xl bg-[#f0faf5] p-6">
                  {objects.map((item) => <span key={item} className="animate-bounce text-5xl sm:text-6xl" style={{ animationDelay: `${item * 100}ms` }} role="img" aria-label={challenge.emoji}>{challenge.emoji}</span>)}
                </div>
                <p className="mb-4 text-center text-sm font-semibold text-slate-500">Tap the correct number:</p>
                <div className="flex justify-center gap-3">
                  {challenge.choices.map((choice) => (
                    <button key={choice} onClick={() => chooseAnswer(choice)} disabled={completed.includes(challengeIndex)} aria-pressed={selected === choice} className={`grid h-14 w-14 place-items-center rounded-2xl border-2 text-xl font-black transition sm:h-16 sm:w-16 ${selected === choice ? (isCorrect ? "border-emerald-500 bg-emerald-100 text-emerald-800" : "border-rose-300 bg-rose-50 text-rose-700") : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50"} disabled:cursor-default`}>
                      {choice}
                    </button>
                  ))}
                </div>
                <div aria-live="polite" className="mt-5 min-h-12 text-center">
                  {selected !== null && isCorrect && <p className="font-extrabold text-emerald-700">Brilliant! That's correct. You earned a star! ⭐</p>}
                  {selected !== null && !isCorrect && <p className="font-bold text-rose-700">Good try! Have another go or ask for a hint. 💚</p>}
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <button onClick={() => setShowHint((value) => !value)} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">{showHint ? "Hide hint" : "Need a hint?"}</button>
                  {completed.includes(challengeIndex) && <button onClick={nextChallenge} className="rounded-full bg-[#176b58] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#105440]">Next challenge →</button>}
                </div>
                {showHint && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-900">💡 {challenge.hint}</p>}
              </>
            )}
          </div>
        </div>
        {!isAuthenticated && <p className="mt-4 text-center text-sm text-slate-500">You can play for free without signing in. Sign in and add a child profile to save stars and progress between visits.</p>}
      </section>
    </main>
  );
}
