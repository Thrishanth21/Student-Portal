"use client";
import { useState } from "react";

export function ChatWidget() {
  const [open, setOpen] = useState(false); const [question, setQuestion] = useState(""); const [answer, setAnswer] = useState("");
  async function ask(event: React.FormEvent) { event.preventDefault(); setAnswer("Thinking…"); try { const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) }); const result = await response.json(); setAnswer(result.data?.answer ?? result.error?.message ?? "The assistant is temporarily unavailable."); } catch { setAnswer("The assistant is temporarily unavailable."); } }
  return <div className="fixed bottom-5 right-5 z-20"><button className="rounded-full bg-emerald-900 px-5 py-3 font-semibold text-white shadow-lg" onClick={() => setOpen(!open)} aria-expanded={open}>Ask Northstar</button>{open && <section className="mb-3 w-[min(22rem,calc(100vw-2rem))] rounded-xl border bg-white p-4 shadow-xl"><h2 className="font-semibold">How can we help?</h2><form className="mt-3 flex gap-2" onSubmit={ask}><label className="sr-only" htmlFor="widget-question">Your question</label><input id="widget-question" className="min-w-0 flex-1 rounded border px-3 py-2" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about campus…"/><button className="rounded bg-emerald-800 px-3 text-white">Ask</button></form>{answer && <p className="mt-3 text-sm leading-6">{answer}</p>}</section>}</div>;
}
