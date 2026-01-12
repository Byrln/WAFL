"use client";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type RecordItem = {
  id: string;
  athleteName: string;
  country: string;
  category: string;
  gender: string;
  weightLifted: number;
  date: string;
  competition: string;
  isWorldRecord: boolean;
  isFederationRecord: boolean;
};

async function fetchRecords(): Promise<RecordItem[]> {
  const res = await fetch("/api/records", { cache: "no-store" });
  if (!res.ok) throw new Error("Бүртгэлүүдийг ачааллахад алдаа гарлаа");
  return res.json();
}

async function createRecord(payload: Partial<RecordItem>): Promise<RecordItem> {
  const res = await fetch("/api/records", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Бүртгэл үүсгэхэд алдаа гарлаа");
  return res.json();
}

async function updateRecord(id: string, payload: Partial<RecordItem>): Promise<RecordItem> {
  const res = await fetch(`/api/records/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Бүртгэлийг шинэчлэхэд алдаа гарлаа");
  return res.json();
}

async function deleteRecord(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Бүртгэлийг устгахад алдаа гарлаа");
  return res.json();
}

export default function AdminRecordsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["records"], queryFn: fetchRecords });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<RecordItem | null>(null);
  const [form, setForm] = React.useState<Partial<RecordItem>>({
    athleteName: "",
    country: "",
    category: "",
    gender: "",
    weightLifted: 0,
    competition: "",
    isWorldRecord: false,
    isFederationRecord: false,
  });

  const createMutation = useMutation({
    mutationFn: (p: Partial<RecordItem>) => createRecord({ ...p, date: new Date().toISOString() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["records"] });
      setSheetOpen(false);
      setForm({ athleteName: "", country: "", category: "", gender: "", weightLifted: 0, competition: "", isWorldRecord: false, isFederationRecord: false });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RecordItem> }) => updateRecord(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["records"] });
      setSheetOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["records"] });
      setDeleteOpen(false);
      setEditing(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm({ athleteName: "", country: "", category: "", gender: "", weightLifted: 0, competition: "", isWorldRecord: false, isFederationRecord: false });
    setSheetOpen(true);
  }

  function openEdit(item: RecordItem) {
    setEditing(item);
    setForm({
      athleteName: item.athleteName,
      country: item.country,
      category: item.category,
      gender: item.gender,
      weightLifted: item.weightLifted,
      competition: item.competition,
      isWorldRecord: item.isWorldRecord,
      isFederationRecord: item.isFederationRecord,
      date: item.date,
    });
    setSheetOpen(true);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Админ: Бүртгэлүүд</h1>
        <Button onClick={openCreate}>Шинэ</Button>
      </div>

      {isLoading && <p>Ачаалж байна...</p>}
      {error && <p className="text-red-600">{(error as Error).message}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Тамирчин</TableHead>
            <TableHead>Улс</TableHead>
            <TableHead>Төрөл</TableHead>
            <TableHead>Хүйс</TableHead>
            <TableHead>Жин</TableHead>
            <TableHead>Тэмцээн</TableHead>
            <TableHead>Огноо</TableHead>
            <TableHead>Тэмдэглэгээ</TableHead>
            <TableHead>Үйлдлүүд</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((r) => (
            <TableRow key={r.id}>
              <TableCell>{r.athleteName}</TableCell>
              <TableCell>{r.country}</TableCell>
              <TableCell>{r.category}</TableCell>
              <TableCell>{r.gender}</TableCell>
              <TableCell>{r.weightLifted}</TableCell>
              <TableCell>{r.competition}</TableCell>
              <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
              <TableCell>
                <div className="text-xs">
                  {r.isWorldRecord ? "World" : ""} {r.isFederationRecord ? "Fed" : ""}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(r)}>Засах</Button>
                  <Button variant="destructive" size="sm" onClick={() => { setEditing(r); setDeleteOpen(true); }}>Устгах</Button>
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
            <SheetTitle>{editing ? "Бүртгэл засах" : "Бүртгэл үүсгэх"}</SheetTitle>
            <SheetDescription>Мэдээллийг бөглөж, хадгална уу.</SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-3">
            <div>
              <Label htmlFor="athleteName">Тамирчны нэр</Label>
              <Input id="athleteName" value={form.athleteName ?? ""} onChange={(e) => setForm((f) => ({ ...f, athleteName: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="country">Улс</Label>
                <Input id="country" value={form.country ?? ""} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="category">Төрөл</Label>
                <Input id="category" value={form.category ?? ""} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="gender">Хүйс</Label>
                <Input id="gender" value={form.gender ?? ""} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="weightLifted">Өргөсөн жин (кг)</Label>
                <Input id="weightLifted" type="number" value={form.weightLifted ?? 0} onChange={(e) => setForm((f) => ({ ...f, weightLifted: parseFloat(e.target.value || "0") }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="competition">Тэмцээн</Label>
                <Input id="competition" value={form.competition ?? ""} onChange={(e) => setForm((f) => ({ ...f, competition: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="date">Огноо</Label>
                <Input id="date" type="date" value={form.date ? new Date(form.date).toISOString().slice(0, 10) : ""} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={!!form.isWorldRecord} onCheckedChange={(v) => setForm((f) => ({ ...f, isWorldRecord: !!v }))} />
                <span>Дэлхийн рекорд</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={!!form.isFederationRecord} onCheckedChange={(v) => setForm((f) => ({ ...f, isFederationRecord: !!v }))} />
                <span>Холбооны рекорд</span>
              </label>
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
            <SheetTitle>Бүртгэл устгах</SheetTitle>
            <SheetDescription>
              "{editing?.athleteName}" бүртгэлийг устгах уу? Энэ үйлдлийг буцаах боломжгүй.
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