import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { BrandPanel } from "./brand-panel";
import { BrandLockup } from "@/components/brand/lotus-mark";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <BrandPanel />
      <main className="grid place-items-center px-5 py-12">
        <div className="w-full max-w-[22rem]">
          <BrandLockup className="text-[1.75rem] lg:hidden" />
          <h1 className="mt-6 text-[1.375rem] font-semibold tracking-[-0.015em] lg:mt-0">Sign in to Studio</h1>
          <p className="mt-1 text-sm text-fg-muted">Use your Wediza admin email and password.</p>
          <div className="mt-7">
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
