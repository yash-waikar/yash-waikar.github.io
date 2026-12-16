// Everything Alder knows comes from what is already on the site. For now the
// answers are scripted; a real model can replace `answerFor` later and read
// the same facts.

export type AlderAnswer = {
  text: string;
  intent?: "resume" | "contact";
  happy?: boolean;
};

export const GREETING =
  "Hi, I'm Alder, Yash's assistant. Ask me about his work, projects, or paper.";

export const SUGGESTIONS = [
  "What does Yash do?",
  "Tell me about his projects",
  "What's his paper about?",
  "What tech does he use?",
  "Send me his resume",
];

const EMAIL = "yashpwaikar@gmail.com";

export const FALLBACK = `I'm not sure about that one. I can tell you about Yash's experience, projects, paper, education, or skills. For anything else, email him at ${EMAIL}.`;

export function detectEmailIntent(input: string): "resume" | "contact" | null {
  const q = input.toLowerCase();
  if (
    (q.includes("resume") || /\bcv\b/.test(q)) &&
    (q.includes("email") || q.includes("send") || q.includes("share"))
  ) {
    return "resume";
  }
  if (
    q.includes("email me") ||
    q.includes("send me") ||
    q.includes("contact me") ||
    (q.includes("contact") && (q.includes("email") || q.includes("send"))) ||
    q.includes("get in touch") ||
    q.includes("reach out")
  ) {
    return "contact";
  }
  return null;
}

const has = (q: string, words: string[]) => words.some((w) => q.includes(w));

export function answerFor(raw: string): AlderAnswer {
  const q = raw.toLowerCase();

  const intent = detectEmailIntent(q);
  if (intent === "resume") {
    return {
      text: "Happy to help. I've opened a quick form, and Yash will send his resume to your email.",
      intent,
    };
  }
  if (intent === "contact") {
    return {
      text: "Of course. I've opened a short form so you can send Yash a message directly.",
      intent,
    };
  }

  if (/^(hi|hello|hey|yo|sup)\b/.test(q) || has(q, ["thank", "thanks"])) {
    return {
      text: "Hi! Happy to help. You can ask me about Yash's experience, projects, paper, or skills.",
      happy: true,
    };
  }

  if (has(q, ["bridgeai", "bridge ai"])) {
    return {
      text: "BridgeAI is a shared workspace for client and vendor collaboration, with AI-powered Q&A over your contracts. It's built with Next.js, Supabase, the Claude API, and pgvector, and it's live to try.",
    };
  }
  if (has(q, ["ticket", "toast", "parking", "citation"])) {
    return {
      text: "Ticket Toast reads parking citations with OCR and auto-fills the appeal forms for you. It's built with Next.js and Gemini AI, and the code is on GitHub.",
    };
  }
  if (has(q, ["cafe", "café", "mcp"])) {
    return {
      text: "Agent Café is a hosted MCP server that gives a stuck AI agent the best matches from solved problems. You can try it from the View live button on its project card.",
    };
  }

  if (has(q, ["paper", "publication", "research", "ssrn", "preprint", "handoff", "published"])) {
    return {
      text: "His preprint is \"Governing the Handoff: Responsibility Attribution in Enterprise Multi-Agent AI Systems\", on SSRN since October 9, 2026. I only know the title, so see the Publication tile to read it.",
    };
  }

  if (has(q, ["amazon", "salesforce", "pilot", "agentic", "facilitation", "workshop"])) {
    return {
      text: "Since April 2026 Yash has been an AI Training & Facilitation Specialist at Ampcus. He was selected for an Agentic AI pilot with Amazon and Salesforce, helping 9+ small business clients through consulting and workshops.",
    };
  }

  if (has(q, ["project", "built", "build", "made", "portfolio", "work on"])) {
    return {
      text: "Yash has three projects up: BridgeAI (AI Q&A over contracts), Ticket Toast (auto-fills parking appeal forms), and Agent Café (an MCP server for stuck AI agents). Ask about any of them.",
    };
  }

  if (has(q, ["education", "study", "studied", "school", "degree", "college", "university", "gmu", "mason", "nova"])) {
    return {
      text: "Yash has a B.S. in Computer Science from George Mason University (December 2024) and an A.S. in Computer Science from NOVA Community College (May 2022).",
    };
  }

  if (has(q, ["skill", "tech", "stack", "language", "framework", "tools", "technolog", "react", "python", "typescript"])) {
    return {
      text: "Yash's skills include TypeScript, JavaScript, Python, React, Next.js, Node.js, Tailwind CSS, and SQL. He also works with Zustand, React Query, Git, Docker, CI/CD, REST APIs, Figma, and AI automation.",
    };
  }

  if (has(q, ["experience", "job", "career", "role", "ampcus", "intern", "employ", "company", "current"])) {
    return {
      text: "Yash is a Software Engineer at Ampcus Inc., building AI and frontend features for SaaS apps with human-in-the-loop workflows. Since April 2026 he also trains small businesses on agentic AI.",
    };
  }

  if (has(q, ["where", "location", "live", "based", "from"])) {
    return { text: "Yash is based in Northern Virginia." };
  }

  if (has(q, ["music", "hobby", "hobbies", "fun", "outside"])) {
    return { text: "Outside of work, Yash enjoys composing music.", happy: true };
  }

  if (has(q, ["who", "about", "yash", "do you do", "does he do", "does yash do", "introduce"])) {
    return {
      text: "Yash Waikar is a software engineer from Northern Virginia who builds production AI systems with humans in the loop. He cares about making AI transparent, explainable, and auditable.",
    };
  }

  return { text: FALLBACK };
}
