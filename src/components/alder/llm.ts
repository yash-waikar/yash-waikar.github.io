// Set the Worker's address here (or in REACT_APP_ALDER_API_URL when building).
// While it is empty, Alder uses her scripted answers instead of the AI.
export const ALDER_API_URL = process.env.REACT_APP_ALDER_API_URL || "";

export type ChatMessage = { role: "user" | "assistant"; content: string };

// Reads the Worker's server-sent events and calls onToken for each piece of text.
export async function streamAnswer(
  messages: ChatMessage[],
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(ALDER_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Alder API ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newline = buffer.indexOf("\n");
    while (newline >= 0) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
      if (!line.startsWith("data:")) continue;

      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const parsed = JSON.parse(data);
        const token: unknown =
          parsed.response ?? parsed.choices?.[0]?.delta?.content ?? "";
        if (typeof token === "string" && token) onToken(token);
      } catch {
        // ignore a partial or non-JSON line
      }
    }
  }
}
