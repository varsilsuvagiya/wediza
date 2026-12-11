import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { BrandLockup } from "@/components/brand/lotus-mark";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="text-center text-3xl"><BrandLockup /></p>
        <p className="mt-1 text-center text-sm text-muted-foreground">Studio sign in</p>
        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
