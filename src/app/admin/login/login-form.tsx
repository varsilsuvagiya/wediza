"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login } from "@/features/auth/actions";
import type { LoginState } from "@/features/auth/schema";
import { Button, inputClass, labelClass, Notice } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required autoFocus defaultValue={state.email} aria-invalid={!!state.error || undefined} className={cn(inputClass, "mt-1.5 h-10")} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <div className="relative mt-1.5">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required minLength={8} aria-invalid={!!state.error || undefined} className={cn(inputClass, "h-10 pr-10")} />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-md text-fg-subtle hover:text-fg"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Button type="submit" pending={pending} className="h-10 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
