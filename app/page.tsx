"use client";

import React, { useState } from "react";

const SMARTPAY_ENDPOINT =
  "https://payhero-backend-m78g.onrender.com/api/runPrompt";

/**
 * Profile images: put 1(1).jpg ... 1(50).jpg inside your Next.js `public/` folder.
 * If you put them in a sub-folder (e.g. public/profiles), change IMAGE_BASE to "/profiles/".
 */
const IMAGE_BASE = "/";

type Profile = {
  id: number;
  name: string;
  location: string;
  age: number;
  duration: string;
  viewers: number;
  image: string;
  description: string;
};

const ages = [21, 24, 26, 23, 28, 22, 25, 27, 24, 29, 23, 26];

const imageFor = (n: number) => `${IMAGE_BASE}${encodeURIComponent(`1 (${n}).jpg`)}`;

const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.visibility = "hidden";
};

const names = [
  "Amani", "Zuri", "Isha", "Nia", "Ruby",
  "Imani", "kim ", "Maya", "Alex", "Talia",
  "Chero", "Wanjiku", "Yvonne", "Amara", "Saituni",
  "Naomi", "Malik", "Leah", "Dorex", "Aisha",
  "zawadi", "Kiara", "Sofia", "Melody", "Chela",
  "Faith", "moureen", "Sasha", "Jordan", "Neema",
  "pauline", "Miriam", "Benta", "Bella", "Mike",
  "Sharon", "Sarah", "Morra", "Lynn", "Khadija",
  "Joy", "Joyline", "Grace", "Aun", "Linet",
  "Mercy", "Ruth", "Salome", "Diana", "Queen"
];

const locations = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru",
  "Thika", "Eldoret", "Kiambu", "Nyeri"
];

const durations = [
  "3 min", "8 min", "12 min", "24 min",
  "45 min", "1 hr", "2 hrs", "4 hrs"
];

const profiles: Profile[] = names.slice(0, 50).map((name, index) => ({
  id: index + 1,
  name,
  location: locations[index % locations.length],
  age: ages[(index * 5) % ages.length],
  duration: durations[index % durations.length],
  viewers: 24 + ((index * 37) % 390),
  image: imageFor(index + 1),
  description: "Join this creator's latest video session."
}));

const steps = [
  {
    n: "01",
    title: "Browse creators",
    text: "Scroll through a curated gallery of creators and find someone who catches your eye."
  },
  {
    n: "02",
    title: "Unlock with M-Pesa",
    text: "One small payment of KSh 49 sent straight to your phone. Quick, simple and secure."
  },
  {
    n: "03",
    title: "Watch instantly",
    text: "Once your payment is verified, your video access opens up right away."
  }
];

function PayFlow({
  profile,
  onClose
}: {
  profile: Profile;
  onClose: () => void;
}) {
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState("idle");
  const [error, setError] = useState("");
  const [localId, setLocalId] = useState("");

  const initiatePay = async () => {
    const clean = phone.replace(/\D/g, "");

    if (!/^0[17]\d{8}$/.test(clean)) {
      setError("Enter a valid Kenyan phone number.");
      return;
    }

    setError("");
    setStep("loading");

    const id = `2MEET-${profile.id}-${Date.now()}`;
    setLocalId(id);

    try {
      const res = await fetch(SMARTPAY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone: clean,
          amount: 49,
          local_id: id,
          transaction_desc: `2MEET - Creator video ${profile.name}`,
          till_id: "2"
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.status === false) {
        setError(
          data.message ||
            data.error ||
            "Payment request failed. Please try again."
        );
        setStep("idle");
        return;
      }

      setStep("pending");
    } catch {
      setError("Unable to contact the payment server.");
      setStep("idle");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-[#141716] to-[#0c0e0d] shadow-[0_30px_120px_-20px_rgba(16,185,129,0.25)]">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-xl text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          ×
        </button>

        <div className="relative p-7">
          <div className="mb-6 flex items-center gap-4">
            <img
              src={profile.image}
              alt={profile.name}
              onError={handleImgError}
              className="h-14 w-14 rounded-2xl object-cover ring-2 ring-emerald-400/40"
            />
            <div>
              <h2 className="text-xl font-bold">Unlock video access</h2>
              <p className="text-sm text-gray-400">
                Creator: {profile.name}
              </p>
            </div>
          </div>

          <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
              One-time payment
            </p>
            <p className="mt-2 text-5xl font-black tracking-tight text-emerald-300">
              KSh 49
            </p>
            <p className="mt-2 text-xs text-gray-500">Secure M-Pesa payment</p>
          </div>

          {step === "idle" || step === "loading" ? (
            <>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                M-Pesa phone number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07XX XXX XXX"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-emerald-400/60"
              />

              {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

              <button
                onClick={initiatePay}
                disabled={step === "loading"}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-emerald-400 to-green-500 py-4 font-bold text-black shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-50"
              >
                {step === "loading" ? "Sending request..." : "Pay KSh 49"}
              </button>

              <p className="mt-4 text-center text-xs text-gray-500">
                An M-Pesa prompt will be sent to your phone.
              </p>
            </>
          ) : (
            <div className="py-5 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/10 text-3xl">
                ⏳
              </div>

              <h3 className="text-xl font-bold">Payment pending</h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Your payment request has been submitted. Complete the M-Pesa
                prompt and wait for payment verification.
              </p>

              <p className="mt-4 break-all text-xs text-gray-600">
                Reference: {localId}
              </p>

              <button
                onClick={onClose}
                className="mt-6 w-full rounded-xl border border-white/10 py-3 text-sm font-semibold transition hover:bg-white/5"
              >
                Close
              </button>
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
            <span>🔒</span>
            Secure payment processing
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [search, setSearch] = useState("");

  const filteredProfiles = profiles.filter((profile) => {
    const q = search.toLowerCase();
    return (
      profile.name.toLowerCase().includes(q) ||
      profile.location.toLowerCase().includes(q)
    );
  });

  const goToProfiles = () =>
    document
      .getElementById("profiles")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  const featured = profiles.slice(0, 4);

  return (
    <main className="min-h-screen bg-[#070908] text-white antialiased selection:bg-emerald-400/30">
      {/* HEADER */}

      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#070908]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <a href="#" className="text-2xl font-black tracking-tight">
            2<span className="text-emerald-300">MEET</span>
            <span className="text-emerald-300">.</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-gray-400 md:flex">
            <a href="#how" className="transition hover:text-white">
              How it works
            </a>
            <a href="#profiles" className="transition hover:text-white">
              Creators
            </a>
          </nav>

          <button
            onClick={goToProfiles}
            className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-emerald-200"
          >
            Explore
          </button>
        </div>
      </header>

      {/* HOMEPAGE / HERO */}

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/[0.12] blur-[120px]" />
        <div className="pointer-events-none absolute right-[-10%] top-40 h-[400px] w-[400px] rounded-full bg-amber-300/[0.05] blur-[110px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 md:px-8 md:pb-28 md:pt-24 lg:grid-cols-2">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
              Hook-ups Numbers
            </div>

            <h1 className="text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Meet Active girls Live,exclusive videos.
              <br />
              <span className="bg-gradient-to-r from-emerald-200 via-emerald-300 to-green-500 bg-clip-text text-transparent">
                favourite creator.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-gray-400 md:text-lg">
             Pata mtu hii wikendi,usibaki nyuma , numbers and exclusive live videos .....
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={goToProfiles}
                className="rounded-full bg-gradient-to-r from-emerald-300 to-green-500 px-8 py-4 text-sm font-extrabold text-black shadow-xl shadow-emerald-500/20 transition hover:brightness-110"
              >
                Explore creators →
              </button>
              <a
                href="#how"
                className="rounded-full border border-white/15 px-8 py-4 text-sm font-semibold text-gray-200 transition hover:bg-white/5"
              >
                How it works
              </a>
            </div>

            <div className="mt-12 flex gap-10 border-t border-white/[0.08] pt-8">
              <div>
               
              </div>
              <div>
                <p className="text-3xl font-black text-emerald-300">KSh 49</p>
                <p className="mt-1 text-xs uppercase tracking-widest text-gray-500">
                  Per unlock
                </p>
              </div>
              <div>
                <p className="text-3xl font-black">24/7</p>
                <p className="mt-1 text-xs uppercase tracking-widest text-gray-500">
                  Discovery
                </p>
              </div>
            </div>
          </div>

          {/* Hero image collage */}
          <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
            {featured.map((p, i) => (
              <div
                key={p.id}
                className={`relative aspect-square overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/60 ${
                  i % 2 === 1 ? "translate-y-8" : ""
                }`}
              >
                <img
                  src={p.image}
                  alt={`Fictional creator ${p.name}`}
                  onError={handleImgError}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-4 text-sm font-bold">
                  {p.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}


      {/* PROFILES */}

      <section id="profiles" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 md:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-emerald-300">
              gallery
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
              Explore creators
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {filteredProfiles.length} of profiles
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search creators or locations..."
              className="w-full rounded-full border border-white/10 bg-white/[0.04] py-4 pl-11 pr-5 text-sm outline-none transition placeholder:text-gray-600 focus:border-emerald-400/60"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProfiles.map((profile) => (
            <article
              key={profile.id}
              className="group cursor-pointer"
              onClick={() => setSelectedProfile(profile)}
            >
              {/* THUMBNAIL (16:9 rectangle) */}

              <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1a1f1d] to-[#0d100f] shadow-xl shadow-black/40 transition duration-300 group-hover:border-emerald-400/40 group-hover:shadow-[0_20px_60px_-20px_rgba(16,185,129,0.4)]">
                <div className="absolute inset-0 flex items-center justify-center text-5xl font-black text-white/10">
                  {profile.name.charAt(0)}
                </div>

                <img
                  src={profile.image}
                  alt={`Fictional creator ${profile.name}`}
                  onError={handleImgError}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-black/65 px-2.5 py-1.5 backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-green-400">
                    Live
                  </span>
                </div>

                <div className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white">
                  {profile.duration}
                </div>

                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-xl text-black shadow-2xl">
                    ▶
                  </div>
                </div>
              </div>

              {/* DETAILS */}

              <div className="mt-4 flex gap-3.5">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-emerald-400/15 ring-1 ring-emerald-400/30">
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-emerald-300">
                    {profile.name.charAt(0)}
                  </span>
                  <img
                    src={profile.image}
                    alt=""
                    onError={handleImgError}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold leading-snug">
                    {profile.name}, {profile.age}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-gray-200">
                    {profile.location}, Kenya
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-300">
                    {profile.viewers} viewers
                    <span className="text-gray-500"> · </span>
                    <span className="text-amber-300">Age {profile.age}</span>
                    <span className="text-gray-500"> · </span>
                    <span className="text-sky-300">{profile.duration}</span>
                  </p>
                  <p className="mt-2 line-clamp-1 text-xs text-gray-300">
                    {profile.description}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProfile(profile);
                    }}
                    className="rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-black transition hover:bg-emerald-200 active:scale-[0.97]"
                  >
                    Watch
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProfile(profile);
                    }}
                    className="rounded-full bg-gradient-to-r from-emerald-400 to-green-500 px-5 py-2.5 text-xs font-extrabold text-black shadow-lg shadow-emerald-500/20 transition hover:brightness-110 active:scale-[0.97]"
                  >
                    Get number
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredProfiles.length === 0 && (
          <div className="py-24 text-center">
            <p className="text-lg font-bold">No creators found</p>
            <p className="mt-2 text-sm text-gray-500">
              Try a different name or location.
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/[0.06] bg-[#050706]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-10 text-center sm:flex-row sm:text-left md:px-8">
          <div>
            <p className="text-xl font-black">
              2<span className="text-emerald-300">MEET</span>.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Discover creators and content.
            </p>
          </div>

          <p className="text-xs text-gray-600">
            © 2026 2MEET. All rights reserved.
          </p>
        </div>
      </footer>

      {/* PAYMENT MODAL */}

      {selectedProfile && (
        <PayFlow
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </main>
  );
}
