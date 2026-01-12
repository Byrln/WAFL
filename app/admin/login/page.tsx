"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Нэвтрэхэд алдаа гарлаа");
      } else {
        const next = new URLSearchParams(window.location.search).get("next") || "/admin";
        window.location.href = next;
      }
    } catch {
      setError("Сүлжээний алдаа");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <div className="flex flex-col gap-6">
          <Card className="overflow-hidden p-0">
            <CardContent className="grid p-0 md:grid-cols-2">
              <form className="p-6 md:p-8" onSubmit={handleSubmit}>
                <FieldGroup>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <h1 className="text-2xl font-bold">Админ хандалт</h1>
                    <p className="text-muted-foreground text-balance">Үргэлжлэхийн тулд админ нууц үгээ оруулна уу</p>
                  </div>
                  <Field>
                    <FieldLabel htmlFor="password">Нууц үг</FieldLabel>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Field>
                  {error && <div className="text-red-600 text-sm">{error}</div>}
                  <Field>
                    <Button type="submit" disabled={loading}>{loading ? "Нэвтэрч байна…" : "Нэвтрэх"}</Button>
                  </Field>
                </FieldGroup>
              </form>
              <div className="bg-muted relative hidden md:block">
                <img
                  src="/placeholder.svg"
                  alt="Зураг"
                  className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                />
              </div>
            </CardContent>
          </Card>
          <FieldDescription className="px-6 text-center">
            Анхдагч нууц үг "walf-admin" (ADMIN_SECRET тохируулгаар өөрчилнө).
          </FieldDescription>
        </div>
      </div>
    </div>
  );
}