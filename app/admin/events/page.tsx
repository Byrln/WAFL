"use client";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { HtmlEditor } from "@/components/ui/html-editor";

type EventItem = {
  id: string;
  title: string;
  descriptionHtml: string;
  date: string;
  time: string;
  location: string;
  registrationLink?: string | null;
  featuredImage: string;
  status: string;
};

async function fetchEvents(): Promise<EventItem[]> {
  const res = await fetch("/api/events", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load events");
  return res.json();
}

async function createEvent(payload: Partial<EventItem>): Promise<EventItem> {
  const res = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create event");
  return res.json();
}

async function updateEvent(id: string, payload: Partial<EventItem>): Promise<EventItem> {
  const res = await fetch(`/api/events/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update event");
  return res.json();
}

async function deleteEvent(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete event");
  return res.json();
}

export default function AdminEventsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["events"], queryFn: fetchEvents });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<EventItem | null>(null);
  const [form, setForm] = React.useState<Partial<EventItem>>({
    title: "",
    descriptionHtml: "<p>Event details...</p>",
    time: "",
    location: "",
    featuredImage: "/assets/event1.png",
    status: "upcoming",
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
    mutationFn: (p: Partial<EventItem>) => createEvent({ ...p, date: new Date().toISOString() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      setSheetOpen(false);
      setForm({ title: "", descriptionHtml: "<p>Event details...</p>", time: "", location: "", featuredImage: "/assets/event1.png", status: "upcoming" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<EventItem> }) => updateEvent(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ title: "", descriptionHtml: "<p>Event details...</p>", time: "", location: "", featuredImage: "/assets/event1.png", status: "upcoming" });
    setSheetOpen(true);
  }

  function openEdit(item: EventItem) {
    setEditing(item);
    setForm({
      title: item.title,
      descriptionHtml: item.descriptionHtml,
      time: item.time,
      location: item.location,
      featuredImage: item.featuredImage,
      status: item.status,
      registrationLink: item.registrationLink ?? undefined,
      date: item.date,
    });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Үйл явдлууд</h1>
        <Button onClick={openCreate}>Шинэ</Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Гарчиг</TableHead>
            <TableHead>Огноо</TableHead>
            <TableHead>Цаг</TableHead>
            <TableHead>Байршил</TableHead>
            <TableHead>Төлөв</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((e) => (
            <TableRow key={e.id}>
              <TableCell>{e.title}</TableCell>
              <TableCell>{new Date(e.date).toLocaleDateString()}</TableCell>
              <TableCell>{e.time}</TableCell>
              <TableCell>{e.location}</TableCell>
              <TableCell>{e.status}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(e)}>Засах</Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(e); setDeleteOpen(true); }}>Устгах</Button>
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
            <SheetTitle>{editing ? "Үйл явдал засах" : "Үйл явдал үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="title">Гарчиг</Label>
              <Input id="title" value={form.title ?? ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="descriptionHtml">Тайлбар</Label>
              <HtmlEditor
                value={form.descriptionHtml ?? ""}
                onChange={(html) => setForm((f) => ({ ...f, descriptionHtml: html }))}
                placeholder="Үйл явдлыг тайлбарлана уу..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="date">Огноо</Label>
                <Input id="date" type="date" value={form.date ? new Date(form.date).toISOString().slice(0, 10) : ""} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="time">Цаг</Label>
                <Input id="time" placeholder="жишээ: 10:00 AM" value={form.time ?? ""} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="location">Байршил</Label>
                <Input id="location" value={form.location ?? ""} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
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
                        const url = await uploadImage(file, "events");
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
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="registrationLink">Бүртгэлийн холбоос</Label>
                <Input id="registrationLink" value={form.registrationLink ?? ""} onChange={(e) => setForm((f) => ({ ...f, registrationLink: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="status">Төлөв</Label>
                <Input id="status" placeholder="upcoming|completed|cancelled" value={form.status ?? ""} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} />
              </div>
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
            <SheetTitle>Үйл явдал устгах</SheetTitle>
            <SheetDescription>
              "{editing?.title}"-г устгах уу? Энэ үйлдлийг буцаах боломжгүй.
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