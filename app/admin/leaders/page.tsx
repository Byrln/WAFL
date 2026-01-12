"use client";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type Leader = {
  id: string;
  name: string;
  role: string;
  description: string;
  image: string;
  country?: string | null;
};

async function fetchLeaders(): Promise<Leader[]> {
  const res = await fetch("/api/leaders", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load leaders");
  return res.json();
}

async function createLeader(payload: Partial<Leader>): Promise<Leader> {
  const res = await fetch("/api/leaders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create leader");
  return res.json();
}

async function updateLeader(id: string, payload: Partial<Leader>): Promise<Leader> {
  const res = await fetch(`/api/leaders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update leader");
  return res.json();
}

async function deleteLeader(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/leaders/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete leader");
  return res.json();
}

export default function AdminLeadersPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["leaders"], queryFn: fetchLeaders });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Leader | null>(null);
  const [form, setForm] = React.useState<Partial<Leader>>({
    name: "",
    role: "",
    description: "",
    image: "/assets/speakers/speaker1.png",
    country: "",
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
    mutationFn: (p: Partial<Leader>) => createLeader(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leaders"] });
      setSheetOpen(false);
      setForm({ name: "", role: "", description: "", image: "/assets/speakers/speaker1.png", country: "" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Leader> }) => updateLeader(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leaders"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLeader(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leaders"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ name: "", role: "", description: "", image: "/assets/speakers/speaker1.png", country: "" });
    setSheetOpen(true);
  }

  function openEdit(item: Leader) {
    setEditing(item);
    setForm({
      name: item.name,
      role: item.role,
      description: item.description,
      image: item.image,
      country: item.country ?? "",
    });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Удирдагчид</h1>
        <Button onClick={openCreate}>Шинэ</Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Нэр</TableHead>
            <TableHead>Албан тушаал</TableHead>
            <TableHead>Улс</TableHead>
            <TableHead>Зураг</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((l) => (
            <TableRow key={l.id}>
              <TableCell>{l.name}</TableCell>
              <TableCell>{l.role}</TableCell>
              <TableCell>{l.country ?? ""}</TableCell>
              <TableCell>{l.image}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(l)}>Засах</Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(l); setDeleteOpen(true); }}>Устгах</Button>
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
            <SheetTitle>{editing ? "Удирдагч засах" : "Удирдагч үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="name">Нэр</Label>
              <Input id="name" value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="role">Албан тушаал</Label>
              <Input id="role" value={form.role ?? ""} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="country">Улс</Label>
              <Input id="country" value={form.country ?? ""} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Зураг</Label>
              <div className="flex items-center gap-3">
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const url = await uploadImage(file, "leaders");
                      setForm((f) => ({ ...f, image: url }));
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
                {uploading && <span className="text-sm text-gray-600">Байрлууж байна...</span>}
              </div>
              {form.image ? (
                <p className="text-xs text-gray-600">Одоогийн зураг: {form.image}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="description">Тайлбар</Label>
              <Input id="description" value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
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
            <SheetTitle>Удирдагч устгах</SheetTitle>
            <SheetDescription>
              "{editing?.name}"-г устгах уу? Энэ үйлдлийг буцаах боломжгүй.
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