"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { HtmlEditor } from "@/components/ui/html-editor";

type News = {
  id: string;
  title: string;
  author: string;
  date: string;
  featuredImage: string;
  categories: string[];
  featured: boolean;
  contentHtml: string;
};

async function fetchNews(): Promise<News[]> {
  const res = await fetch("/api/news", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load news");
  return res.json();
}

async function createNews(payload: Partial<News>): Promise<News> {
  const res = await fetch("/api/news", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create news");
  return res.json();
}

async function updateNews(id: string, payload: Partial<News>): Promise<News> {
  const res = await fetch(`/api/news/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update news");
  return res.json();
}

async function deleteNews(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/news/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete news");
  return res.json();
}

export default function AdminNewsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["news"], queryFn: fetchNews });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<News | null>(null);
  const [form, setForm] = React.useState<Partial<News>>({
    title: "",
    author: "",
    featuredImage: "/assets/news1.png",
    contentHtml: "<p>Write content...</p>",
  });
  const [uploading, setUploading] = React.useState(false);

  async function uploadImage(file: File, folder: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) throw new Error("Зураг байрлуулахад алдаа гарлаа");
    const data = await res.json();
    return data.path as string;
  }

  const createMutation = useMutation({
    mutationFn: (p: Partial<News>) => createNews({ ...p, date: new Date().toISOString(), categories: [], featured: false }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["news"] });
      setSheetOpen(false);
      setForm({ title: "", author: "", featuredImage: "/assets/news1.png", contentHtml: "<p>Write content...</p>" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<News> }) => updateNews(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["news"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteNews(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["news"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ title: "", author: "", featuredImage: "/assets/news1.png", contentHtml: "<p>Write content...</p>" });
    setSheetOpen(true);
  }

  function openEdit(item: News) {
    setEditing(item);
    setForm({
      title: item.title,
      author: item.author,
      featuredImage: item.featuredImage,
      contentHtml: item.contentHtml,
      date: item.date,
    });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Мэдээ</h1>
        <Button onClick={() => (window.location.href = "/admin/news/new")}>Шинэ</Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Гарчиг</TableHead>
            <TableHead>Зохиогч</TableHead>
            <TableHead>Огноо</TableHead>
            <TableHead>Онцлох</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((n) => (
            <TableRow key={n.id}>
              <TableCell>{n.title}</TableCell>
              <TableCell>{n.author}</TableCell>
              <TableCell>{new Date(n.date).toLocaleDateString()}</TableCell>
              <TableCell>{n.featured ? "Тийм" : "Үгүй"}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => (window.location.href = `/admin/news/${n.id}/edit`)}
                  >
                    Засах
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(n); setDeleteOpen(true); }}>Устгах</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Create/Edit Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{editing ? "Мэдээ засах" : "Мэдээ үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="title">Гарчиг</Label>
              <Input id="title" value={form.title ?? ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="author">Зохиогч</Label>
              <Input id="author" value={form.author ?? ""} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="featuredImage">Онцлох зураг</Label>
              <div className="flex items-center gap-3">
                <input
                  id="featuredImage"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const url = await uploadImage(file, "news");
                      setForm((f) => ({ ...f, featuredImage: url }));
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
                {uploading && <span className="text-sm text-gray-600">Байрлууж байна...</span>}
              </div>
              {form.featuredImage ? (
                <p className="text-xs text-gray-600">Одоогийн зураг: {form.featuredImage}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="contentHtml">Агуулга</Label>
              <HtmlEditor
                value={form.contentHtml ?? ""}
                onChange={(html) => setForm((f) => ({ ...f, contentHtml: html }))}
                placeholder="Мэдээний агуулгыг бичнэ үү..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSheetOpen(false)}>Цуцлах</Button>
              {editing ? (
                <Button onClick={() => updateMutation.mutate({ id: editing.id, payload: { ...form } })} disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Хадгалж байна..." : "Хадгалах"}
                </Button>
              ) : (
                <Button onClick={() => createMutation.mutate(form)} disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Үүсгэж байна..." : "Үүсгэх"}
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <Sheet open={deleteOpen} onOpenChange={setDeleteOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Мэдээ устгах</SheetTitle>
            <SheetDescription>
              "{editing?.title}" мэдээг устгах уу? Энэ үйлдлийг буцаах боломжгүй.
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Цуцлах</Button>
            <Button variant="destructive" onClick={() => editing && deleteMutation.mutate(editing.id)} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Устгаж байна..." : "Устгах"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}