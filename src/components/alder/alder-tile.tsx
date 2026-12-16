"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { ArrowUp, Zap } from "lucide-react";

import { cn } from "../../lib/utils";
import { EmailForm } from "../ui/email-form";
import { sendEmail, type EmailData } from "../../services/emailService";
import { AlderAvatar, type AlderMood } from "./alder-avatar";
import { GREETING, SUGGESTIONS, answerFor } from "./knowledge";
import { ALDER_API_URL, streamAnswer, type ChatMessage } from "./llm";

const SLEEP_AFTER_MS = 45000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Phase = "idle" | "thinking" | "talking" | "happy";

export function AlderAssistant() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [asleep, setAsleep] = useState(false);
  const [focused, setFocused] = useState(false);
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [emailForm, setEmailForm] = useState<{
    isOpen: boolean;
    requestType: "resume" | "contact";
  }>({ isOpen: false, requestType: "contact" });
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  const busy = useRef(false);
  const history = useRef<ChatMessage[]>([]);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Alder dozes off when nobody has touched the page for a while.
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    };
    const wake = () => {
      setAsleep((was) => (was ? false : was));
      arm();
    };
    arm();
    const events = ["pointermove", "keydown", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, []);

  const mood: AlderMood = asleep
    ? "sleepy"
    : phase === "thinking"
      ? "thinking"
      : phase === "talking"
        ? "talking"
        : phase === "happy"
          ? "happy"
          : focused
            ? "listening"
            : "idle";

  const say = useCallback(async (text: string, happy?: boolean) => {
    setPhase("talking");
    for (let i = 2; i <= text.length + 1; i += 2) {
      if (!alive.current) return;
      setAnswer(text.slice(0, i));
      await sleep(22);
    }
    setAnswer(text);
    if (happy) {
      setPhase("happy");
      await sleep(1700);
    }
    if (alive.current) setPhase("idle");
  }, []);

  const ask = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q || busy.current) return;
      busy.current = true;
      setInput("");
      setQuestion(q);
      setAnswer("");
      setPhase("thinking");

      const scripted = answerFor(q);

      // Resume and contact requests always open the email form.
      if (scripted.intent) {
        await sleep(650 + Math.random() * 450);
        if (!alive.current) return;
        setEmailForm({ isOpen: true, requestType: scripted.intent });
        await say(scripted.text, scripted.happy);
        busy.current = false;
        return;
      }

      if (ALDER_API_URL) {
        try {
          let text = "";
          const turn: ChatMessage = { role: "user", content: q };
          await streamAnswer([...history.current, turn].slice(-6), (token) => {
            if (!alive.current) return;
            text += token;
            setPhase("talking");
            setAnswer(text);
          });
          if (!text.trim()) throw new Error("empty answer");
          history.current = [...history.current, turn, { role: "assistant" as const, content: text }].slice(-6);
          if (alive.current && scripted.happy) {
            setPhase("happy");
            await sleep(1500);
          }
          if (alive.current) setPhase("idle");
          busy.current = false;
          return;
        } catch {
          if (!alive.current) return;
          setAnswer("");
          setPhase("thinking");
        }
      } else {
        await sleep(650 + Math.random() * 450);
      }

      // No AI connected, or it failed: use the scripted answer.
      if (!alive.current) return;
      await say(scripted.text, scripted.happy);
      busy.current = false;
    },
    [say],
  );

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
        message: data.message,
        requestType: emailForm.requestType,
      };
      const result = await sendEmail(emailData);
      setEmailForm({ isOpen: false, requestType: "contact" });
      setQuestion("");
      if (result.success) {
        void say(result.message, true);
      } else {
        void say(
          "Sorry, that didn't go through. You can email Yash directly at yashpwaikar@gmail.com.",
        );
      }
    } catch {
      setEmailForm({ isOpen: false, requestType: "contact" });
      void say(
        "Sorry, that didn't go through. You can email Yash directly at yashpwaikar@gmail.com.",
      );
    } finally {
      setIsEmailLoading(false);
    }
  };

  const chips = useMemo(() => SUGGESTIONS, []);
  const showDots = phase === "thinking";

  return (
    <div className="flex h-full flex-col gap-4 sm:flex-row sm:gap-5" data-mood={mood}>
      <div className="flex shrink-0 flex-col items-center justify-center sm:w-[172px]">
        <AlderAvatar mood={mood} className="w-[140px] sm:w-[172px]" />
        <div className="mt-1.5 flex flex-col items-center gap-1.5">
          <span className="text-lg font-semibold leading-none tracking-tight">
            Alder
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-foreground/10 py-0.5 pl-0.5 pr-2.5 text-xs text-foreground/80">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
              <Zap className="h-2.5 w-2.5 fill-white text-white" />
            </span>
            Online
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div
          aria-live="polite"
          className="min-h-[96px] flex-1 overflow-y-auto rounded-2xl rounded-tl-md bg-foreground/[0.07] px-4 py-3 text-sm leading-relaxed [scrollbar-width:thin] sm:max-h-[132px]"
        >
          {question && (
            <p className="mb-1 truncate text-xs text-muted-foreground">
              You: {question}
            </p>
          )}
          {showDots ? (
            <span className="flex h-5 items-center gap-1.5" aria-label="Alder is thinking">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-foreground/50"
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </span>
          ) : (
            <p>
              {answer || GREETING}
              {phase === "talking" && (
                <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-foreground/70" />
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void ask(chip)}
              className="rounded-full border border-foreground/10 px-3 py-1 text-xs text-foreground/80 transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className="glass flex items-center gap-2 rounded-full py-1 pl-4 pr-1"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Ask Alder about Yash's work..."
            aria-label="Ask Alder a question"
            maxLength={200}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim()}
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-opacity",
              !input.trim() && "opacity-30",
            )}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
        {ALDER_API_URL && (
          <p className="-mt-1 text-center text-[11px] text-muted-foreground">
            Alder is an AI and can make mistakes.
          </p>
        )}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <EmailForm
            isOpen={emailForm.isOpen}
            onClose={() => setEmailForm({ isOpen: false, requestType: "contact" })}
            requestType={emailForm.requestType}
            onSubmit={handleEmailSubmit}
            isLoading={isEmailLoading}
          />,
          document.body,
        )}
    </div>
  );
}
