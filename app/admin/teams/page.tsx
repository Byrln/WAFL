"use client";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type Team = {
  id: string;
  name: string;
  country: string;
  image: string;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
};

async function fetchTeams(): Promise<Team[]> {
  const res = await fetch("/api/teams", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load teams");
  return res.json();
}

async function createTeam(payload: Partial<Team>): Promise<Team> {
  const res = await fetch("/api/teams", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create team");
  return res.json();
}

async function updateTeam(id: string, payload: Partial<Team>): Promise<Team> {
  const res = await fetch(`/api/teams/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update team");
  return res.json();
}

async function deleteTeam(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/teams/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete team");
  return res.json();
}

export default function AdminTeamsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["teams"], queryFn: fetchTeams });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Team | null>(null);
  const [form, setForm] = React.useState<Partial<Team>>({
    name: "",
    country: "",
    image: "/assets/teams/China.png",
    facebookUrl: "",
    instagramUrl: "",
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
    mutationFn: (p: Partial<Team>) => createTeam(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teams"] });
      setSheetOpen(false);
      setForm({ name: "", country: "", image: "/assets/teams/China.png", facebookUrl: "", instagramUrl: "" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Team> }) => updateTeam(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teams"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTeam(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teams"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ name: "", country: "", image: "/assets/teams/China.png", facebookUrl: "", instagramUrl: "" });
    setSheetOpen(true);
  }

  function openEdit(item: Team) {
    setEditing(item);
    setForm({
      name: item.name,
      country: item.country,
      image: item.image,
      facebookUrl: item.facebookUrl ?? "",
      instagramUrl: item.instagramUrl ?? "",
    });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Багууд</h1>
        <Button onClick={openCreate}>Шинэ</Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Нэр</TableHead>
            <TableHead>Улс</TableHead>
            <TableHead>Зураг</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((t) => (
            <TableRow key={t.id}>
              <TableCell>{t.name}</TableCell>
              <TableCell>{t.country}</TableCell>
              <TableCell>{t.image}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(t)}>Засах</Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(t); setDeleteOpen(true); }}>Устгах</Button>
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
            <SheetTitle>{editing ? "Баг засах" : "Баг үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="name">Нэр</Label>
              <Input id="name" value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="country">Улс/Баг</Label>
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
                      const url = await uploadImage(file, "teams");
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="facebookUrl">Facebook холбоос</Label>
                <Input id="facebookUrl" value={form.facebookUrl ?? ""} onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="instagramUrl">Instagram холбоос</Label>
                <Input id="instagramUrl" value={form.instagramUrl ?? ""} onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))} />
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
            <SheetTitle>Баг устгах</SheetTitle>
            <SheetDescription>
              "{editing?.name}" багийг устгах уу? Энэ үйлдлийг буцаах боломжгүй.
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