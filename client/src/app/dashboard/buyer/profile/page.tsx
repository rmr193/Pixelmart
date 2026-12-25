import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileForm } from "@/components/profile-form";

export default function BuyerProfilePage() {
  return (
    <DashboardShell role="buyer" title="Profile">
      <ProfileForm />
    </DashboardShell>
  );
}
