"use client";
import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArticleEditor } from "@/components/article-editor";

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

async function fetchNewsById(id: string): Promise<News> {
  const res = await fetch(`/api/news/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Мэдээг ачаалахад алдаа гарлаа");
  return res.json();
}

async function updateNews(id: string, payload: Partial<News>): Promise<News> {
  const res = await fetch(`/api/news/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Мэдээг засахад алдаа гарлаа");
  return res.json();
}

export default function AdminNewsEditPage() {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) ?? "";
  const [form, setForm] = React.useState<Partial<News>>({
    title: "",
    author: "",
    featuredImage: "",
    contentHtml: "",
  });
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  async function uploadImage(file: File, folder: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) throw new Error("Зураг байрлуулахад алдаа гарлаа");
    const data = await res.json();
    return data.path as string;
  }

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const item = await fetchNewsById(id);
        if (!active) return;
        setForm({
          title: item.title,
          author: item.author,
          featuredImage: item.featuredImage,
          contentHtml: item.contentHtml,
          date: item.date,
        });
      } catch (e) {
        alert((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  async function onSubmit() {
    if (!form.title || !form.author || !form.featuredImage || !form.contentHtml) {
      alert("Гарчиг, зохиогч, онцлох зураг, агуулга шаардлагатай");
      return;
    }
    try {
      setSaving(true);
      await updateNews(id, { ...form });
      router.push("/admin/news");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p>Ачаалж байна...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Мэдээ засах</h1>
        <Button variant="outline" onClick={() => router.push("/admin/news")}>Буцах</Button>
      </div>

      <div className="space-y-4 max-w-3xl">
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
                } catch (err) {
                  alert((err as Error).message);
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
          <Label>Агуулга</Label>
          <ArticleEditor
            embedded
            value={form.contentHtml ?? ""}
            onChange={(html) => setForm((f) => ({ ...f, contentHtml: html }))}
            placeholder="Мэдээний агуулгыг бичнэ үү..."
            onUploadImage={async (file) => {
              const fd = new FormData();
              fd.append("file", file);
              fd.append("folder", "news");
              const res = await fetch("/api/upload", { method: "POST", body: fd });
              if (!res.ok) throw new Error("Зураг байрлуулахад алдаа гарлаа");
              const data = await res.json();
              return data.path as string;
            }}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.push("/admin/news")}>Цуцлах</Button>
          <Button onClick={onSubmit} disabled={saving}>{saving ? "Хадгалж байна..." : "Хадгалах"}</Button>
        </div>
      </div>
    </div>
  );
}