"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Settings as SettingsIcon, LogOut, User } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="p-6 space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-neutral-500">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center gap-3 mb-4">
            <User className="h-5 w-5 text-neutral-500" />
            <h2 className="font-semibold">Profile</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-neutral-500 block mb-1">Display Name</label>
              <Input placeholder="Your name" className="max-w-sm" />
            </div>
            <Button size="sm">Save</Button>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center gap-3 mb-4">
            <SettingsIcon className="h-5 w-5 text-neutral-500" />
            <h2 className="font-semibold">Preferences</h2>
          </div>
          <p className="text-sm text-neutral-500 mb-3">
            Markdown editing, default view, theme preferences (coming soon)
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-white p-5 dark:border-red-900/30 dark:bg-neutral-950">
          <h2 className="font-semibold text-red-600 dark:text-red-400 mb-2">Sign Out</h2>
          <p className="text-sm text-neutral-500 mb-3">
            You will be redirected to the login page.
          </p>
          <Button variant="destructive" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
