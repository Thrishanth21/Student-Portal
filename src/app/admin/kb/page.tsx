"use client";
import { useEffect, useState } from "react";

type Entry = { id: string; title: string; content: string; category: string; published: boolean };

export default function KnowledgePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [message, setMessage] = useState("");
  function load() { return fetch("/api/v1/admin/kb").then((response) => response.json()).then((data) => setEntries(data.data ?? [])); }
  useEffect(() => { void fetch("/api/v1/admin/kb").then((response) => response.json()).then((data) => setEntries(data.data ?? [])); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); const policyText = String(fields.get("policyText") ?? "");
    const body = editing ? { title: fields.get("title"), content: fields.get("content"), category: fields.get("category"), published: fields.get("published") === "on" } : policyText ? { policyText } : { title: fields.get("title"), content: fields.get("content"), category: fields.get("category") };
    const url = editing ? `/api/v1/admin/kb/${editing.id}` : "/api/v1/admin/kb";
    const response = await fetch(url, { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const result = await response.json();
    setMessage(response.ok ? "Knowledge base updated." : (result.error?.message ?? "Unable to save."));
    if (response.ok) { form.reset(); setEditing(null); await load(); }
  }
  async function remove(id: string) { await fetch(`/api/v1/admin/kb/${id}`, { method: "DELETE" }); await load(); }

  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-10"><a href="/admin">← Dashboard</a><h1 className="mt-5 text-3xl font-semibold">Knowledge base</h1>
    <form key={editing?.id ?? "create"} onSubmit={submit} className="mt-6 grid gap-3 rounded-xl border bg-white p-5"><h2 className="font-semibold">{editing ? "Edit entry" : "Add an entry or generate FAQs from policy text"}</h2>
      <label>Title<input name="title" required={Boolean(editing)} defaultValue={editing?.title ?? ""} className="mt-1 block w-full rounded border p-2"/></label>
      <label>Answer/content<textarea name="content" rows={3} required={Boolean(editing)} defaultValue={editing?.content ?? ""} className="mt-1 block w-full rounded border p-2"/></label>
      <label>Category<input name="category" required={Boolean(editing)} defaultValue={editing?.category ?? ""} className="mt-1 block w-full rounded border p-2"/></label>
      {editing ? <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={editing.published}/> Published</label> : <><p className="text-center text-xs text-slate-500">or paste policy text for Gemini FAQ generation</p><label>Policy text<textarea name="policyText" rows={5} className="mt-1 block w-full rounded border p-2"/></label></>}
      <div className="flex gap-3"><button className="rounded bg-emerald-900 px-4 py-2 text-white">{editing ? "Save changes" : "Save / generate FAQs"}</button>{editing && <button type="button" onClick={() => setEditing(null)} className="rounded border px-4 py-2">Cancel</button>}</div>{message && <p role="status">{message}</p>}
    </form>
    <div className="mt-6 space-y-3">{entries.map((entry) => <article key={entry.id} className="flex justify-between gap-5 rounded-lg border bg-white p-4"><div><strong>{entry.title}</strong><p className="mt-1 text-sm text-slate-600">{entry.category} · {entry.published ? "Published" : "Draft"}</p><p className="mt-2 text-sm">{entry.content}</p></div><div className="flex shrink-0 gap-3"><button className="text-emerald-800" onClick={() => setEditing(entry)}>Edit</button><button className="text-red-700" onClick={() => void remove(entry.id)}>Delete</button></div></article>)}</div>
  </main>;
}
