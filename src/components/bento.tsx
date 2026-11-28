"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Copy, Github, Linkedin, Mail } from "lucide-react";

import { cn } from "../lib/utils";
import { TextShimmer } from "./ui/shimmer-text";
import { ProjectsDeck } from "./project";
import { ExperienceList } from "./experience";
import { LatestPublication } from "./publications";
import { SkillsList } from "./skills";
import { GitHubContributions } from "./github-contributions";

const EMAIL = "yashpwaikar@gmail.com";
const GITHUB_URL = "https://github.com/yash-waikar";
const LINKEDIN_URL = "https://www.linkedin.com/in/yash-waikar-509866202/";
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function Tile({
  id,
  title,
  className,
  order,
  revealed,
  children,
}: {
  id?: string;
  title?: string;
  className?: string;
  order: number;
  revealed: boolean;
  children: ReactNode;
}) {
  // The intro tile stays put so the signature lands exactly on its heading.
  const offset = order === 0 ? 0 : 12;
  return (
    <motion.section
      id={id}
      aria-label={title}
      className={cn(
        "glass-panel flex min-w-0 scroll-mt-28 flex-col rounded-2xl p-5",
        className,
      )}
      initial={{ opacity: 0, y: offset }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: offset }}
      transition={{ duration: 0.5, delay: 0.1 + order * 0.06, ease: EASE_OUT }}
    >
      {title && (
        <h2 className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
          {title}
        </h2>
      )}
      {children}
    </motion.section>
  );
}

function CopyEmailButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      aria-label="Copy email address"
      className="glass flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-foreground/10"
    >
      <span className="truncate">{EMAIL}</span>
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export function Bento({ revealed }: { revealed: boolean }) {
  return (
    <div id="home" className="container scroll-mt-28 px-4 md:px-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Tile
          id="about"
          order={0}
          revealed={revealed}
          className="md:col-span-2 lg:col-start-1 lg:row-start-1"
        >
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            <motion.span
              id="hero-name"
              className="inline-block"
              initial={{ opacity: 0, filter: "blur(8px)" }}
              animate={
                revealed
                  ? { opacity: 1, filter: "blur(0px)" }
                  : { opacity: 0, filter: "blur(8px)" }
              }
              transition={{ delay: 0.35, duration: 0.6, ease: EASE_OUT }}
            >
              Yash Waikar.
            </motion.span>
            <br />
            <motion.span
              className="inline-flex flex-wrap items-baseline gap-x-2"
              initial={{ opacity: 0, y: 8 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ delay: 0.55, duration: 0.6, ease: EASE_OUT }}
            >
              <span className="relative inline-flex">
                <TextShimmer>Software</TextShimmer>
              </span>
              <span>Engineer.</span>
            </motion.span>
          </h1>
          <p className="mt-auto max-w-xl pt-4 text-sm leading-relaxed text-muted-foreground">
            I build production AI systems with human-in-the-loop workflows,
            designed to stay transparent, explainable, and auditable. Based in
            Northern Virginia; outside of work, I compose music.
          </p>
        </Tile>

        <Tile
          id="projects"
          order={1}
          revealed={revealed}
          className="min-h-[440px] md:col-span-2 lg:col-start-3 lg:row-span-2 lg:row-start-1"
        >
          <ProjectsDeck active={revealed} />
        </Tile>

        <Tile
          title="Now"
          order={2}
          revealed={revealed}
          className="lg:col-start-1 lg:row-start-2"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
              <img
                src="/assets/img/company1 Logo.jpeg"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">Software Engineer</div>
              <div className="text-xs text-muted-foreground">Ampcus Inc.</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Working with two Fortune 50 companies to help small businesses
            safely adopt agentic AI.
          </p>
        </Tile>

        <Tile
          id="contact"
          title="Contact"
          order={3}
          revealed={revealed}
          className="lg:col-start-2 lg:row-start-2"
        >
          <CopyEmailButton />
          <div className="mt-auto flex items-center gap-2 pt-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-foreground/10"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-foreground/10"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <a
              href={`mailto:${EMAIL}`}
              aria-label="Email"
              className="glass flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-foreground/10"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </Tile>

        <Tile
          id="experience"
          title="Experience & Education"
          order={4}
          revealed={revealed}
          className="md:col-span-2 lg:col-start-1 lg:row-start-3"
        >
          <ExperienceList />
        </Tile>

        <Tile
          title="Publication"
          order={5}
          revealed={revealed}
          className="lg:col-span-2 lg:col-start-1 lg:row-start-4"
        >
          <LatestPublication />
        </Tile>

        <Tile
          id="skills"
          title="Tech stack"
          order={6}
          revealed={revealed}
          className="lg:col-span-2 lg:col-start-3 lg:row-start-4"
        >
          <SkillsList />
        </Tile>

        <Tile
          title="GitHub activity"
          order={7}
          revealed={revealed}
          className="md:col-span-2 lg:col-start-3 lg:row-start-3"
        >
          <GitHubContributions
            username="yash-waikar"
            githubProfileUrl={GITHUB_URL}
            className="my-auto"
          />
        </Tile>
      </div>
    </div>
  );
}
