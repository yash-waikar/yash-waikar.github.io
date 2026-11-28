"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";

import { cn } from "../lib/utils";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { getContributions } from "../lib/github-contributions";
import type { Activity } from "./ui/contribution-graph";
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "./ui/contribution-graph";

const BLOCK = 12;
const MARGIN = 3;

export function GitHubContributions({
  username,
  githubProfileUrl,
  className,
}: {
  username: string;
  githubProfileUrl: string;
  className?: string;
}) {
  const [data, setData] = useState<Activity[] | null>(null);
  const [failed, setFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getContributions(username)
      .then((contributions) => {
        if (!cancelled) setData(contributions);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Show as many whole weeks as fit the tile, ending today.
  const weeks = width ? Math.max(8, Math.floor((width + MARGIN) / (BLOCK + MARGIN))) : 0;
  const visible = useMemo(() => {
    if (!data?.length || !weeks) return null;
    const lastDay = new Date(data[data.length - 1].date).getUTCDay();
    return data.slice(-((weeks - 1) * 7 + lastDay + 1));
  }, [data, weeks]);
  const months = Math.max(1, Math.round(weeks / 4.345));

  let content;
  if (failed) {
    content = (
      <a
        href={githubProfileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-full min-h-24 items-center justify-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        See my activity on GitHub
        <ArrowUpRight className="size-4" />
      </a>
    );
  } else if (!visible) {
    content = (
      <div className="flex h-full min-h-24 items-center justify-center">
        <Spinner className="text-muted-foreground" />
      </div>
    );
  } else {
    content = (
      <ContributionGraph
        data={visible}
        blockSize={BLOCK}
        blockMargin={MARGIN}
        blockRadius={2}
        fontSize={11}
      >
        <ContributionGraphCalendar className="no-scrollbar" title="GitHub Contributions">
          {({ activity, dayIndex, weekIndex }) => (
            <Tooltip>
              <TooltipTrigger asChild>
                <g>
                  <ContributionGraphBlock
                    activity={activity}
                    dayIndex={dayIndex}
                    weekIndex={weekIndex}
                  />
                </g>
              </TooltipTrigger>
              <TooltipContent className="font-sans">
                <p>
                  {activity.count} contribution{activity.count === 1 ? "" : "s"}{" "}
                  on {format(new Date(activity.date), "dd MMM yyyy")}
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </ContributionGraphCalendar>

        <ContributionGraphFooter>
          <ContributionGraphTotalCount>
            {({ totalCount }) => (
              <div className="text-xs text-muted-foreground">
                {totalCount.toLocaleString("en")} contributions in the last {months}{" "}
                month{months === 1 ? "" : "s"}
              </div>
            )}
          </ContributionGraphTotalCount>
          <ContributionGraphLegend />
        </ContributionGraphFooter>
      </ContributionGraph>
    );
  }

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      {content}
    </div>
  );
}
