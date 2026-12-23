"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { apiJson } from "@/lib/api";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

const SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare before donating?",
  "What should I do after donating?",
];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, open]);

  const send = async (suggestion?: string) => {
    const text = (suggestion ?? input).trim();
    if (!text || busy) return;

    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await apiJson<{ data: { reply: string } }>("/api/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      setMessages((current) => [...current, { role: "bot", text: data.data.reply }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "bot",
          text:
            error instanceof Error && error.message
              ? error.message
              : "Sorry, the assistant is having trouble answering right now.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/25 transition-transform hover:scale-105 hover:bg-red-700"
        aria-label={open ? "Close blood donation assistant" : "Open blood donation assistant"}
        aria-expanded={open}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {open && (
        <div
          className="fixed bottom-24 right-5 z-50 flex h-[28rem] max-h-[calc(100vh-7rem)] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          role="dialog"
          aria-label="Blood donation assistant"
        >
          <div className="flex items-center gap-2 bg-red-600 px-4 py-3 text-white">
            <MessageCircle size={18} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Blood Donation Assistant</p>
              <p className="text-[11px] text-red-100">Powered by DeepSeek</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="cursor-pointer rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm leading-6 text-slate-600">
                  Ask me anything about blood donation — eligibility, preparation, the donation process, or aftercare.
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="cursor-pointer rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={message.role === "user" ? "text-right" : "text-left"}>
                <div
                  className={`inline-block max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-red-600 text-white"
                      : "rounded-bl-sm border border-slate-200 bg-white text-slate-800 shadow-sm"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {busy && <p className="text-xs text-slate-400">Typing…</p>}
            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send();
                  }
                }}
                maxLength={1000}
                placeholder="Type a question…"
                aria-label="Message the assistant"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                type="button"
                onClick={() => send()}
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-red-600 px-3 text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-4 text-slate-400">
              General information only — consult a healthcare professional for personal medical advice.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
