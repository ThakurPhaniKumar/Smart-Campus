import React from "react";
import { AdminMainDashboard } from "@/components/admin/AdminMainDashboard";
import type { Profile, TabId } from "@/types";

interface AdminDashboardProps {
  profile: Profile;
  onSelectTab?: (tab: TabId) => void;
}

export function AdminDashboard({ profile, onSelectTab }: AdminDashboardProps) {
  return (
    <AdminMainDashboard
      profile={profile}
      onNavigateTab={(tab) => {
        if (onSelectTab) onSelectTab(tab);
      }}
    />
  );
}
