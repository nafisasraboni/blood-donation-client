"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS } from "@/lib/geo-data";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Select } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    bloodGroup: "",
    district: "",
    upazila: "",
    password: "",
    confirm: "",
  });
  const [avatar, setAvatar] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!data?.success) throw new Error("Avatar upload failed");
      setAvatar(data.data.url);
    } catch {
      setError("Avatar upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      await signUp({
        name: form.name,
        email: form.email,
        password: form.password,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
        avatar,
      });
      await refresh();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Create a donor account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" />
            </div>
            <div>
              <Label>Email</Label>
              <Input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label>Avatar</Label>
              <Input type="file" accept="image/*" onChange={handleAvatar} disabled={uploading} />
              {uploading && <p className="mt-1 text-xs text-slate-500">Uploading avatar…</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Blood group</Label>
                <Select required value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>District</Label>
                <Select required value={form.district} onChange={(e) => { set("district", e.target.value); set("upazila", ""); }}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Upazila</Label>
              <Select required value={form.upazila} onChange={(e) => set("upazila", e.target.value)} disabled={!form.district}>
                <option value="">Select upazila</option>
                {form.district &&
                  (UPAZILAS[DISTRICTS.find((d) => d.name === form.district)?.id || ""] || []).map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Password</Label>
                <Input required type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="••••••••" />
              </div>
              <div>
                <Label>Confirm password</Label>
                <Input required type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="••••••••" />
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy || uploading}>
              {busy ? "Creating account…" : "Register"}
            </Button>
            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-red-600 hover:underline">
                Login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
