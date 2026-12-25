import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileForm } from "@/components/profile-form";

export default function SellerProfilePage() {
  return (
    <DashboardShell role="seller" title="Seller Profile">
      <ProfileForm />
    </DashboardShell>
  );
}
