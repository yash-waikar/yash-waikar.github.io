"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Star,
} from "lucide-react";
import { cn } from "../lib/utils";

import { EmailForm } from "./ui/email-form";
import { sendEmail, type EmailData } from "../services/emailService";

const STAR_CACHE_PREFIX = "gh-stars:";
const PEEK_PX = 14;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type Project = {
  title: string;
  description: string;
  image: string;
  imageType?: "logo" | "screenshot";
  imagePosition?: string;
  status?: "live" | "building" | "discontinued";
  github?: string;
  demo?: string | null;
};

const projects: Project[] = [
  {
    title: "BridgeAI",
    description:
      "A shared workspace for client-vendor collaboration, with AI-powered Q&A over your contracts.",
    image: "/assets/img/bridgeai-screenshot.png",
    imageType: "screenshot",
    demo: "https://bridgeai-khaki.vercel.app/",
  },
  {
    title: "Ticket Toast",
    description: "OCRs parking citations and auto-fills appeal forms for you.",
    image: "/assets/img/Capture-2026-08-24-213240.png",
    imageType: "screenshot",
    github: "https://github.com/yash-waikar/tickettoast",
  },
  {
    title: "Agent Café",
    description:
      "A hosted MCP server that gives your stuck AI agent the best matches from solved problems.",
    image: "/assets/img/agentcafe-screenshot.png",
    imageType: "screenshot",
    imagePosition: "0% 87%",
    demo: "https://agent-cafe-rho.vercel.app",
  },
];

function useGithubStars(githubUrl?: string) {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    if (!githubUrl) return;
    const repo = githubUrl.replace("https://github.com/", "").replace(/\/$/, "");
    const cacheKey = `${STAR_CACHE_PREFIX}${repo}`;

    const cached = sessionStorage.getItem(cacheKey);
    if (cached !== null) {
      setStars(Number(cached));
      return;
    }

    let cancelled = false;
    fetch(`https://api.github.com/repos/${repo}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const count = typeof data.stargazers_count === "number" ? data.stargazers_count : 0;
        setStars(count);
        sessionStorage.setItem(cacheKey, String(count));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [githubUrl]);

  return stars;
}

function GithubStarBadge({ githubUrl }: { githubUrl?: string }) {
  const stars = useGithubStars(githubUrl);

  if (!stars) return null;

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-full border border-foreground/10 px-2 py-1 text-xs text-muted-foreground">
      <Star className="h-3 w-3 fill-current text-amber-400" />
      {stars}
    </div>
  );
}

function ProjectCard({
  project,
  isFront,
  onRequestDemo,
}: {
  project: Project;
  isFront: boolean;
  onRequestDemo: () => void;
}) {
  const status = project.status ?? "live";
  const primaryHref = project.demo || project.github;
  const PrimaryIcon = project.demo ? ExternalLink : Github;
  const tabIndex = isFront ? undefined : -1;

  return (
    <>
      <div className="relative h-[55%] w-full shrink-0 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          draggable={false}
          className={cn(
            "absolute inset-0 h-full w-full object-cover",
            project.imageType === "screenshot"
              ? "object-top"
              : "object-center mix-blend-screen",
          )}
          style={{
            objectPosition: project.imagePosition,
            maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 55%, transparent 100%)",
          }}
          loading="lazy"
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-4 pt-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="truncate font-mono text-xl font-bold tracking-tight">
            {project.title}
          </h3>
          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "relative flex h-2 w-2",
                status === "live" ? "text-emerald-500" : "text-muted-foreground",
              )}
            >
              {status === "live" && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
            {status}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-auto flex items-center gap-2">
          {primaryHref ? (
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={tabIndex}
              className="glass flex flex-1 items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-foreground/10"
            >
              <span>{project.demo ? "View live" : "View code"}</span>
              <PrimaryIcon aria-hidden="true" className="size-4" />
            </a>
          ) : (
            <button
              onClick={onRequestDemo}
              tabIndex={tabIndex}
              className="glass flex flex-1 items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-foreground/10"
            >
              <span>Request demo</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </button>
          )}
          {project.demo && project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={tabIndex}
              aria-label="View code on GitHub"
              className="glass flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-foreground/10"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          <GithubStarBadge githubUrl={project.github} />
        </div>
      </div>
    </>
  );
}

export function ProjectsDeck({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [demoFor, setDemoFor] = useState<string | null>(null);
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  // Positions from the previous render tell us which card just left the front.
  const prevOrderRef = useRef(order);
  useEffect(() => {
    prevOrderRef.current = order;
  }, [order]);

  const n = projects.length;
  const front = order[0];
  const paused = !active || hovered || focused || demoFor !== null;

  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  const prev = () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  const bringToFront = (index: number) =>
    setOrder((o) => {
      const k = o.indexOf(index);
      return [...o.slice(k), ...o.slice(0, k)];
    });

  const handleEmailSubmit = async (data: {
    name: string;
    email: string;
    message?: string;
  }) => {
    setIsEmailLoading(true);

    try {
      const emailData: EmailData = {
        name: data.name,
        email: data.email,
        message: `Project Inquiry: ${demoFor}\n\n${data.message || ""}`,
        requestType: "contact",
      };

      const result = await sendEmail(emailData);

      if (result.success) {
        setDemoFor(null);
        toast.success("Message sent successfully! I'll get back to you soon.");
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("Email sending failed:", error);
      toast.error(
        "Sorry, couldn't send the message. Please email me directly at yashpwaikar@gmail.com",
      );
    } finally {
      setIsEmailLoading(false);
    }
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">
          Projects
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose project">
            {projects.map((project, i) => {
              const isActive = i === front;
              return (
                <button
                  key={project.title}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={project.title}
                  onClick={() => bringToFront(i)}
                  className={cn(
                    "relative h-1.5 overflow-hidden rounded-full bg-foreground/20 transition-all duration-300",
                    isActive ? "w-7" : "w-1.5 hover:bg-foreground/40",
                  )}
                >
                  {isActive && !reduceMotion && (
                    <span
                      key={front}
                      className="deck-progress absolute inset-0 rounded-full bg-foreground/80"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                      onAnimationEnd={next}
                    />
                  )}
                  {isActive && reduceMotion && (
                    <span className="absolute inset-0 rounded-full bg-foreground/80" />
                  )}
                </button>
              );
            })}
          </div>
          <button
            onClick={prev}
            aria-label="Previous project"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={next}
            aria-label="Next project"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative mt-4 min-h-[320px] flex-1">
        {projects.map((project, i) => {
          const pos = order.indexOf(i);
          const prevPos = prevOrderRef.current.indexOf(i);
          const isFront = pos === 0;
          const target = {
            x: pos * PEEK_PX,
            scale: 1 - pos * 0.06,
            opacity: [1, 0.6, 0.35][pos] ?? 0,
            zIndex: n - pos,
          };
          // The card leaving the front slides out to the left, then tucks in at the back.
          const sentToBack = !reduceMotion && prevPos === 0 && pos === n - 1 && n > 1;

          return (
            <motion.article
              key={project.title}
              aria-hidden={!isFront}
              className={cn(
                "project-card-glow absolute inset-y-0 left-0 flex flex-col overflow-hidden rounded-xl border border-foreground/10 bg-background shadow-xl",
                !isFront && "cursor-pointer",
              )}
              style={{ right: PEEK_PX * (n - 1), transformOrigin: "100% 50%" }}
              initial={false}
              animate={
                sentToBack
                  ? {
                      x: [0, -48, target.x],
                      scale: [1, 0.97, target.scale],
                      opacity: [1, 0, target.opacity],
                      zIndex: [n + 1, n + 1, target.zIndex],
                    }
                  : target
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : sentToBack
                    ? { duration: 0.7, times: [0, 0.4, 1], ease: "easeInOut" }
                    : { duration: 0.55, ease: EASE_OUT }
              }
              drag={isFront && !reduceMotion ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.35}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60 || info.velocity.x < -400) next();
                else if (info.offset.x > 60 || info.velocity.x > 400) prev();
              }}
              onClick={isFront ? undefined : () => bringToFront(i)}
            >
              <ProjectCard
                project={project}
                isFront={isFront}
                onRequestDemo={() => setDemoFor(project.title)}
              />
            </motion.article>
          );
        })}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <EmailForm
            isOpen={demoFor !== null}
            onClose={() => setDemoFor(null)}
            requestType="contact"
            onSubmit={handleEmailSubmit}
            isLoading={isEmailLoading}
          />,
          document.body,
        )}
    </div>
  );
}
