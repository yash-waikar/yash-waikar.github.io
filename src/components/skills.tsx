"use client";

import {
  SiTypescript,
  SiJavascript,
  SiPython,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiTailwindcss,
  SiPostgresql,
  SiReactquery,
  SiGit,
  SiDocker,
  SiFigma,
} from "react-icons/si";
import { Box, Webhook, Workflow, Bot } from "lucide-react";
import { SkillPill } from "./ui/skill-pill";

const skillGroups = [
  {
    title: "Languages & Frameworks",
    skills: [
      { name: "TypeScript", icon: <SiTypescript /> },
      { name: "JavaScript", icon: <SiJavascript /> },
      { name: "Python", icon: <SiPython /> },
      { name: "React.js", icon: <SiReact /> },
      { name: "Next.js", icon: <SiNextdotjs /> },
      { name: "Node.js", icon: <SiNodedotjs /> },
      { name: "Tailwind CSS", icon: <SiTailwindcss /> },
      { name: "SQL", icon: <SiPostgresql /> },
    ],
  },
  {
    title: "Tools & Platforms",
    skills: [
      { name: "Zustand", icon: <Box className="h-4 w-4" /> },
      { name: "React Query", icon: <SiReactquery /> },
      { name: "Git", icon: <SiGit /> },
      { name: "Docker", icon: <SiDocker /> },
      { name: "CI/CD", icon: <Workflow className="h-4 w-4" /> },
      { name: "RESTful APIs", icon: <Webhook className="h-4 w-4" /> },
      { name: "Figma", icon: <SiFigma /> },
      { name: "AI Automation", icon: <Bot className="h-4 w-4" /> },
    ],
  },
];

export function SkillsList() {
  return (
    <div className="flex flex-wrap gap-1.5">
      {skillGroups
        .flatMap((group) => group.skills)
        .map((skill) => (
          <SkillPill
            key={skill.name}
            skillName={skill.name}
            icon={skill.icon}
            className="gap-1.5 px-2 py-1 text-xs"
          />
        ))}
    </div>
  );
}
