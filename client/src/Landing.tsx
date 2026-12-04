import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock3,
  Download,
  FileText,
  FlaskConical,
  FolderKanban,
  HardDrive,
  NotebookPen,
  ShieldCheck,
} from "lucide-react";
import WorkspacePreview from "./landing/WorkspacePreview";

const KnowledgeLatticeScene = lazy(() =>
  import("./landing/CadScenes").then((module) => ({ default: module.KnowledgeLatticeScene })),
);
const PillarIcon3D = lazy(() =>
  import("./landing/CadScenes").then((module) => ({ default: module.PillarIcon3D })),
);
const ResearchStackScene = lazy(() =>
  import("./landing/CadScenes").then((module) => ({ default: module.ResearchStackScene })),
);

type LandingProps = { onEnter: () => void };

const navLinks = [
  { label: "Philosophy", href: "#pillars" },
  { label: "Workspace", href: "#workspace" },
  { label: "Methodology", href: "#methodology" },
  { label: "Pricing", href: "#pricing" },
];

const rulerSections = [
  { id: "top", number: "01", label: "Overview" },
  { id: "workspace", number: "02", label: "Workspace" },
  { id: "pillars", number: "03", label: "Philosophy" },
  { id: "methodology", number: "04", label: "Methodology" },
  { id: "pricing", number: "05", label: "Access" },
];

const rulerIds = rulerSections.map((section) => section.id);

const pillars = [
  {
    number: "01",
    title: "Curated Library",
    copy: "Clean bibliographic indexing with discipline tags, authors, and instant cross-referencing.",
    detail: "BIBLIOGRAPHY · DOI · DISCIPLINE",
    icon: BookOpen,
  },
  {
    number: "02",
    title: "Working Notes",
    copy: "Long-form markdown synthesis linked directly to source papers and marginalia questions.",
    detail: "MARKDOWN · BACKLINKS · MARGINALIA",
    icon: NotebookPen,
  },
  {
    number: "03",
    title: "Active Projects",
    copy: "Scoped thesis and paper milestones without bloated Kanban noise.",
    detail: "SCOPE · MILESTONES · STATUS",
    icon: FolderKanban,
  },
  {
    number: "04",
    title: "Experiment Logs",
    copy: "Reproducible baseline tracking, model notes, and chronological activity feeds.",
    detail: "METHOD · OBSERVATION · RESULT",
    icon: FlaskConical,
  },
];

const workflowSteps = [
  {
    number: "01",
    label: "Read",
    title: "Highlight the claim",
    copy: "Mark the sentence that matters. The source, page, and context stay attached to the thought.",
  },
  {
    number: "02",
    label: "Synthesize",
    title: "Write the note",
    copy: "Turn the highlight into a working note. MARGIN keeps the citation and your interpretation together.",
  },
  {
    number: "03",
    label: "Trace",
    title: "Follow the thread",
    copy: "Every link updates the activity ledger, so the path from reading to synthesis remains visible.",
  },
];

const privacyPoints = [
  {
    title: "Local-first speed",
    copy: "Your workspace opens instantly and keeps working when the network is quiet.",
    icon: HardDrive,
  },
  {
    title: "No ad tracking",
    copy: "No behavioral profiles, no advertising pixels, no research used to train a feed.",
    icon: ShieldCheck,
  },
  {
    title: "BibTeX & Markdown",
    copy: "Take your citations and notes with you in formats that outlive any single tool.",
    icon: Download,
  },
  {
    title: "Archival durability",
    copy: "Plain, portable records designed to remain readable for the long life of a thesis.",
    icon: FileText,
  },
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`landing-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function DraftingFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSettled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -80px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`drafting-frame ${settled ? "is-settled" : ""}`}>
      <div className="drafting-frame-inner">{children}</div>
    </div>
  );
}

function SectionEyebrow({
  number,
  children,
  centered = false,
}: {
  number: string;
  children: ReactNode;
  centered?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
      <span className="meta-label text-[9px] text-[#0A0A0A]">
        {number === "—" ? "§" : `§ ${number}`}
      </span>
      <span className="h-px w-7 bg-[#A8A79E]" />
      <span className="meta-label text-[9px] text-[#5F655F]">{children}</span>
    </div>
  );
}

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-32% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return progress;
}

function useWorkflowStep(ref: RefObject<HTMLDivElement | null>) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      const rect = element.getBoundingClientRect();
      const scrollable = Math.max(1, element.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      setStep(progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);

  return step;
}

function MarginRuler() {
  const active = useScrollSpy(rulerIds);
  const progress = useScrollProgress();

  return (
    <aside
      className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      aria-label="Reading progress"
    >
      <div className="relative flex flex-col gap-7">
        <span className="absolute bottom-1 left-[3px] top-1 w-px bg-[#E0DDD3]" />
        <span
          className="absolute left-[3px] top-1 w-px bg-[#0A0A0A] transition-[height] duration-150"
          style={{ height: `calc(${progress * 100}% - 4px)` }}
        />
        {rulerSections.map((section) => {
          const isActive = active === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={isActive ? "true" : undefined}
              aria-label={`${section.number} ${section.label}`}
              className="group flex items-center gap-3"
            >
              <span
                className={`relative z-10 h-[7px] w-[7px] rounded-full border transition ${
                  isActive
                    ? "border-[#0A0A0A] bg-[#0A0A0A]"
                    : "border-[#A8A79E] bg-[#FAF9F5] group-hover:border-[#0A0A0A]"
                }`}
              />
              <span
                className={`meta-label text-[8px] transition ${
                  isActive ? "text-[#0A0A0A]" : "text-[#5F655F] group-hover:text-[#0A0A0A]"
                }`}
              >
                {section.number}
              </span>
            </a>
          );
        })}
      </div>
    </aside>
  );
}

function TopNav({ onEnter }: LandingProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#E0DDD3] bg-[#FAF9F5]/95">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" aria-label="MARGIN home">
          <img
            src="/favicon.png"
            alt=""
            className="h-8 w-8 rounded-[2px] object-cover"
            draggable={false}
          />
          <span className="meta-label text-[11px] tracking-[0.22em] text-[#0A0A0A]">MARGIN</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[12px] font-medium text-[#0A0A0A] transition hover:text-[#0A0A0A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={onEnter}
            className="hidden text-[12px] font-medium text-[#0A0A0A] transition hover:text-[#0A0A0A] sm:block"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={onEnter}
            className="group stamp-button px-3.5 py-2.5"
          >
            Open Workspace
            <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ onEnter }: LandingProps) {
  return (
    <section id="top" className="relative overflow-hidden">
      <Suspense fallback={null}>
        <KnowledgeLatticeScene className="pointer-events-none absolute -right-24 -top-28 hidden h-[34rem] w-[34rem] opacity-90 md:block lg:-right-10 lg:-top-24" />
      </Suspense>
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 pb-4 pt-16 sm:px-8 sm:pt-24">
        <div className="max-w-4xl">
          <Reveal>
            <p className="meta-label inline-flex items-center gap-2.5 text-[9px] text-[#5F655F]">
              <span className="h-px w-6 bg-[#0A0A0A]" />
              RESEARCH & THESIS WORKSPACE
            </p>
          </Reveal>

          <h1 className="mt-6 font-editorial text-[clamp(2.65rem,7.2vw,5.6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] text-[#0A0A0A]">
            <span className="block overflow-hidden pb-1">
              <span className="hero-mask block" style={{ animationDelay: "80ms" }}>
                A quiet place for
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-mask block" style={{ animationDelay: "140ms" }}>
                serious research
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-mask block" style={{ animationDelay: "200ms" }}>
                to take shape.
              </span>
            </span>
          </h1>

          <Reveal delay={260}>
            <p className="mt-7 max-w-2xl text-[15px] leading-7 text-[#5F655F] sm:text-[16px]">
              MARGIN unifies your literature library, working notes, active projects, and experiment
              logs in one calm, considered place — without algorithmic clutter or noisy dashboards.
            </p>
          </Reveal>

          <Reveal delay={340}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onEnter}
                className="group stamp-button px-5 py-3 text-[12px]"
              >
                Start your workspace
                <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
              </button>
              <a
                href="#workspace"
                className="group inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#E0DDD3] bg-transparent px-5 py-3 text-[12px] font-semibold text-[#0A0A0A] transition hover:border-[#0A0A0A] hover:bg-[#EFECE4] hover:text-[#0A0A0A]"
              >
                Explore live demo
                <ArrowUpRight size={14} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>
        </div>

        <div id="workspace" className="mt-14 scroll-mt-24 sm:mt-20">
          <Reveal delay={120}>
            <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <span className="inline-flex items-center gap-2.5">
                <span className="meta-label text-[8px] text-[#0A0A0A]">FIG. 1</span>
                <span className="h-px w-7 bg-[#0A0A0A]/50" />
                <span className="meta-label text-[8px] text-[#5F655F]">
                  LIVE WORKSPACE — INTERACTIVE PREVIEW
                </span>
              </span>
              <span className="meta-label text-[7px] text-[#5F655F]">
                CAT. M-001 · CLICK THE RAIL OR HOVER A RECORD
              </span>
            </div>
            <DraftingFrame>
              <WorkspacePreview />
            </DraftingFrame>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function PillarCard({
  pillar,
}: {
  pillar: { number: string; title: string; copy: string; detail: string };
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="pillar-card group relative flex min-h-[250px] flex-col bg-[#FAF9F5] p-7 sm:min-h-[290px] sm:p-9"
    >
      <div className="flex items-start justify-between">
        <span className="meta-label text-[9px] text-[#0A0A0A]">{pillar.number}</span>
        <Suspense fallback={<div className="h-16 w-16 shrink-0" />}>
          <PillarIcon3D variant={pillar.number} active={hovered} />
        </Suspense>
      </div>
      <div className="mt-auto pt-14">
        <h3 className="font-editorial text-[26px] leading-none tracking-[-0.02em] text-[#0A0A0A]">
          {pillar.title}
        </h3>
        <p className="mt-3 max-w-sm text-[13px] leading-6 text-[#5F655F]">{pillar.copy}</p>
        <div className="mt-6 flex items-center gap-3 border-t border-[#E0DDD3] pt-4">
          <span className="meta-label text-[8px] text-[#5F655F]">{pillar.detail}</span>
          <span className="dotted-leader" />
          <ArrowRight
            size={15}
            className="landing-arrow text-[#0A0A0A] transition group-hover:text-[#0A0A0A]"
          />
        </div>
      </div>
    </article>
  );
}

function Pillars() {
  return (
    <section id="pillars" className="scroll-mt-20 border-t border-[#E0DDD3]">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <SectionEyebrow number="03">Core pillars</SectionEyebrow>
            <h2 className="mt-5 max-w-md font-editorial text-[clamp(2rem,4vw,3.4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.04em] text-[#0A0A0A]">
              Four quiet instruments for serious work.
            </h2>
          </div>
          <p className="max-w-xl text-[14px] leading-7 text-[#5F655F] lg:justify-self-end">
            Each part of MARGIN is shaped around a single research act — collecting, interpreting,
            scoping, or testing. No feature is added simply because a dashboard has room for it.
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[4px] border border-[#E0DDD3] bg-[#E0DDD3] md:grid-cols-[1.15fr_.85fr]">
          {pillars.map(({ number, title, copy, detail }) => (
            <PillarCard key={number} pillar={{ number, title, copy, detail }} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ClaimCard() {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="meta-label rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-2 py-1 text-[7px] text-[#5F655F]">
            MACHINE LEARNING · 2017
          </span>
          <h3 className="mt-3 font-editorial text-[23px] leading-tight text-[#0A0A0A]">
            Attention Is All You Need
          </h3>
          <p className="mt-1 text-[11px] text-[#5F655F]">Vaswani, Shazeer, Parmar et al. · NeurIPS</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] text-[#0A0A0A]">
          <BookOpen size={16} />
        </span>
      </div>
      <div className="rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] p-4 text-[12px] leading-6 text-[#0A0A0A]">
        The dominant sequence transduction models are based on complex recurrent or convolutional
        neural networks.{" "}
        <mark className="rounded-sm border-b border-[#0A0A0A]/30 bg-[#E0DDD3] px-0.5 text-[#0A0A0A]">
          This work proposes a new simple network architecture based solely on attention mechanisms.
        </mark>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0DDD3] pt-4">
        <span className="flex items-center gap-2 text-[10px] text-[#0A0A0A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0A0A0A]" />
          Claim highlighted · 1 of 3
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[10px] font-semibold text-[#FAF9F5]">
          Capture as note <ArrowRight size={11} />
        </span>
      </div>
    </div>
  );
}

function NoteCard() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E0DDD3] pb-3">
        <span className="meta-label flex items-center gap-2 text-[8px] text-[#5F655F]">
          <NotebookPen size={12} /> WORKING NOTE
        </span>
        <span className="meta-label text-[8px] text-[#5F655F]">JUST NOW</span>
      </div>
      <div>
        <h3 className="font-editorial text-[22px] leading-tight text-[#0A0A0A]">
          Attention without recurrence
        </h3>
        <div className="mt-3 space-y-3 text-[12px] leading-6 text-[#0A0A0A]">
          <p>
            Self-attention removes recurrence and makes the model significantly more parallelizable.
            The useful question is not whether attention replaces recurrence, but which inductive
            biases are traded away.
          </p>
          <blockquote className="border-l-2 border-[#0A0A0A] pl-3 text-[11px] leading-5 text-[#5F655F]">
            “Revisit the positional encoding ablation before the literature review.”
          </blockquote>
        </div>
      </div>
      <div className="rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-3 py-2.5">
        <p className="meta-label text-[7px] text-[#5F655F]">LINKED SOURCE</p>
        <p className="mt-1 text-[11px] font-medium text-[#0A0A0A]">Attention Is All You Need</p>
      </div>
      <div className="flex items-center justify-between border-t border-[#E0DDD3] pt-3">
        <span className="flex items-center gap-2 text-[10px] text-[#0A0A0A]">
          <Check size={12} /> Note linked to paper
        </span>
        <span className="meta-label text-[8px] text-[#5F655F]">MARKDOWN · AUTO-SAVED</span>
      </div>
    </div>
  );
}

function ActivityCard() {
  const entries = [
    { type: "Note linked to paper", title: "Attention without recurrence", time: "Just now", active: true },
    { type: "Claim highlighted", title: "Attention Is All You Need", time: "2 min ago", active: false },
    { type: "Paper opened", title: "Attention Is All You Need", time: "5 min ago", active: false },
    { type: "Project updated", title: "Thesis literature synthesis", time: "Earlier", active: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E0DDD3] pb-3">
        <span className="meta-label flex items-center gap-2 text-[8px] text-[#5F655F]">
          <Activity size={12} /> RECENT ACTIVITY
        </span>
        <span className="meta-label text-[8px] text-[#5F655F]">THESIS LITERATURE SYNTHESIS</span>
      </div>
      <div className="space-y-0">
        {entries.map((entry, index) => (
          <div key={entry.title} className="relative flex gap-3 py-3">
            {index < entries.length - 1 && (
              <span className="absolute left-[13px] top-10 h-[calc(100%-24px)] w-px bg-[#E0DDD3]" />
            )}
            <span
              className={`z-[1] flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                entry.active
                  ? "border-[#0A0A0A] bg-[#EFECE4] text-[#0A0A0A]"
                  : "border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F]"
              }`}
            >
              {entry.active ? <Check size={12} /> : <Clock3 size={11} />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-start justify-between gap-3">
                <p className={`text-[10px] font-semibold ${entry.active ? "text-[#0A0A0A]" : "text-[#5F655F]"}`}>
                  {entry.type}
                </p>
                <span className="meta-label shrink-0 text-[7px] text-[#5F655F]">{entry.time}</span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#0A0A0A]">{entry.title}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-3 py-2.5 text-[10px] leading-5 text-[#5F655F]">
        The thread stays visible: source, interpretation, and workspace history remain linked.
      </div>
    </div>
  );
}

function WorkflowVisual({ step }: { step: number }) {
  const panels = [<ClaimCard key="claim" />, <NoteCard key="note" />, <ActivityCard key="activity" />];
  const labels = ["CLAIM", "NOTE", "TRACE"];

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#E0DDD3] bg-[#FAF9F5]">
      <div className="flex items-center justify-between border-b border-[#E0DDD3] bg-[#EFECE4] px-4 py-3">
        <div className="flex items-center gap-2">
          <img
            src="/favicon.png"
            alt=""
            className="h-5 w-5 rounded-[2px] object-cover"
            draggable={false}
          />
          <span className="meta-label text-[8px] text-[#0A0A0A]">FIG. 2 — READING THREAD</span>
        </div>
        <div className="flex items-center gap-1.5">
          {labels.map((label, index) => (
            <span
              key={label}
              className={`meta-label rounded-[2px] px-2 py-1 text-[7px] transition ${
                index === step
                  ? "bg-[#0A0A0A] text-[#FAF9F5]"
                  : "border border-[#E0DDD3] bg-[#FAF9F5] text-[#5F655F]"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
      <div key={step} className="workflow-panel p-5 sm:p-7">
        {panels[step]}
      </div>
      <div className="flex items-center justify-between border-t border-[#E0DDD3] bg-[#EFECE4] px-4 py-3">
        <span className="meta-label text-[8px] text-[#5F655F]">
          STEP 0{step + 1} / 03 · {workflowSteps[step].title.toUpperCase()}
        </span>
        <span className="flex items-center gap-1.5 text-[9px] font-medium text-[#0A0A0A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0A0A0A]" />
          Synced
        </span>
      </div>
    </div>
  );
}

function Workflow() {
  const ref = useRef<HTMLDivElement>(null);
  const activeStep = useWorkflowStep(ref);

  const goToStep = (index: number) => {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(0, element.offsetHeight - window.innerHeight);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: top + scrollable * (index / 2),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <section id="methodology" className="scroll-mt-20 border-t border-[#E0DDD3] bg-[#EFECE4]">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
        <div
          ref={ref}
          className="grid gap-10 lg:min-h-[185vh] lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-14"
        >
          <div className="lg:sticky lg:top-24">
            <SectionEyebrow number="04">Methodology</SectionEyebrow>
            <h2 className="mt-5 max-w-lg font-editorial text-[clamp(2rem,4vw,3.4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.04em] text-[#0A0A0A]">
              From reading to synthesis, without losing the thread.
            </h2>
            <p className="mt-5 max-w-md text-[14px] leading-7 text-[#5F655F]">
              MARGIN treats a highlight, a note, and a citation as one continuous act of thinking.
              The interface stays out of the way while the connection remains traceable.
            </p>

            <ol className="mt-10 space-y-1">
              {workflowSteps.map((item, index) => {
                const active = index === activeStep;
                return (
                  <li key={item.number}>
                    <button
                      type="button"
                      onClick={() => goToStep(index)}
                      className={`group flex w-full items-start gap-4 rounded-[3px] border px-4 py-4 text-left transition ${
                        active
                          ? "border-[#0A0A0A]/50 bg-[#FAF9F5]"
                          : "border-transparent hover:border-[#0A0A0A] hover:bg-[#FAF9F5]/60"
                      }`}
                    >
                      <span
                        className={`meta-label mt-0.5 text-[9px] ${active ? "text-[#0A0A0A]" : "text-[#5F655F]"}`}
                      >
                        {item.number}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-[12px] font-semibold ${active ? "text-[#0A0A0A]" : "text-[#0A0A0A]"}`}>
                          {item.label}
                        </span>
                        <span className="mt-1 block text-[11px] leading-5 text-[#5F655F]">{item.copy}</span>
                      </span>
                      <ArrowRight
                        size={14}
                        className={`ml-auto mt-0.5 shrink-0 transition ${
                          active ? "text-[#0A0A0A]" : "text-[#A8A79E] opacity-0 group-hover:opacity-100"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[2px] border border-[#E0DDD3] bg-[#FAF9F5]/70">
              <div className="flex items-center justify-between border-b border-[#E0DDD3] px-4 py-3">
                <span className="meta-label text-[8px] text-[#5F655F]">
                  FIG. 4 — RESEARCH STACK
                </span>
                <span className="meta-label text-[8px] text-[#5F655F]">
                  LAYER {activeStep + 1} / 3
                </span>
              </div>
              <Suspense fallback={<div className="h-[280px] w-full" />}>
                <ResearchStackScene activeStep={activeStep} className="h-[280px] w-full" />
              </Suspense>
            </div>
            <WorkflowVisual step={activeStep} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section className="border-y border-[#0A0A0A] bg-[#0A0A0A] text-[#FAF9F5]">
      <div className="mx-auto max-w-[920px] px-5 py-24 text-center sm:px-8 sm:py-32">
        <div className="flex items-center justify-center gap-3">
          <span className="meta-label text-[9px] text-[#FAF9F5]/50">§</span>
          <span className="h-px w-7 bg-[#FAF9F5]/30" />
          <span className="meta-label text-[9px] text-[#FAF9F5]/50">OWNERSHIP</span>
        </div>
        <Reveal>
          <h2 className="mx-auto mt-7 max-w-4xl font-editorial text-[clamp(2.2rem,5vw,4.6rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.045em] text-[#FAF9F5]">
            Your research stays in this workspace.
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="mx-auto mt-6 max-w-2xl text-[14px] leading-7 text-[#FAF9F5]/60">
            No feed, no advertising profile, no pressure to publish before you are ready. MARGIN is
            built for the long, private work of thinking — and for records that remain yours.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-px overflow-hidden rounded-[2px] border border-[#FAF9F5]/15 bg-[#FAF9F5]/15 text-left sm:grid-cols-2 lg:grid-cols-4">
          {privacyPoints.map(({ title, copy, icon: Icon }) => (
            <div key={title} className="bg-[#0A0A0A] p-5">
              <Icon size={17} className="text-[#FAF9F5]" />
              <h3 className="mt-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#FAF9F5]">{title}</h3>
              <p className="mt-2 text-[11px] leading-5 text-[#FAF9F5]/55">{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingCard({
  cardNumber,
  eyebrow,
  name,
  price,
  cadence,
  description,
  features,
  cta,
  onEnter,
}: {
  cardNumber: string;
  eyebrow: string;
  name: string;
  price: string;
  cadence?: string;
  description: string;
  features: string[];
  cta: string;
  onEnter: () => void;
}) {
  return (
    <article className="pricing-card flex flex-col rounded-[4px] border border-[#E0DDD3] bg-[#FAF9F5] p-7 sm:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-[#E0DDD3] pb-4">
        <div>
          <p className="meta-label text-[8px] text-[#0A0A0A]">LIBRARY MEMBERSHIP</p>
          <p className="mt-1.5 meta-label text-[7px] text-[#5F655F]">{eyebrow}</p>
        </div>
        <span className="meta-label border border-[#0A0A0A]/40 px-2 py-1 text-[7px] text-[#0A0A0A]">
          CARD {cardNumber}
        </span>
      </div>
      <h3 className="mt-5 font-editorial text-[26px] leading-tight text-[#0A0A0A]">{name}</h3>
      <div className="mt-5 flex items-end gap-1.5">
        <span className="font-editorial text-[46px] leading-none tracking-[-0.03em] text-[#0A0A0A]">
          {price}
        </span>
        {cadence && <span className="pb-1 text-[11px] text-[#5F655F]">{cadence}</span>}
      </div>
      <p className="mt-3 text-[12px] leading-6 text-[#5F655F]">{description}</p>
      <ul className="mt-6 space-y-3 border-t border-[#E0DDD3] pt-6">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 border-b border-dotted border-[#E0DDD3] pb-2.5 text-[12px] leading-5 text-[#0A0A0A] last:border-b-0 last:pb-0"
          >
            <Check size={13} className="mt-0.5 shrink-0 text-[#0A0A0A]" />
            {feature}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onEnter}
        className="group mt-8 inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#0A0A0A] bg-transparent px-4 py-3 text-[11px] font-semibold text-[#0A0A0A] transition hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAF9F5]"
      >
        {cta}
        <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}

function Pricing({ onEnter }: LandingProps) {
  return (
    <section id="pricing" className="scroll-mt-20 bg-[#EFECE4]">
      <div className="mx-auto max-w-[1000px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <SectionEyebrow number="05" centered>
            Access
          </SectionEyebrow>
          <h2 className="mt-5 font-editorial text-[clamp(2rem,4vw,3.4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.04em] text-[#0A0A0A]">
            Simple access for serious study.
          </h2>
          <p className="mt-5 text-[14px] leading-7 text-[#5F655F]">
            Start free as an independent researcher. Upgrade only when your lab needs shared
            stewardship and more room to grow.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <PricingCard
            cardNumber="01"
            eyebrow="STUDENT & INDEPENDENT"
            name="Free"
            price="$0"
            description="For one researcher building a durable personal archive."
            features={[
              "Unlimited papers and working notes",
              "Projects and experiment logs",
              "BibTeX, Markdown, and JSON export",
              "Local-first workspace with cloud sync",
            ]}
            cta="Start your workspace"
            onEnter={onEnter}
          />
          <PricingCard
            cardNumber="02"
            eyebrow="ACADEMIC LAB / FELLOW"
            name="Lab"
            price="$8"
            cadence="/ month"
            description="For shared labs, supervisors, and small research groups."
            features={[
              "Everything in the Free workspace",
              "Shared lab library and reading threads",
              "Reviewer and collaborator access",
              "Long-term archival exports and audit history",
            ]}
            cta="Open Workspace"
            onEnter={onEnter}
          />
        </div>
      </div>
    </section>
  );
}

function Footer({ onEnter }: LandingProps) {
  const groups = [
    { title: "Workspace", links: ["Philosophy", "Library", "Notes", "Projects"] },
    { title: "Method", links: ["Methodology", "Experiment logs", "Exports", "Security"] },
    { title: "Access", links: ["Pricing", "Sign in", "Live demo", "Support"] },
  ];

  const linkHref = (link: string) => {
    if (link === "Philosophy") return "#pillars";
    if (link === "Methodology") return "#methodology";
    if (link === "Pricing") return "#pricing";
    if (link === "Live demo") return "#workspace";
    return "#top";
  };

  return (
    <footer className="border-t border-[#FAF9F5]/20 bg-[#0A0A0A] text-[#FAF9F5]">
      <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_.7fr_.7fr_.7fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="/favicon.png"
                alt=""
                className="h-8 w-8 rounded-[2px] object-cover"
                draggable={false}
              />
              <span className="meta-label text-[11px] tracking-[0.22em]">MARGIN</span>
            </div>
            <p className="mt-5 max-w-xs text-[12px] leading-6 text-[#FAF9F5]/60">
              A calm, editorial research workspace for literature, notes, projects, and experiments
              that need to last.
            </p>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <p className="meta-label text-[8px] text-[#FAF9F5]/45">{group.title.toUpperCase()}</p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link}>
                    {link === "Sign in" ? (
                      <button
                        type="button"
                        onClick={onEnter}
                        className="text-[12px] text-[#FAF9F5]/70 transition hover:text-[#FAF9F5]"
                      >
                        {link}
                      </button>
                    ) : (
                      <a
                        href={linkHref(link)}
                        className="text-[12px] text-[#FAF9F5]/70 transition hover:text-[#FAF9F5]"
                      >
                        {link}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[#FAF9F5]/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="meta-label text-[8px] text-[#FAF9F5]/45">
            © 2026 MARGIN RESEARCH WORKSPACE
          </p>
          <p className="text-[10px] leading-5 text-[#FAF9F5]/45">
            Set in Newsreader, Inter & JetBrains Mono. Built with care for quiet work.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Landing({ onEnter }: LandingProps) {
  useEffect(() => {
    const bodyBackground = document.body.style.backgroundColor;
    const htmlBackground = document.documentElement.style.backgroundColor;
    document.body.style.backgroundColor = "#F6F5F0";
    document.documentElement.style.backgroundColor = "#F6F5F0";
    return () => {
      document.body.style.backgroundColor = bodyBackground;
      document.documentElement.style.backgroundColor = htmlBackground;
    };
  }, []);

  return (
    <div className="landing-shell min-h-screen bg-[#F6F5F0] font-landing text-[#0A0A0A] antialiased">
      <MarginRuler />
      <TopNav onEnter={onEnter} />
      <main>
        <Hero onEnter={onEnter} />
        <Pillars />
        <Workflow />
        <Manifesto />
        <Pricing onEnter={onEnter} />
      </main>
      <Footer onEnter={onEnter} />
    </div>
  );
}
