"use client";
import { useEffect, useState } from "react";

type Ticket = { id: string; subject: string; description: string; category: string; priority: string; status: string; summary?: string; sentiment?: string; suggestedReply?: string; response?: string; aiTriageStatus: string };
const transitions: Record<string, string[]> = { OPEN: ["IN_PROGRESS"], IN_PROGRESS: ["OPEN", "RESOLVED"], RESOLVED: ["IN_PROGRESS", "CLOSED"], CLOSED: [] };

export default function TicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState(""); const [ticket, setTicket] = useState<Ticket | null>(null); const [message, setMessage] = useState("");
  useEffect(() => { void params.then(({ id: ticketId }) => { setId(ticketId); void fetch(`/api/v1/tickets/${ticketId}`).then((response) => response.json()).then((result) => setTicket(result.data ?? null)); }); }, [params]);
  async function save(fields: object) { const response = await fetch(`/api/v1/tickets/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) }); const result = await response.json(); if (response.ok) { setTicket(result.data); setMessage("Ticket updated."); } else setMessage(result.error?.message ?? "Update failed."); }
  async function draft() { const response = await fetch(`/api/v1/tickets/${id}/draft-reply`, { method: "POST" }); const result = await response.json(); if (response.ok) setTicket((previous) => previous ? { ...previous, response: result.data.draft } : previous); else setMessage(result.error?.message ?? "Draft failed."); }

  if (!ticket) return <main className="p-8">Loading request…</main>;
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-10"><a href="/admin/tickets">← Tickets</a><h1 className="mt-5 text-3xl font-semibold">{ticket.subject}</h1><p className="mt-4 whitespace-pre-wrap rounded-lg bg-white p-5">{ticket.description}</p>
    <section className="mt-5 rounded-lg border bg-white p-5"><div className="flex justify-between gap-3"><h2 className="font-semibold">AI triage</h2><span className="text-sm text-slate-500">{ticket.aiTriageStatus}</span></div><p className="mt-2">{ticket.summary ?? "Triage pending"} · {ticket.category} · {ticket.priority} · {ticket.sentiment ?? ""}</p><p className="mt-2 text-sm text-slate-600">Suggested reply: {ticket.suggestedReply ?? "Not available"}</p></section>
    <label className="mt-5 block">Status<select value={ticket.status} onChange={(event) => void save({ status: event.target.value })} className="mt-1 block rounded border bg-white p-2"><option value={ticket.status}>{ticket.status}</option>{transitions[ticket.status].map((status) => <option key={status}>{status}</option>)}</select></label>
    <label className="mt-5 block">Response<textarea value={ticket.response ?? ""} onChange={(event) => setTicket({ ...ticket, response: event.target.value })} rows={5} className="mt-1 block w-full rounded border bg-white p-3"/></label>
    <div className="mt-3 flex gap-3"><button onClick={() => void draft()} className="rounded border px-4 py-2">Draft reply with AI</button><button onClick={() => void save({ response: ticket.response })} className="rounded bg-emerald-900 px-4 py-2 text-white">Save response</button></div>{message && <p role="status" className="mt-3 text-sm text-emerald-800">{message}</p>}
  </main>;
}
