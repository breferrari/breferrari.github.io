"use client";

import { useEffect, useState } from "react";
import { TechBadge } from "@/components/tech-badge-interactive";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/reveal";
import { ExternalLink, Globe, Star } from "lucide-react";
import { sendGAEvent } from "@next/third-parties/google";

type ProjectStatus = "pre-release" | "experimental" | "in-progress";

// "agents" is the main list. The others are smaller groups below it, each with
// a heading and one line of its own: see `smallerGroups`.
type ProjectGroup = "agents" | "eink" | "frame";

interface Project {
  repo: string;
  name: string;
  description: string;
  group: ProjectGroup;
  featured?: boolean;
  status?: ProjectStatus;
  tags: string[];
  // A page of the project's own, shown as a link on its card. The card itself opens the repository.
  page?: { label: string; title: string; url: string };
}

// Order here is EDITORIAL and deliberate. Do not sort by stars.
//
// This page is closer to a CV than to a product directory, so the ranking is
// what should be read first, not what is most popular. Sorting by star count
// would put the newest work last until it accrues stars, which is backwards
// for someone who keeps shipping: on the day vigia launched it would have sat
// below a project with one more star than it.
//
// The list did look star-sorted until 2026-09-07, but only by coincidence, and
// there has never been a sort in this file's history. If you are here because
// the order looks "wrong", it is not. Reordering is an editorial decision.
const projects: Project[] = [
  {
    repo: "breferrari/obsidian-mind",
    name: "Obsidian Mind",
    group: "agents",
    description:
      "An Obsidian vault that gives AI coding agents memory that persists between sessions, so each conversation starts with the goals, decisions and context of the last. Deterministic hooks own the environment and the agent owns the content, and the vault doubles as an MCP server that any other repository can search and write back to. The most adopted project here: documented in four languages, with issues and pull requests from engineers outside the project.",
    featured: true,
    tags: ["TypeScript", "Obsidian", "Claude Code", "Codex CLI", "Gemini CLI", "MCP", "AI"],
  },
  {
    repo: "breferrari/vigia",
    name: "vigia",
    group: "agents",
    description:
      "A live diff monitor for the terminal pane beside a coding agent. It shows what the agent is changing as it writes, with no input, and sends a note on any line back to the agent that wrote it. Built to stay open for a week: zero wakeups while idle and first paint under 50 ms. Every performance promise is a test that fails the build on macOS, Linux and Windows, backed by mutation testing and attested releases.",
    featured: true,
    tags: ["Rust", "TUI", "MCP", "Git", "Diff Engine", "AI"],
  },
  {
    repo: "breferrari/lens",
    name: "Lens",
    group: "agents",
    status: "experimental",
    description:
      "Shows what several coding agents need and lets a person answer with a tap, from the desk or a phone. A pane for the Rex terminal that puts every waiting question and permission prompt at the top and types the answer into the right session, after checking that the same question is still open. No model involved, so watching costs no tokens. A prototype in one JavaScript file with no dependencies.",
    tags: ["JavaScript", "TUI", "Claude Code", "Rex", "AI"],
  },
  {
    repo: "breferrari/xcrew",
    name: "xcrew",
    group: "agents",
    description:
      "Makes the three MCP servers for Apple development (Apple's Xcode MCP, MobileBuildMCP and Sosumi) work as one setup inside Claude Code. A failing run of 961 tests reaches the agent as about 1,000 characters, each failure with its file and line, where the raw result was about 80,000. This is where a decade of iOS work meets the agent tools: a dependency-free Swift package plus a Claude Code plugin, tested against a public test bed of Xcode project fixtures.",
    tags: ["Swift", "Xcode", "MCP", "Claude Code", "iOS", "AI"],
  },
  {
    repo: "breferrari/shardmind",
    name: "ShardMind",
    group: "agents",
    description:
      "A package manager for Obsidian vault templates that solves the part scaffolding tools leave open: upgrading a template after the user has edited it. A three-state model adapted from Terraform and chezmoi tracks which files were touched, so untouched files upgrade silently and edited ones get a three-way merge. 1.0 shipped in October 2026 with two shards on the same engine, and its installation invariants are enforced in CI.",
    tags: ["TypeScript", "Obsidian", "CLI", "TUI", "Package Manager", "Template Engine", "Diff Engine"],
  },
  {
    repo: "breferrari/mindframe",
    name: "mindframe",
    group: "agents",
    status: "in-progress",
    description:
      "The agent layer from Obsidian Mind (hook scripts, a Claude Code mod and an MCP server) extracted into a small core that any vault extends without editing it. The core owns what an extension must not get wrong: ordering, the session-start byte budget and failure isolation. The extension API is being proven in a second vault first.",
    tags: ["TypeScript", "Claude Code", "MCP", "Obsidian", "AI"],
  },
  {
    repo: "breferrari/weave",
    name: "Weave",
    group: "agents",
    description:
      "A pack manager for AI coding CLIs: one command installs MCP servers, slash commands and prompts across Claude Code, Codex CLI and Gemini CLI, and removes them without touching manual edits. Built in Rust and published on crates.io and Homebrew. The first of the package-manager projects, and the groundwork for ShardMind's design.",
    tags: ["Rust", "MCP", "CLI", "AI"],
  },
  {
    repo: "breferrari/inkswitch",
    name: "inkswitch",
    group: "eink",
    status: "pre-release",
    description:
      "Dual boot for e-ink readers: two firmwares stay on one reader, and a boot menu on the device picks one. Firmwares run exactly as their projects release them, and sleep and wake go straight back to the book without passing the menu. The loader is under 32 KB of C, and a Rust installer makes and checks a full backup before any write. Every command that writes is tested against power cuts on an emulated reader, and it runs on an Xteink X4 Pro.",
    tags: ["C", "Rust", "ESP32", "E-ink", "CLI"],
    page: {
      label: "inkswitch.brennoferrari.com",
      title: "Two firmwares on one reader",
      url: "https://inkswitch.brennoferrari.com/",
    },
  },
  {
    repo: "breferrari/inkslate",
    name: "inkslate",
    group: "eink",
    status: "experimental",
    description:
      "An e-ink reader on the desk that coding agents can draw on. A reader running CrossPoint becomes a glanceable dock for widgets, generative art and a feed of what the agents are doing. The reader stays a thin client: a Rust host renders and dithers each frame for that exact panel, and a CLI and an MCP server drive it over Tailscale. Sleep frames work on the stock firmware, and fixes found along the way go upstream to CrossPoint.",
    tags: ["Rust", "MCP", "CLI", "E-ink", "AI"],
  },
  {
    repo: "breferrari/frame-webapps",
    name: "frame-webapps",
    group: "frame",
    description:
      "Turns any website into an app in the Steam Frame's library, with full controller support. Steam's controller input never reaches a Flatpak browser window, so the tool reads the controller inside the page through a small extension, and streaming video with DRM plays. Launched on Reddit, featured by two YouTube channels, and listed in awesome-steam-frame.",
    tags: ["Python", "SteamOS", "VR", "Chromium", "Gamepad API"],
  },
  {
    repo: "breferrari/vr-pixel-refresher",
    name: "vr-pixel-refresher",
    group: "frame",
    description:
      "A pixel refresher and image-retention test for VR headsets that fills both eyes edge to edge, which a flat video inside a headset cannot do. OpenXR with Vulkan and no window: one full-screen triangle per eye, head-locked so the compositor has nothing to reproject. Written in an afternoon to fix a real retention problem, and released the same day.",
    tags: ["C++", "Vulkan", "OpenXR", "VR"],
  },
];

// The groups below the main list, in the order they are shown.
const smallerGroups: { group: ProjectGroup; title: string; intro: string }[] = [
  {
    group: "eink",
    title: "E-ink readers",
    intro: "For e-ink readers such as the Xteink X4 Pro, built for my own reader.",
  },
  {
    group: "frame",
    title: "Steam Frame",
    intro:
      "Tools for the Steam Frame, built for personal use and released because other owners had the same problems.",
  },
];

const statusLabel: Record<ProjectStatus, string> = {
  "pre-release": "Pre-release",
  experimental: "Experimental",
  "in-progress": "In progress",
};

function formatStars(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    return k % 1 === 0 ? `${k}k` : `${k.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return count.toString();
}

function starTier(count: number) {
  if (count >= 4096) return { text: "#b8920e", fill: "rgba(184, 146, 14, 0.30)" };   // gold
  if (count >= 512)  return { text: "#6880a0", fill: "rgba(104, 128, 160, 0.30)" };  // silver
  if (count >= 128)  return { text: "#a06828", fill: "rgba(160, 104, 40, 0.30)" };   // bronze
  return { text: "#8490a0", fill: "rgba(132, 144, 160, 0.12)" };                      // default
}

const CACHE_KEY = "gh-stars";
const CACHE_TTL = 3_600_000; // 1 hour

function readCache(): Record<string, number> | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { stars, ts } = JSON.parse(raw);
    if (Date.now() - ts < CACHE_TTL) return stars;
  } catch { /* corrupt cache */ }
  return null;
}

function writeCache(stars: Record<string, number>) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ stars, ts: Date.now() }));
  } catch { /* storage full / unavailable */ }
}

export function Projects() {
  const [stars, setStars] = useState<Record<string, number>>({});

  useEffect(() => {
    const repos = projects.map((p) => p.repo);
    const cached = readCache();
    // Age is not enough: a cache written before a project was added covers only
    // the old list, so a new project would show no star count until the TTL
    // expired. Trust the cache only when it covers every repo currently listed.
    if (cached && repos.every((repo) => repo in cached)) {
      setStars(cached);
      return;
    }
    // Partial cache: render what is known immediately, then refresh the rest.
    if (cached) setStars(cached);
    Promise.all(
      repos.map((repo) =>
        fetch(`https://api.github.com/repos/${repo}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => [repo, d?.stargazers_count ?? null] as const)
          .catch(() => [repo, null] as const)
      )
    ).then((results) => {
      const counts: Record<string, number> = {};
      for (const [repo, count] of results) {
        if (count != null) counts[repo] = count;
      }
      if (Object.keys(counts).length > 0) {
        writeCache(counts);
        setStars(counts);
      }
    });
  }, []);

  const renderCard = (project: Project) => {
            const name = project.name;
            const count = stars[project.repo];
            const tier = count != null ? starTier(count) : null;
            return (
              <div key={name} className="relative">
              <a
                href={`https://github.com/${project.repo}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sendGAEvent("event", "project_click", { project: name })}
                className="group block"
              >
              <Card
                className={`liquid-glass card-hover cursor-pointer ${project.featured ? "ring-1" : ""}`}
                style={{
                  borderColor: tier ? `${tier.text}20` : undefined,
                  ...(project.featured ? { "--tw-ring-color": `${tier?.text ?? "var(--warm)"}33` } as React.CSSProperties : {}),
                }}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="inline-flex items-center gap-1.5 transition-colors group-hover:text-warm">
                        {name}
                        <ExternalLink className="h-3.5 w-3.5" />
                        {project.status && (
                          <span className="rounded-md border border-foreground/15 bg-foreground/5 px-1.5 py-0.5 text-[0.65rem] font-normal uppercase tracking-wider text-muted-foreground">
                            {statusLabel[project.status]}
                          </span>
                        )}
                    </CardTitle>
                    {count != null && (() => {
                      const tier = starTier(count);
                      return (
                        <span className="inline-flex items-center gap-1 text-xs leading-none" style={{ color: tier.text }}>
                          <Star className="h-3.5 w-3.5 shrink-0" style={{ fill: tier.fill }} />
                          <span>{formatStars(count)}</span>
                        </span>
                      );
                    })()}
                  </div>
                  <CardDescription className="text-sm leading-7 transition-colors duration-300 group-hover:text-foreground/90">{project.description}</CardDescription>
                </CardHeader>
                <CardContent className={project.page ? "pb-7" : undefined}>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <TechBadge key={tag} name={tag} />
                    ))}
                  </div>
                </CardContent>
              </Card>
              </a>
              {/* Beside the card's link and not inside it, because a link cannot hold another. */}
              {project.page && (
                <a
                  href={project.page.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sendGAEvent("event", "project_page_click", { project: name })}
                  className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 text-xs text-warm transition-all duration-300 hover:brightness-150 hover:translate-x-1 hover:drop-shadow-[0_0_6px_var(--warm)]"
                >
                  <Globe className="h-3 w-3 shrink-0" />
                  <span>
                    <span>{project.page.label}</span>
                    <span className="ml-1 hidden text-muted-foreground sm:inline">— {project.page.title}</span>
                  </span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                </a>
              )}
              </div>
            );
  };

  return (
    <section id="projects" className="scroll-mt-20 px-6 py-10">
      <Reveal>
      <div className="mx-auto max-w-4xl">
        <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
        <Separator className="my-4" />

        <div className="flex flex-col gap-3">
          {projects.filter((p) => p.group === "agents").map(renderCard)}
        </div>

        {smallerGroups.map(({ group, title, intro }) => (
          <div key={group}>
            <h3 className="mt-8 text-lg font-semibold tracking-tight">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{intro}</p>
            <div className="mt-3 flex flex-col gap-3">
              {projects.filter((p) => p.group === group).map(renderCard)}
            </div>
          </div>
        ))}
      </div>
      </Reveal>
    </section>
  );
}
