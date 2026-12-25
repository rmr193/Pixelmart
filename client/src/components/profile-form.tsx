"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { api, assetUrl } from "@/lib/api";

type Profile = {
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role?: string;
};

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Profile>("/api/users/me")
      .then(setProfile)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load profile."));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    try {
      const updated = await api<Profile>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          image: profile.image,
          phone: profile.phone,
          bio: profile.bio,
        }),
      });
      setProfile(updated);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    }
  }

  if (error) return <p className="text-copper">{error}</p>;
  if (!profile) return <p className="text-muted">Loading profile...</p>;

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4 rounded-[24px] border border-line bg-paper-strong p-6">
      {profile.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={assetUrl(profile.image)} alt={profile.name} className="h-20 w-20 rounded-full object-cover" />
      ) : (
        <div className="grid h-20 w-20 place-items-center rounded-full bg-forest-soft text-sm">No photo</div>
      )}
      <input className="h-12 w-full rounded-full border border-line px-4" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
      <input className="h-12 w-full rounded-full border border-line px-4" value={profile.email} disabled />
      <input className="h-12 w-full rounded-full border border-line px-4" value={profile.image ?? ""} onChange={(e) => setProfile({ ...profile, image: e.target.value })} placeholder="Profile image URL" />
      <input className="h-12 w-full rounded-full border border-line px-4" value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="Phone" />
      <textarea className="min-h-28 w-full rounded-2xl border border-line p-4" value={profile.bio ?? ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Bio" />
      <p className="text-sm text-muted">Role: {profile.role} (not editable)</p>
      <button className="h-12 rounded-full bg-copper px-6 text-white">Save profile</button>
    </form>
  );
}
