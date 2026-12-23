"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { uploadAvatarToImgbb } from "@/lib/imgbb";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/geo-data";
import { getUpazilaOptions } from "@/lib/geo";
import { Avatar, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, PageHeader, Select } from "@/components/ui";
import type { AuthUser } from "@/lib/types";

interface ProfileForm {
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

function formFromUser(user: AuthUser | null): ProfileForm {
  return {
    name: user?.name || "",
    email: user?.email || "",
    avatar: user?.avatar || "",
    bloodGroup: user?.bloodGroup || "",
    district: user?.district || "",
    upazila: user?.upazila || "",
  };
}

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState<ProfileForm>(formFromUser(user));
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = <K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const startEditing = () => {
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setForm(formFromUser(user));
    setError("");
    setEditing(false);
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadAvatarToImgbb(file);
      updateField("avatar", url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Avatar upload failed");
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const saveProfile = async () => {
    const name = form.name.trim();
    if (!name) {
      setError("Name is required.");
      return;
    }
    if (!form.bloodGroup || !form.district || !form.upazila) {
      setError("Please complete your blood group, district, and upazila.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await apiJson<{ success: boolean }>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          avatar: form.avatar.trim(),
          bloodGroup: form.bloodGroup,
          district: form.district,
          upazila: form.upazila,
        }),
      });
      await refresh();
      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const upazilaOptions = getUpazilaOptions(form.district, form.upazila);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="My Profile"
        subtitle="View and update your personal and donor information."
        actions={
          !editing ? (
            <Button onClick={startEditing}>
              <Pencil size={15} /> Edit profile
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Profile information</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Your email address cannot be changed.</p>
          </div>
          {editing && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={cancelEditing} disabled={saving || uploading}>
                Cancel
              </Button>
              <Button onClick={saveProfile} disabled={saving || uploading}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent>
          {error && (
            <p role="alert" className="mb-5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {success}
            </p>
          )}

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar src={form.avatar} name={form.name || "User"} className="h-20 w-20 text-xl" />
            {editing && (
              <div className="min-w-0 flex-1">
                <Label htmlFor="profile-avatar">Profile photo</Label>
                <input
                  id="profile-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  className="block w-full cursor-pointer text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-red-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-red-700 hover:file:bg-red-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  {uploading ? "Uploading photo…" : "PNG, JPG, or GIF up to 5 MB. Uploaded securely via imgBB."}
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                disabled={!editing}
                autoComplete="name"
              />
            </div>

            <div>
              <Label htmlFor="profile-email">Email address</Label>
              <Input id="profile-email" type="email" value={form.email} disabled readOnly />
              <p className="mt-1 text-xs text-slate-500">Email is locked to protect your account.</p>
            </div>

            <div>
              <Label htmlFor="profile-blood">Blood group</Label>
              <Select
                id="profile-blood"
                value={form.bloodGroup}
                onChange={(event) => updateField("bloodGroup", event.target.value)}
                disabled={!editing}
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
              <Label htmlFor="profile-district">District</Label>
              <Select
                id="profile-district"
                value={form.district}
                onChange={(event) => {
                  updateField("district", event.target.value);
                  updateField("upazila", "");
                }}
                disabled={!editing}
              >
                <option value="">Select district</option>
                {DISTRICTS.map((district) => (
                  <option key={district.id} value={district.name}>
                    {district.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="profile-upazila">Upazila</Label>
              <Select
                id="profile-upazila"
                value={form.upazila}
                onChange={(event) => updateField("upazila", event.target.value)}
                disabled={!editing || !form.district}
              >
                <option value="">Select upazila</option>
                {upazilaOptions.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
