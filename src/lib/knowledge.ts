import { prisma } from "@/lib/prisma";

export async function searchKnowledge(query: string, limit = 6) {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 2);
  const rows = await prisma.knowledgeBaseEntry.findMany({ where: { published: true }, take: 300, orderBy: { updatedAt: "desc" } });
  return rows.map((entry) => {
    const haystack = `${entry.title} ${entry.content} ${entry.category} ${entry.tags.join(" ")}`.toLowerCase();
    const score = terms.reduce((total, term) => total + (entry.title.toLowerCase().includes(term) ? 4 : 0) + (entry.category.toLowerCase().includes(term) ? 2 : 0) + (haystack.includes(term) ? 1 : 0), 0);
    return { entry, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((item) => item.entry);
}
