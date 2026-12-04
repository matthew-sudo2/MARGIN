import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock3,
  FileText,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  Library,
  NotebookPen,
  Plus,
  Search,
} from "lucide-react";

type Tab = "Overview" | "Library" | "Notes" | "Projects" | "Experiments";

const navItems: { name: Tab; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Library", icon: Library },
  { name: "Notes", icon: NotebookPen },
  { name: "Projects", icon: FolderKanban },
  { name: "Experiments", icon: FlaskConical },
];

const papers = [
  {
    title: "Attention Is All You Need",
    authors: "Vaswani, Shazeer, Parmar et al.",
    year: 2017,
    domain: "Machine Learning",
    venue: "NeurIPS",
    abstract:
      "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. This work proposes a new simple network architecture based solely on attention mechanisms.",
    date: "Nov 11",
  },
  {
    title: "Global patterns of terrestrial biodiversity",
    authors: "Newbold, Hudson et al.",
    year: 2023,
    domain: "Ecology",
    venue: "Nature Ecology & Evolution",
    abstract:
      "A cross-biome synthesis of local biodiversity responses to land use and related pressures across terrestrial ecosystems.",
    date: "Nov 7",
  },
  {
    title: "The social life of urban public space",
    authors: "Patel, Clarke",
    year: 2024,
    domain: "Urban Studies",
    venue: "Journal of Urban Design",
    abstract:
      "An observational study of how design decisions influence informal interaction across shared city spaces.",
    date: "Nov 1",
  },
];

const notes = [
  {
    title: "Transformer architecture — key claims",
    content:
      "Self-attention removes recurrence and makes the model significantly more parallelizable. Revisit the positional encoding ablation before the literature review.",
    linked: "Attention Is All You Need",
    date: "Today",
  },
  {
    title: "Fieldwork sampling questions",
    content:
      "How do we distinguish temporary occupancy from sustained use? Consider three observation windows per location.",
    linked: "The social life of urban public space",
    date: "Yesterday",
  },
  {
    title: "Reading group: biodiversity measures",
    content:
      "Compare species richness against abundance-based intactness. The latter may be more responsive to land-use intensity.",
    linked: "Global patterns of terrestrial biodiversity",
    date: "Nov 9",
  },
];

const projects = [
  {
    name: "Thesis literature synthesis",
    description: "Map foundational and recent work on efficient sequence models.",
    category: "Dissertation",
    status: "In Progress" as const,
    experiments: 1,
  },
  {
    name: "Urban commons field study",
    description: "Document patterns of informal activity in three neighborhood plazas.",
    category: "Field Research",
    status: "Planning" as const,
    experiments: 1,
  },
  {
    name: "Biodiversity metric review",
    description: "Compare methods used to estimate local ecological intactness.",
    category: "Literature Review",
    status: "Completed" as const,
    experiments: 0,
  },
];

const experiments = [
  {
    title: "Baseline sequence classifier",
    description: "Establish a reproducible recurrent baseline for comparison.",
    methodology: "Train a two-layer BiLSTM across five fixed random seeds.",
    result: "Macro F1: 0.78 ± 0.02.",
    project: "Thesis literature synthesis",
    date: "Nov 10",
  },
  {
    title: "Pilot observation protocol",
    description: "Test the field observation rubric at one study site.",
    methodology: "Two researchers independently coded activity at 15-minute intervals.",
    result: "Inter-rater agreement: 82%. Rubric revision required.",
    project: "Urban commons field study",
    date: "Nov 6",
  },
];

const activity = [
  { type: "Paper added", title: "Attention Is All You Need", date: "Nov 11", icon: BookOpen },
  { type: "Note updated", title: "Transformer architecture — key claims", date: "Today", icon: FileText },
  { type: "Experiment recorded", title: "Baseline sequence classifier", date: "Nov 10", icon: FlaskConical },
  { type: "Project updated", title: "Thesis literature synthesis", date: "Nov 8", icon: FolderKanban },
];

function StatusBadge({ status }: { status: "Planning" | "In Progress" | "Completed" }) {
  const config = {
    Planning: { icon: CircleDot, className: "bg-[#ECE7D9] text-[#756A4F] border-[#DDD3B9]" },
    "In Progress": { icon: Clock3, className: "bg-[#EFECE4] text-[#506048] border-[#CCD5C4]" },
    Completed: { icon: CheckCircle2, className: "bg-[#E1E7DF] text-[#4F6252] border-[#CBD6CA]" },
  }[status];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 text-[9px] font-semibold ${config.className}`}
    >
      <Icon size={10} />
      {status}
    </span>
  );
}

function PreviewHeader({ tab }: { tab: Tab }) {
  const description = {
    Overview: "A clear view of the work taking shape across your research.",
    Library: "Collect, annotate, and return to the literature that grounds your work.",
    Notes: "Capture interpretations, questions, and connections while they are fresh.",
    Projects: "Keep each line of inquiry moving from early framing to completion.",
    Experiments: "Record methods, observations, and results in one traceable history.",
  }[tab];
  const addLabel = {
    Overview: "paper",
    Library: "paper",
    Notes: "note",
    Projects: "project",
    Experiments: "experiment",
  }[tab];

  return (
    <div className="flex flex-col justify-between gap-3 border-b border-[#E0DDD3] px-5 py-5 sm:flex-row sm:items-end sm:px-6">
      <div>
        <p className="meta-label text-[9px] text-[#5F655F]">RESEARCH WORKSPACE</p>
        <h3 className="mt-1.5 font-editorial text-[27px] leading-none tracking-[-0.02em] text-[#0A0A0A]">
          {tab}
        </h3>
        <p className="mt-2 max-w-md text-[11px] leading-5 text-[#5F655F]">{description}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-[2px] border border-[#0A0A0A] bg-[#0A0A0A] px-2.5 py-1.5 text-[10px] font-semibold text-[#FAF9F5] sm:self-auto">
        <Plus size={11} />
        Add {addLabel}
      </span>
    </div>
  );
}

function OverviewPanel() {
  const stats = [
    { label: "Papers", value: 3, icon: BookOpen },
    { label: "Notes", value: 3, icon: NotebookPen },
    { label: "Active projects", value: 1, icon: FolderKanban },
    { label: "Experiments", value: 2, icon: FlaskConical },
  ];

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="preview-card flex min-h-[88px] flex-col justify-between rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] p-3.5"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F]">
              <Icon size={13} />
            </span>
            <div>
              <p className="font-editorial text-[24px] leading-none text-[#0A0A0A]">{value}</p>
              <p className="mt-1 text-[9px] font-medium text-[#5F655F]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.35fr_.9fr]">
        <div className="overflow-hidden rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5]">
          <div className="flex items-center justify-between border-b border-[#E0DDD3] px-4 py-3">
            <h4 className="font-editorial text-[15px] text-[#0A0A0A]">Recently added papers</h4>
            <span className="meta-label flex items-center gap-1 text-[8px] text-[#5F655F]">
              View library <ArrowRight size={10} />
            </span>
          </div>
          <div className="divide-y divide-[#E0DDD3]">
            {papers.map((paper) => (
              <div
                key={paper.title}
                className="preview-row group flex cursor-pointer items-start gap-3 px-4 py-3"
              >
                <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F] sm:flex">
                  <BookOpen size={13} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-[#0A0A0A] group-hover:text-[#0A0A0A]">
                    {paper.title}
                  </p>
                  <p className="mt-0.5 truncate text-[9px] text-[#5F655F]">{paper.authors}</p>
                  <p className="meta-label mt-1.5 text-[8px] text-[#5F655F]">
                    {paper.domain.toUpperCase()} · {paper.year}
                  </p>
                </div>
                <ChevronRight size={12} className="mt-2 shrink-0 text-[#A8A79E] transition group-hover:translate-x-0.5 group-hover:text-[#0A0A0A]" />
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5]">
          <div className="flex items-center justify-between border-b border-[#E0DDD3] px-4 py-3">
            <h4 className="font-editorial text-[15px] text-[#0A0A0A]">Recent activity</h4>
            <Activity size={12} className="text-[#5F655F]" />
          </div>
          <div className="px-4 pb-2 pt-1">
            {activity.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={`${item.type}-${item.title}`} className="relative flex gap-2.5 py-2">
                  {index < activity.length - 1 && (
                    <span className="absolute left-[13px] top-8 h-[calc(100%-22px)] w-px bg-[#E0DDD3]" />
                  )}
                  <span className="z-[1] flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F]">
                    <Icon size={11} />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[9px] font-semibold text-[#5F655F]">{item.type}</p>
                    <p className="mt-0.5 truncate text-[10px] text-[#0A0A0A]">{item.title}</p>
                    <p className="meta-label mt-0.5 text-[8px] text-[#5F655F]">{item.date}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5]">
        <div className="flex items-center justify-between border-b border-[#E0DDD3] px-4 py-3">
          <h4 className="font-editorial text-[15px] text-[#0A0A0A]">Working notes</h4>
          <span className="meta-label flex items-center gap-1 text-[8px] text-[#5F655F]">
            View notes <ArrowRight size={10} />
          </span>
        </div>
        <div className="grid divide-y divide-[#E0DDD3] md:grid-cols-3 md:divide-x md:divide-y-0">
          {notes.map((note) => (
            <div key={note.title} className="preview-row group cursor-pointer p-4">
              <div className="mb-2 flex items-center justify-between text-[#5F655F]">
                <FileText size={12} />
                <span className="meta-label text-[8px]">{note.date}</span>
              </div>
              <p className="text-[11px] font-semibold leading-4 text-[#0A0A0A] group-hover:text-[#0A0A0A]">
                {note.title}
              </p>
              <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-[#5F655F]">{note.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LibraryPanel() {
  return (
    <div className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] px-3 py-2">
        <Search size={12} className="text-[#5F655F]" />
        <span className="text-[10px] text-[#5F655F]">Search this collection…</span>
        <span className="meta-label ml-auto text-[8px] text-[#5F655F]">3 RECORDS</span>
      </div>
      <div className="divide-y divide-[#E0DDD3] overflow-hidden rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5]">
        {papers.map((paper) => (
          <div key={paper.title} className="preview-row group cursor-pointer px-4 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[12px] font-semibold text-[#0A0A0A] group-hover:text-[#0A0A0A]">
                {paper.title}
              </p>
              <span className="meta-label rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-2 py-0.5 text-[7px] text-[#5F655F]">
                {paper.domain.toUpperCase()}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[#5F655F]">
              {paper.authors} · {paper.year}
            </p>
            <p className="mt-2 line-clamp-2 max-w-2xl text-[10px] leading-4 text-[#5F655F]">
              {paper.abstract}
            </p>
            <p className="meta-label mt-2 text-[8px] text-[#5F655F]">
              {paper.venue.toUpperCase()} · ADDED {paper.date.toUpperCase()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesPanel() {
  return (
    <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
      {notes.map((note) => (
        <div
          key={note.title}
          className="preview-card group flex min-h-[210px] cursor-pointer flex-col rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F]">
              <FileText size={13} />
            </span>
            <span className="meta-label text-[8px] text-[#5F655F]">{note.date}</span>
          </div>
          <p className="mt-3 text-[12px] font-semibold leading-5 text-[#0A0A0A] group-hover:text-[#0A0A0A]">
            {note.title}
          </p>
          <p className="mt-2 flex-1 text-[10px] leading-4 text-[#5F655F]">{note.content}</p>
          <p className="mt-3 border-t border-[#E0DDD3] pt-2 text-[9px] font-medium text-[#5F655F]">
            Linked to: {note.linked}
          </p>
        </div>
      ))}
    </div>
  );
}

function ProjectsPanel() {
  return (
    <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
      {projects.map((project) => (
        <div
          key={project.name}
          className="preview-card group flex min-h-[200px] cursor-pointer flex-col rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] p-4"
        >
          <span className="meta-label w-fit rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-2 py-0.5 text-[7px] text-[#5F655F]">
            {project.category.toUpperCase()}
          </span>
          <p className="mt-3 font-editorial text-[17px] leading-5 text-[#0A0A0A] group-hover:text-[#0A0A0A]">
            {project.name}
          </p>
          <p className="mt-2 flex-1 text-[10px] leading-4 text-[#5F655F]">{project.description}</p>
          <div className="mt-3 flex items-center justify-between border-t border-[#E0DDD3] pt-2.5">
            <StatusBadge status={project.status} />
            <span className="meta-label text-[8px] text-[#5F655F]">
              {project.experiments} EXP
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ExperimentsPanel() {
  return (
    <div className="divide-y divide-[#E0DDD3] overflow-hidden rounded-[3px] border border-[#E0DDD3] bg-[#FAF9F5] m-4 sm:m-5">
      {experiments.map((experiment) => (
        <div key={experiment.title} className="preview-row group cursor-pointer px-4 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] text-[#5F655F]">
              <FlaskConical size={13} />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[#0A0A0A] group-hover:text-[#0A0A0A]">
                {experiment.title}
              </p>
              <p className="meta-label mt-0.5 text-[8px] text-[#5F655F]">
                {experiment.project.toUpperCase()}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[10px] leading-4 text-[#5F655F]">{experiment.description}</p>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <div className="rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-2.5 py-1.5 text-[9px] leading-4 text-[#5F655F]">
              <strong className="text-[#0A0A0A]">Method:</strong> {experiment.methodology}
            </div>
            <div className="rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] px-2.5 py-1.5 text-[9px] leading-4 text-[#5F655F]">
              <strong className="text-[#0A0A0A]">Result:</strong> {experiment.result}
            </div>
          </div>
          <p className="meta-label mt-2 flex items-center gap-1 text-[8px] text-[#5F655F]">
            <CalendarDays size={9} /> RECORDED {experiment.date.toUpperCase()}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function WorkspacePreview() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#E0DDD3] bg-[#FAF9F5]">
      <div className="flex items-center justify-between border-b border-[#E0DDD3] bg-[#EFECE4] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <img
            src="/favicon.png"
            alt=""
            className="h-5 w-5 rounded-[2px] object-cover"
            draggable={false}
          />
          <span className="meta-label text-[8px] tracking-[0.16em] text-[#0A0A0A]">
            <span className="text-[#0A0A0A]">FIG. 1</span> — MARGIN WORKSPACE
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-[9px] font-medium text-[#0A0A0A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0A0A0A]" />
          Interactive
        </span>
      </div>

      <div className="grid lg:grid-cols-[190px_1fr]">
        <aside className="hidden border-r border-[#E0DDD3] bg-[#EFECE4] px-3 py-4 lg:flex lg:flex-col">
          <div className="flex items-center gap-2 px-2">
            <img
              src="/favicon.png"
              alt=""
              className="h-7 w-7 rounded-[2px] object-cover"
              draggable={false}
            />
            <span className="font-editorial text-[13px] tracking-[0.14em] text-[#0A0A0A]">MARGIN</span>
          </div>
          <p className="meta-label mt-5 px-2 text-[7px] text-[#5F655F]">WORKSPACE</p>
          <nav className="mt-2 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setTab(item.name)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-2.5 rounded-[2px] px-2 py-2 text-left text-[10px] font-medium transition ${
                    active
                      ? "bg-[#EFECE4] text-[#0A0A0A]"
                      : "text-[#5F655F] hover:bg-[#E0DDD3] hover:text-[#0A0A0A]"
                  }`}
                >
                  <Icon size={13} strokeWidth={active ? 2.2 : 1.8} />
                  {item.name}
                  {active && <span className="ml-auto h-1 w-1 rounded-full bg-[#0A0A0A]" />}
                </button>
              );
            })}
          </nav>
          <div className="mt-auto rounded-[2px] border border-[#E0DDD3] bg-[#EFECE4] p-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0A0A0A] text-[9px] font-semibold text-[#FAF9F5]">
                M
              </span>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-semibold text-[#0A0A0A]">Mara Ellis</p>
                <p className="truncate text-[8px] text-[#5F655F]">Workspace owner</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 bg-[#FAF9F5]">
          <div className="flex gap-1 overflow-x-auto border-b border-[#E0DDD3] bg-[#EFECE4] px-3 py-2 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setTab(item.name)}
                  aria-pressed={active}
                  className={`flex shrink-0 items-center gap-1.5 rounded-[2px] px-2 py-1.5 text-[9px] font-medium transition ${
                    active ? "bg-[#EFECE4] text-[#0A0A0A]" : "text-[#5F655F]"
                  }`}
                >
                  <Icon size={11} />
                  {item.name}
                </button>
              );
            })}
          </div>

          <PreviewHeader tab={tab} />
          {tab === "Overview" && <OverviewPanel />}
          {tab === "Library" && <LibraryPanel />}
          {tab === "Notes" && <NotesPanel />}
          {tab === "Projects" && <ProjectsPanel />}
          {tab === "Experiments" && <ExperimentsPanel />}
        </div>
      </div>
    </div>
  );
}
