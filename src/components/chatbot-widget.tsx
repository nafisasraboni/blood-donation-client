"use client";

import { useState } from "react";
import { apiJson } from "@/lib/api";
import { MessageCircle } from "lucide-react";

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await apiJson<{ data: { reply: string } }>("/api/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      setMessages((m) => [...m, { role: "bot", text: data.data.reply }]);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Sorry, I am having trouble answering right now." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700"
        aria-label="Blood donation assistant"
      >
        <MessageCircle size={24} />
      </button>
      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[28rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center gap-2 bg-red-600 px-4 py-3 text-white">
            <MessageCircle size={18} />
            <span className="text-sm font-semibold">Blood Donation Assistant</span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="text-sm text-slate-500">
                Ask me anything about blood donation — eligibility, preparation, the donation process, or aftercare.
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                <div
                  className={`inline-block max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    m.role === "user" ? "bg-red-600 text-white" : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs text-slate-400">Typing…</p>}
          </div>
          <div className="flex gap-2 border-t border-slate-200 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a question…"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button onClick={send} disabled={busy} className="rounded-lg bg-red-600 px-3 text-white hover:bg-red-700 disabled:opacity-50">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
