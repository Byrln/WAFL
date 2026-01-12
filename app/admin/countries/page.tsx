"use client";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type Country = {
  id: string;
  name: string;
  flag: string;
  order: number;
};

async function fetchCountries(): Promise<Country[]> {
  const res = await fetch("/api/countries", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load countries");
  return res.json();
}

async function createCountry(payload: Partial<Country>): Promise<Country> {
  const res = await fetch("/api/countries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create country");
  return res.json();
}

async function updateCountry(id: string, payload: Partial<Country>): Promise<Country> {
  const res = await fetch(`/api/countries/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update country");
  return res.json();
}

async function deleteCountry(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/countries/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete country");
  return res.json();
}

export default function AdminCountriesPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["countries"], queryFn: fetchCountries });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Country | null>(null);
  const [form, setForm] = React.useState<Partial<Country>>({ name: "", flag: "/assets/flags/Japan.svg", order: 0 });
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
    mutationFn: (p: Partial<Country>) => createCountry(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["countries"] });
      setSheetOpen(false);
      setForm({ name: "", flag: "/assets/flags/Japan.svg", order: 0 });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Country> }) => updateCountry(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["countries"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCountry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["countries"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ name: "", flag: "/assets/flags/Japan.svg", order: 0 });
    setSheetOpen(true);
  }

  function openEdit(item: Country) {
    setEditing(item);
    setForm({ name: item.name, flag: item.flag, order: item.order });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Улсууд</h1>
        <Button onClick={openCreate}>Шинэ</Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Нэр</TableHead>
            <TableHead>Туг</TableHead>
            <TableHead>Дараалал</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((c) => (
            <TableRow key={c.id}>
              <TableCell>{c.name}</TableCell>
              <TableCell>{c.flag}</TableCell>
              <TableCell>{c.order}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>Засах</Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(c); setDeleteOpen(true); }}>Устгах</Button>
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
            <SheetTitle>{editing ? "Улс засах" : "Улс үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="name">Нэр</Label>
              <Input id="name" value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="flag">Тугны зураг</Label>
              <div className="flex items-center gap-3">
                <input
                  id="flag"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const url = await uploadImage(file, "flags");
                      setForm((f) => ({ ...f, flag: url }));
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
                {uploading && <span className="text-sm text-gray-600">Байрлууж байна...</span>}
              </div>
              {form.flag ? (
                <p className="text-xs text-gray-600">Одоогийн зураг: {form.flag}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="order">Дараалал</Label>
              <Input id="order" type="number" value={Number(form.order ?? 0)} onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))} />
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
            <SheetTitle>Улс устгах</SheetTitle>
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