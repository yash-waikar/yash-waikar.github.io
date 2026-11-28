"use client";

import { useState } from "react";
import { GraduationCap, Briefcase, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";

type ExperienceEntry = {
  date: string;
  icon: "briefcase" | "grad";
  title: string;
  org?: string;
  logo?: string;
  extraLogo?: { src: string; alt: string };
  subtitle?: string;
  description?: string;
  tags?: string[];
};

const entries: ExperienceEntry[] = [
  {
    date: "January 2025",
    icon: "briefcase",
    title: "Software Engineer",
    org: "Ampcus Inc.",
    logo: "/assets/img/company1 Logo.jpeg",
    description:
      "Driving AI and frontend development for multiple SaaS applications—from a pharmaceutical serialization app to an AI automation platform—delivering client‑facing and human‑in‑the‑loop workflows. Happy to connect over coffee if you'd like to hear more!",
    tags: [
      "Next.js",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Zustand",
      "React Query",
      "Node.js",
      "Salesforce",
    ],
  },
  {
    date: "April 2026",
    icon: "briefcase",
    title: "AI Training & Facilitation Specialist",
    org: "Ampcus Inc.",
    logo: "/assets/img/company1 Logo.jpeg",
    extraLogo: { src: "/assets/img/amazon-logo.svg", alt: "Amazon" },
    description:
      "Selected for an Agentic AI Pilot Program with Amazon and Salesforce, enabling 9+ small business clients through 1‑on‑1 consulting and instructor‑led workshops. Design agent architectures on AWS Bedrock AgentCore and Salesforce Agentforce — including RAG pipelines, action groups, and HITL checkpoints.",
    tags: [
      "AWS Bedrock",
      "AgentCore",
      "Salesforce Agentforce",
      "RAG",
      "Agentic AI",
      "HITL",
      "Responsible AI",
    ],
  },
  {
    date: "December 2024",
    icon: "grad",
    title: "B.S in Computer Science",
    subtitle: "George Mason University",
    logo: "/assets/img/George Mason Logo.png",
    description:
      "Relevant Coursework: Algorithms, Operating Systems, Data Structures, Formal Methods, Computer Systems, Database Concepts, Object-Oriented Programming, Web App Development",
  },
  {
    date: "September 2024",
    icon: "briefcase",
    title: "Software Engineer Intern",
    org: "Ampcus Inc.",
    logo: "/assets/img/company1 Logo.jpeg",
    description:
      "Refactored old codebases to use client‑side state management using Zustand, optimizing user state handling and overall application performance. Utilized Git version control and Azure DevOps for branch management, bug tracking, and work item management",
    tags: [
      "Next.js",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Zustand",
      "React Query",
      "Node.js",
      "Salesforce",
    ],
  },
  {
    date: "May 2022",
    icon: "grad",
    title: "A.S in Computer Science",
    subtitle: "NOVA Community College",
  },
];

export function ExperienceList() {
  const [openTitle, setOpenTitle] = useState<string | null>(null);

  return (
    <ul className="-mx-2 flex flex-col">
      {entries.map((entry) => {
        const hasDetails = Boolean(entry.description || entry.tags?.length);
        const open = openTitle === entry.title;
        const Icon = entry.icon === "grad" ? GraduationCap : Briefcase;

        return (
          <li key={entry.title}>
            <button
              type="button"
              onClick={() => hasDetails && setOpenTitle(open ? null : entry.title)}
              aria-expanded={hasDetails ? open : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors",
                hasDetails ? "cursor-pointer hover:bg-foreground/[0.05]" : "cursor-default",
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                {entry.logo ? (
                  <img src={entry.logo} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                ) : (
                  <Icon className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{entry.title}</div>
                <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                  {entry.org ?? entry.subtitle}
                  <span className="sm:hidden">· {entry.date}</span>
                  {entry.extraLogo && (
                    <img
                      src={entry.extraLogo.src}
                      alt={entry.extraLogo.alt}
                      className="h-3 w-auto object-contain opacity-70"
                    />
                  )}
                </div>
              </div>
              <span className="hidden shrink-0 whitespace-nowrap text-xs text-muted-foreground sm:inline">
                {entry.date}
              </span>
              {hasDetails && (
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300",
                    open && "rotate-180",
                  )}
                />
              )}
            </button>

            {hasDetails && (
              <div
                className="grid transition-all duration-300 ease-in-out"
                style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div className="px-2 pb-3 pl-14">
                    {entry.description && (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {entry.description}
                      </p>
                    )}
                    {entry.tags && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-foreground/10 px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
