"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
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

async function createNews(payload: Partial<News>): Promise<News> {
  const res = await fetch("/api/news", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Мэдээг үүсгэхэд алдаа гарлаа");
  return res.json();
}

export default function AdminNewsNewPage() {
  const router = useRouter();
  const [form, setForm] = React.useState<Partial<News>>({
    title: "",
    author: "",
    featuredImage: "",
    contentHtml: "<p>Энд агуулгаа бичнэ үү...</p>",
  });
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

  async function onSubmit() {
    if (!form.title || !form.author || !form.featuredImage || !form.contentHtml) {
      alert("Гарчиг, зохиогч, онцлох зураг, агуулга шаардлагатай");
      return;
    }
    try {
      setSaving(true);
      const payload: Partial<News> = {
        ...form,
        date: new Date().toISOString(),
        categories: [],
        featured: false,
      };
      await createNews(payload);
      router.push("/admin/news");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Мэдээ үүсгэх</h1>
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
            <p className="text-xs text-gray-600">Сонгосон зураг: {form.featuredImage}</p>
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
          <Button onClick={onSubmit} disabled={saving}>{saving ? "Үүсгэж байна..." : "Үүсгэх"}</Button>
        </div>
      </div>
    </div>
  );
}