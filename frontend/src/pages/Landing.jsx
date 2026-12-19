import { useEffect, useState } from "react";
import { getLevelProgress } from "../utils/gamification";

const OUTPUT_TABS = [
  {
    id: "pipeline",
    label: "Application Card",
    widthClass: "w-[560px]",
    render: () => (
      <div data-ui="true" className="bg-white text-slate-900 rounded-xl border border-slate-200 p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xl font-extrabold tracking-tight text-slate-900">CloudScale AI</div>
            <div className="text-base text-slate-600">Automation and AI Engineer</div>
          </div>
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-50 text-amber-800 border border-amber-200">
            Interview
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-3 text-sm">
          <div>
            <div className="text-slate-500">Compensation</div>
            <div className="font-medium text-slate-900 tabular-nums">$95,000 – $120,000</div>
          </div>
          <div>
            <div className="text-slate-500">Calendar Sync</div>
            <div className="font-medium text-blue-700 tabular-nums">Dec 22 • 14:00</div>
          </div>
          <div>
            <div className="text-slate-500">Stage XP Earned</div>
            <div className="font-medium text-blue-700 tabular-nums">+150 XP</div>
          </div>
          <div>
            <div className="text-slate-500">Location</div>
            <div className="font-medium text-slate-900">Remote</div>
          </div>
        </div>
        <div className="p-3.5 rounded-lg bg-slate-50 text-sm text-slate-600">
          Technical interview with Engineering Lead. Prepare n8n and Apps Script walkthrough.
        </div>
      </div>
    ),
  },
  {
    id: "quests",
    label: "Daily Quest Sheet",
    widthClass: "w-[500px]",
    render: () => (
      <div data-ui="true" className="bg-white text-slate-900 rounded-xl border border-slate-200 p-7 space-y-4">
        <div className="flex items-center justify-between pb-2">
          <div className="text-lg font-extrabold text-slate-900">Today&apos;s Quest Log</div>
          <span className="text-sm font-medium text-blue-700 tabular-nums">4d Streak • 1.25x</span>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
            <span className="font-medium text-slate-900">Apply to two remote engineering roles</span>
            <span className="font-bold text-blue-700 tabular-nums">+25 XP</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="line-through text-slate-400">Follow up with BlueWave recruiter</span>
            <span className="font-medium text-emerald-700 tabular-nums">Cleared</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-200">
            <span className="font-medium text-slate-900">Weekly Boss: Ten tailored applications</span>
            <span className="font-bold text-amber-800 tabular-nums">+200 XP</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "calendar",
    label: "Calendar Invite",
    widthClass: "w-[440px]",
    render: () => (
      <div data-ui="true" className="bg-white text-slate-900 rounded-xl border border-slate-200 p-7 space-y-4">
        <div className="text-sm font-medium text-blue-700">Google Calendar Event</div>
        <div className="text-xl font-extrabold text-slate-900">
          Interview: Automation Engineer at CloudScale AI
        </div>
        <div className="text-sm text-slate-600 tabular-nums">
          Tuesday, December 22 • 14:00 – 15:00 (Asia/Manila)
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700">
          Created automatically by Apps Script when status moved to Interview.
        </div>
      </div>
    ),
  },
  {
    id: "webhook",
    label: "n8n Payload",
    widthClass: "w-[440px]",
    render: () => (
      <div data-ui="true" className="bg-slate-900 text-white rounded-xl border border-slate-700 p-7 space-y-3">
        <div className="text-sm font-medium text-sky-300">Outgoing n8n Webhook</div>
        <pre className="text-xs leading-relaxed text-blue-100 overflow-x-auto">
{`{
  "event": "job_updated",
  "company": "CloudScale AI",
  "status": "Interview",
  "xpGained": 150,
  "level": 3
}`}
        </pre>
      </div>
    ),
  },
];

const FOUR_STAGES = [
  {
    bg: "bg-white text-slate-900",
    clause: "First it lands Saved.",
    status: "Saved",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    xp: "+10 XP",
    note: "Captured from n8n job feed",
  },
  {
    bg: "bg-blue-50 text-slate-900",
    clause: "Then you apply for XP.",
    status: "Applied",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
    xp: "+50 XP",
    note: "Streak combo multiplier active",
  },
  {
    bg: "bg-blue-100 text-slate-900",
    clause: "Next an interview books.",
    status: "Interview",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    xp: "+150 XP",
    note: "Synced to Google Calendar",
  },
  {
    bg: "bg-blue-900 text-white",
    clause: "Finally you reach Offer.",
    status: "Offer",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    xp: "+500 XP",
    note: "Golden Ticket badge earned",
  },
];

export default function Landing({ onEnterDemo, onOpenPinModal }) {
  const [activeOutput, setActiveOutput] = useState(0);
  const [outputVisible, setOutputVisible] = useState(true);

  // Interactive "One live thing" state
  const [simName, setSimName] = useState("Marc Kim");
  const [simStreak, setSimStreak] = useState(7);
  const [simXp, setSimXp] = useState(485);

  // Closing CTA dialog state
  const [ctaName, setCtaName] = useState("Marc Kim");
  const [ctaMode, setCtaMode] = useState("demo");

  const [manilaTime, setManilaTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date());
        setManilaTime(formatted);
      } catch {
        setManilaTime("12:00 PM");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal-up");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSelectOutput = (idx) => {
    if (idx === activeOutput) return;
    setOutputVisible(false);
    setTimeout(() => {
      setActiveOutput(idx);
      setOutputVisible(true);
    }, 180);
  };

  const simCombo = simStreak >= 14 ? 2.0 : simStreak >= 7 ? 1.5 : simStreak >= 3 ? 1.25 : 1.0;
  const simProgress = getLevelProgress(simXp);

  const handleCtaSubmit = (e) => {
    e.preventDefault();
    if (ctaMode === "live") {
      onOpenPinModal();
    } else {
      onEnterDemo(ctaName.trim() || "Marc Kim");
    }
  };

  return (
    <div className="landing-root bg-white text-slate-900 overflow-x-clip">
      {/* HERO — Tabbed folder stack */}
      <section className="relative bg-blue-950 text-white min-h-[100svh] flex flex-col justify-between pt-6 overflow-hidden">
        <img
          src="https://picsum.photos/id/869/1600/1000"
          alt="Deep blue night sky above a mountain ridge"
          width={1600}
          height={1000}
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none drift-slow"
        />

        {/* Top bar */}
        <header className="relative z-10 max-w-7xl w-full mx-auto px-6 flex items-center justify-between h-10">
          <div className="w-24 hidden sm:block" />
          <a href="#top" className="text-[15px] font-extrabold tracking-tight text-white">
            JobQuest
          </a>
          <button
            onClick={onOpenPinModal}
            className="text-[15px] font-medium text-blue-100 hover:text-white transition-colors cursor-pointer"
          >
            Open Live
          </button>
        </header>

        {/* Centered Headline + Supporting Sentence */}
        <div className="relative z-10 px-6 pt-12 pb-10 text-center max-w-5xl mx-auto">
          <h1
            className="landing-display text-white mx-auto reveal-up is-visible"
            style={{ fontSize: "clamp(54px, 10vw, 148px)" }}
          >
            JobQuest
          </h1>
          <p
            className="mt-5 text-blue-100 mx-auto max-w-[44ch] reveal-up is-visible"
            style={{ fontSize: "clamp(17px, 1.4vw, 20px)", lineHeight: 1.5, transitionDelay: "70ms" }}
          >
            Turn every job application into XP, streaks, and synced interviews on your own Google Sheet.
          </p>
        </div>

        {/* Five Stacked File Folders */}
        <div className="relative z-10 w-[92%] md:w-[86%] mx-auto pt-4">
          <a
            href="#showcase"
            className="block bg-blue-100 text-slate-900 h-16 relative transition-transform duration-200 hover:-translate-y-1.5"
          >
            <span className="folder-tab absolute -top-9 left-[8%] bg-blue-100 text-slate-900 px-6 h-9 flex items-center text-[15px] md:text-[17px] font-bold">
              Showcase
            </span>
          </a>

          <a
            href="#how-it-works"
            className="block bg-blue-200 text-slate-900 h-16 relative -mt-2 transition-transform duration-200 hover:-translate-y-1.5"
          >
            <span className="folder-tab absolute -top-9 left-[26%] bg-blue-200 text-slate-900 px-6 h-9 flex items-center text-[15px] md:text-[17px] font-bold">
              Pipeline
            </span>
          </a>

          <a
            href="#features"
            className="block bg-blue-600 text-white h-16 relative -mt-2 transition-transform duration-200 hover:-translate-y-1.5"
          >
            <span className="folder-tab absolute -top-9 left-[48%] bg-blue-600 text-white px-6 h-9 flex items-center text-[15px] md:text-[17px] font-bold">
              XP Engine
            </span>
          </a>

          <a
            href="#start"
            className="block bg-blue-900 text-white h-16 relative -mt-2 transition-transform duration-200 hover:-translate-y-1.5"
          >
            <span className="folder-tab absolute -top-9 left-[68%] bg-blue-900 text-white px-6 h-9 flex items-center text-[15px] md:text-[17px] font-bold">
              Privacy
            </span>
          </a>

          {/* Front Open Folder */}
          <div className="bg-white text-slate-900 p-8 md:p-10 relative -mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <span className="folder-tab absolute -top-9 left-[4%] bg-white text-slate-900 px-6 h-9 flex items-center text-[15px] md:text-[17px] font-bold">
              Demo Mode
            </span>
            <div>
              <p className="text-lg md:text-xl font-bold text-slate-900">
                Try the full tracker right now with sample quests and jobs.
              </p>
              <p className="text-base text-slate-600 mt-1">
                Zero Google banners. Zero leaked script URLs. Hosted free on Cloudflare Pages.
              </p>
            </div>
            <button
              onClick={() => onEnterDemo()}
              className="px-7 py-4 bg-blue-600 text-white font-bold text-base hover:bg-blue-700 transition-colors shrink-0 cursor-pointer"
            >
              Launch Demo Mode
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 1: SHOWCASE — Output index, live sheet */}
      <section id="showcase" className="bg-white text-slate-900 min-h-[90svh] py-16 md:py-0 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-3 reveal-up">
            {OUTPUT_TABS.map((tab, idx) => {
              const active = idx === activeOutput;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSelectOutput(idx)}
                  className={`block text-left landing-display transition-colors duration-200 cursor-pointer ${
                    active ? "text-slate-900" : "text-slate-500 hover:text-slate-700"
                  }`}
                  style={{ fontSize: "clamp(32px, 3.8vw, 56px)" }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-blue-50 min-h-[68svh] lg:h-[82svh] p-6 md:p-14 flex items-start overflow-hidden reveal-up" style={{ transitionDelay: "80ms" }}>
            <div
              className={`${OUTPUT_TABS[activeOutput].widthClass} max-w-full transition-opacity duration-200 ${
                outputVisible ? "opacity-100" : "opacity-0"
              }`}
            >
              {OUTPUT_TABS[activeOutput].render()}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW IT WORKS — One card, four fields */}
      <section id="how-it-works" className="grid grid-cols-1 md:grid-cols-4">
        {FOUR_STAGES.map((stage, idx) => (
          <div
            key={stage.status}
            className={`${stage.bg} min-h-[60svh] md:h-[84svh] p-7 flex flex-col justify-between relative group`}
          >
            <div className="min-h-[32px]">
              {idx === 0 && (
                <h2 className="landing-display text-slate-900 reveal-up" style={{ fontSize: "clamp(24px, 2vw, 32px)" }}>
                  How applications level up
                </h2>
              )}
            </div>

            {/* Same card progressing across the 4 fields */}
            <div
              data-ui="true"
              className="bg-white text-slate-900 rounded-xl border border-slate-200 p-5 w-full max-w-[260px] mx-auto transition-transform duration-150 group-hover:-translate-y-1.5 reveal-up"
              style={{ transitionDelay: `${idx * 65}ms` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-slate-900">CloudScale AI</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${stage.badge}`}>
                  {stage.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Automation Engineer</div>
              <div className="mt-4 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-600">{stage.note}</span>
                <span className="font-bold text-blue-700 tabular-nums">{stage.xp}</span>
              </div>
            </div>

            <p className="font-bold leading-tight reveal-up" style={{ fontSize: "clamp(22px, 1.9vw, 30px)" }}>
              {stage.clause}
            </p>
          </div>
        ))}
      </section>

      {/* SECTION 3: FEATURES — Fixed output, live controls (One Live Thing) */}
      <section id="features" className="grid grid-cols-1 lg:grid-cols-12 bg-white text-slate-900">
        {/* Left Sticky Field */}
        <div className="lg:col-span-6 bg-blue-50 lg:sticky lg:top-0 lg:h-[100svh] p-8 md:p-14 flex items-center justify-center">
          <div data-ui="true" className="bg-white text-slate-900 rounded-xl border border-slate-200 p-7 w-full max-w-[420px] space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-extrabold text-slate-900">{simName || "Player One"}</div>
                <div className="text-sm font-medium text-blue-700">
                  Level {simProgress.level} • {simProgress.title}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-sm font-bold tabular-nums">
                {simCombo}x
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Experience</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {simXp} / {simProgress.nextLevelMinXp} XP
                </span>
              </div>
              <div className="h-3 bg-blue-50 rounded-full overflow-hidden border border-blue-100">
                <div
                  className="h-full bg-blue-600 transition-[width] duration-300"
                  style={{ width: `${simProgress.progressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-sm">
              <div>
                <div className="text-slate-500">Active Streak</div>
                <div className="font-bold text-slate-900 tabular-nums">{simStreak} days</div>
              </div>
              <div>
                <div className="text-slate-500">Backend</div>
                <div className="font-bold text-slate-900">Google Sheets</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Scrolling Controls */}
        <div className="lg:col-span-6 px-6 md:px-14 py-16 lg:py-24 max-w-[46ch] space-y-24">
          <div className="space-y-4 reveal-up">
            <h2 className="landing-display text-slate-900" style={{ fontSize: "clamp(32px, 3vw, 48px)" }}>
              Test the XP engine live
            </h2>
            <p className="text-slate-600 text-[17px] leading-relaxed">
              Every control below updates your Hunter Card on the left in real time—the exact same math running inside Google Apps Script.
            </p>
          </div>

          <div className="space-y-4 reveal-up">
            <h3 className="text-[26px] font-bold leading-tight text-slate-900">
              Rename your hunter profile.
            </h3>
            <p className="text-slate-600 text-[17px] leading-relaxed">
              Your name, target roles, resume link, and unlocked badges live in the Profile tab of your Google Sheet.
            </p>
            <input
              type="text"
              value={simName}
              onChange={(e) => setSimName(e.target.value)}
              placeholder="Enter hunter name"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="space-y-4 reveal-up">
            <h3 className="text-[26px] font-bold leading-tight text-slate-900">
              Build a daily streak multiplier.
            </h3>
            <p className="text-slate-600 text-[17px] leading-relaxed">
              Logging one application or quest per day grows your combo from 1.0x up to 2.0x XP.
            </p>
            <div className="flex flex-wrap gap-2">
              {[1, 3, 7, 14].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setSimStreak(days)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                    simStreak === days
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {days}d Streak
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 reveal-up">
            <h3 className="text-[26px] font-bold leading-tight text-slate-900">
              Log an application and level up.
            </h3>
            <p className="text-slate-600 text-[17px] leading-relaxed">
              Moving a role to Applied, Interview, or Offer awards milestone XP without ever allowing double-counting.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSimXp((x) => x + Math.round(50 * simCombo))}
                className="px-5 py-3 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                + Applied ({Math.round(50 * simCombo)} XP)
              </button>
              <button
                type="button"
                onClick={() => setSimXp((x) => x + Math.round(150 * simCombo))}
                className="px-5 py-3 rounded-lg text-sm font-bold bg-blue-50 text-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
              >
                + Interview ({Math.round(150 * simCombo)} XP)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CTA — First step, already open */}
      <section id="start" className="relative bg-blue-600 text-white min-h-[90svh] py-16 flex items-center overflow-hidden">
        <img
          src="https://picsum.photos/id/505/1600/1000"
          alt="Blue twilight horizon ridge"
          width={1600}
          height={1000}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-6 space-y-5 reveal-up">
            <h2
              className="landing-display text-white"
              style={{ fontSize: "clamp(48px, 6.8vw, 104px)" }}
            >
              Start your quest.
            </h2>
            <p className="text-blue-100 text-[17px] max-w-[40ch] leading-relaxed">
              Open Demo Mode with pre-loaded jobs and quests, or connect your private Google Sheet with your PIN.
            </p>
          </div>

          <div className="lg:col-span-6 flex lg:justify-end reveal-up" style={{ transitionDelay: "80ms" }}>
            <form
              data-ui="true"
              onSubmit={handleCtaSubmit}
              className="bg-white text-slate-900 rounded-xl p-7 w-full max-w-[440px] shadow-2xl space-y-5"
            >
              <div className="text-xl font-extrabold text-slate-900">Enter JobQuest</div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Hunter Display Name
                </label>
                <input
                  type="text"
                  value={ctaName}
                  onChange={(e) => setCtaName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCtaMode("demo")}
                  className={`py-2 rounded-md text-sm font-bold transition-colors cursor-pointer ${
                    ctaMode === "demo" ? "bg-white text-blue-700" : "text-slate-600"
                  }`}
                >
                  Demo Mode
                </button>
                <button
                  type="button"
                  onClick={() => setCtaMode("live")}
                  className={`py-2 rounded-md text-sm font-bold transition-colors cursor-pointer ${
                    ctaMode === "live" ? "bg-white text-blue-700" : "text-slate-600"
                  }`}
                >
                  Live PIN
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-lg bg-blue-600 text-white font-bold text-base hover:bg-blue-700 transition-colors cursor-pointer"
              >
                {ctaMode === "live" ? "Open Live Mode" : "Launch Demo Mode"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* SECTION 5: FOOTER — A footer of tiles */}
      <footer className="bg-white p-2.5 space-y-2">
        {/* Upper row */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2">
          <div className="col-span-2 lg:col-span-4 bg-blue-50 text-slate-900 p-6 min-h-[200px] flex flex-col justify-between">
            <p className="text-xl font-bold leading-snug text-slate-900">
              Built with Google Apps Script, Cloudflare Pages, and n8n.
            </p>
            <p className="text-[13px] text-slate-600">
              Atmosphere photos by Caleb Ralston and Lee Scott via Unsplash.
            </p>
          </div>

          <div className="col-span-1 lg:col-span-3 bg-slate-100 text-slate-900 p-6 min-h-[200px]">
            <ul className="space-y-2 text-base font-medium">
              <li><a href="#showcase" className="hover:text-blue-600">Showcase</a></li>
              <li><a href="#how-it-works" className="hover:text-blue-600">Pipeline</a></li>
              <li><a href="#features" className="hover:text-blue-600">XP Engine</a></li>
              <li><a href="#start" className="hover:text-blue-600">Launch</a></li>
            </ul>
          </div>

          <div className="col-span-1 lg:col-span-2 bg-blue-100 text-slate-900 p-6 min-h-[200px] flex flex-col justify-between">
            <div className="text-base font-bold">Manila</div>
            <div className="text-xl font-extrabold tabular-nums">{manilaTime || "12:00 PM"}</div>
          </div>

          <div className="col-span-2 lg:col-span-3 bg-slate-100 text-slate-900 p-6 min-h-[200px] flex flex-col justify-end">
            <a
              href="https://github.com/mkmacasaet/JobQuest"
              target="_blank"
              rel="noreferrer"
              className="text-lg font-bold text-blue-700 hover:underline break-all"
            >
              github.com/mkmacasaet/JobQuest
            </a>
          </div>
        </div>

        {/* Lower row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
          <div className="lg:col-span-8 bg-slate-900 text-white p-8 min-h-[200px] lg:h-[280px] flex items-center justify-center">
            <span className="landing-display text-white" style={{ fontSize: "clamp(48px, 8.5vw, 128px)" }}>
              JobQuest
            </span>
          </div>

          <button
            onClick={() => onEnterDemo()}
            className="lg:col-span-4 bg-blue-600 text-white p-7 min-h-[200px] lg:h-[280px] flex flex-col justify-between text-left hover:bg-blue-700 transition-colors cursor-pointer group"
          >
            <span className="text-2xl font-extrabold leading-tight">Open Demo Mode</span>
            <span className="self-end transition-transform duration-200 group-hover:translate-x-1.5">
              <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                <path
                  d="M8 22H36M36 22L24 10M36 22L24 34"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="square"
                />
              </svg>
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
