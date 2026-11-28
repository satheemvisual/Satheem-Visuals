import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export const metadata: Metadata = {
  title: "Studio Admin | Satheem Visuals",
  description:
    "Manage posters, reels, and videos for the Satheem Visuals portfolio.",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminGate() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#121212] text-sm text-[#a1a1aa]">
          Loading Studio Admin...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
