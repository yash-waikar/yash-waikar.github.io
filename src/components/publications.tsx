"use client";

import { ArrowUpRight, FileText } from "lucide-react";

type Publication = {
  title: string;
  authors: string[];
  venue: string;
  status: string;
  date?: string;
  url: string;
};

const SELF = "Yash Waikar";

const publications: Publication[] = [
  {
    title:
      "Governing the Handoff: Responsibility Attribution in Enterprise Multi-Agent AI Systems",
    authors: ["Yash Waikar"],
    venue: "SSRN",
    status: "Preprint",
    date: "October 9, 2026",
    url: "https://ssrn.com/abstract=7579040",
  },
];

export function LatestPublication() {
  const publication = publications[0];

  return (
    <a
      href={publication.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col gap-3"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 rounded-full border border-foreground/10 px-2 py-0.5 font-medium text-foreground/80">
          <FileText aria-hidden="true" className="h-3 w-3" />
          {publication.status}
        </span>
        <span>{publication.venue}</span>
        {publication.date && (
          <>
            <span aria-hidden="true">·</span>
            <span>{publication.date}</span>
          </>
        )}
      </div>

      <h3 className="text-[15px] font-semibold leading-snug tracking-tight">
        {publication.title}
      </h3>

      <p className="text-xs text-muted-foreground">
        {publication.authors.map((author, i) => (
          <span key={author}>
            {i > 0 && ", "}
            <span className={author === SELF ? "font-medium text-foreground" : undefined}>
              {author}
            </span>
          </span>
        ))}
      </p>

      <span className="mt-auto flex items-center gap-1 text-sm font-medium">
        Read on {publication.venue}
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </span>
    </a>
  );
}
