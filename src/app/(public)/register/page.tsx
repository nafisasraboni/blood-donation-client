"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { signUp } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { uploadAvatarToImgbb } from "@/lib/imgbb";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/geo-data";
import { getUpazilaOptions } from "@/lib/geo";
import { Avatar, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Select } from "@/components/ui";

interface RegisterForm {
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  password: string;
  confirm: string;
}

const INITIAL_FORM: RegisterForm = {
  name: "",
  email: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  password: "",
  confirm: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [form, setForm] = useState<RegisterForm>(INITIAL_FORM);
  const [avatar, setAvatar] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const setField = <K extends keyof RegisterForm>(field: K, value: RegisterForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const url = await uploadAvatarToImgbb(file);
      setAvatar(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Avatar upload failed");
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await signUp({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
        avatar,
      });
      await refresh();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setBusy(false);
    }
  };

  const upazilaOptions = getUpazilaOptions(form.district);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <Card>
        <CardHeader className="pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Join LifeDrop</p>
          <CardTitle className="mt-1 text-2xl">Create a donor account</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            Register once to request blood, respond to requests, and become part of the donor network.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="register-name">Name</Label>
                <Input
                  id="register-name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div>
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  required
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="register-avatar">Avatar</Label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Avatar src={avatar} name={form.name || "New donor"} className="h-14 w-14 text-base" />
                <div className="min-w-0 flex-1">
                  <input
                    id="register-avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                    className="block w-full cursor-pointer text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-red-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-red-700 hover:file:bg-red-100"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    {uploading ? "Uploading…" : "Optional. Uploaded via imgBB, max 5 MB."}
                  </p>
                </div>
                {avatar && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setAvatar("")}
                    disabled={uploading}
                    aria-label="Remove avatar"
                  >
                    <X size={14} /> Remove
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="register-blood">Blood group</Label>
                <Select
                  id="register-blood"
                  required
                  value={form.bloodGroup}
                  onChange={(event) => setField("bloodGroup", event.target.value)}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="register-district">District</Label>
                <Select
                  id="register-district"
                  required
                  value={form.district}
                  onChange={(event) => {
                    setField("district", event.target.value);
                    setField("upazila", "");
                  }}
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((district) => (
                    <option key={district.id} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="register-upazila">Upazila</Label>
              <Select
                id="register-upazila"
                required
                value={form.upazila}
                onChange={(event) => setField("upazila", event.target.value)}
                disabled={!form.district}
              >
                <option value="">Select upazila</option>
                {upazilaOptions.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  required
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => setField("password", event.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>
              <div>
                <Label htmlFor="register-confirm">Confirm password</Label>
                <Input
                  id="register-confirm"
                  required
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={(event) => setField("confirm", event.target.value)}
                  placeholder="Repeat your password"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={busy || uploading}>
              <UserPlus size={16} /> {busy ? "Creating account…" : "Register"}
            </Button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-red-600 hover:underline">
                Login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
