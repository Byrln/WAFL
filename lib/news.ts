import path from "path";
import fs from "fs/promises";
import { NewsItem } from "./types";

const dataFile = path.join(process.cwd(), "data", "news.json");

async function ensureDataFile() {
  try {
    await fs.access(dataFile);
  } catch {
    const dir = path.dirname(dataFile);
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch {}
    await fs.writeFile(dataFile, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function readNews(): Promise<NewsItem[]> {
  await ensureDataFile();
  const content = await fs.readFile(dataFile, "utf-8");
  const items = JSON.parse(content) as NewsItem[];
  // sort by date desc
  return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function writeNews(items: NewsItem[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(dataFile, JSON.stringify(items, null, 2), "utf-8");
}

export async function getNewsById(id: string): Promise<NewsItem | undefined> {
  const items = await readNews();
  return items.find((n) => n.id === id);
}

export async function addNews(item: NewsItem): Promise<NewsItem> {
  const items = await readNews();
  items.push(item);
  await writeNews(items);
  return item;
}

export async function updateNews(id: string, patch: Partial<NewsItem>): Promise<NewsItem | null> {
  const items = await readNews();
  const idx = items.findIndex((n) => n.id === id);
  if (idx === -1) return null;
  const updated: NewsItem = { ...items[idx], ...patch, id };
  items[idx] = updated;
  await writeNews(items);
  return updated;
}

export async function deleteNews(id: string): Promise<boolean> {
  const items = await readNews();
  const filtered = items.filter((n) => n.id !== id);
  const changed = filtered.length !== items.length;
  if (changed) await writeNews(filtered);
  return changed;
}