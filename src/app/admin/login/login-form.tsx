"use client";

import { useActionState } from "react";
import { login } from "@/features/auth/actions";
import type { LoginState } from "@/features/auth/schema";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className="mt-1.5 h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-[0.95rem] outline-none focus:border-kumkum focus:ring-2 focus:ring-kumkum/15"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className="mt-1.5 h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-[0.95rem] outline-none focus:border-kumkum focus:ring-2 focus:ring-kumkum/15"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-ink text-[0.95rem] font-medium text-white transition-colors hover:bg-kumkum-deep disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
