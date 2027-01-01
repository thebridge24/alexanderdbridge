"use client";

import { useRouter } from "next/navigation";
import AuthModal from "@/alexanderdbridge/app/auth/Authmodal";

/** Sign-in page. Opens the Google sign-in card; closing it goes back to the devotional. */
export default function AuthPage() {
  const router = useRouter();

  return (
    <main className="min-h-dvh bg-black">
      <AuthModal isOpen onClose={() => router.push("/devotional")} />
    </main>
  );
}
