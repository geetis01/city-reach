"use client";
import { useActionState } from "react";
import { loginAction } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  const f = "w-full h-10 rounded-md border border-[#233049] bg-[#0a0f1a] px-3 text-sm focus:border-[#2f8bff] focus:outline-none";
  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="username" className="block text-xs text-[#8b97ab] mb-1">Username</label>
        <input id="username" name="username" autoComplete="username" required className={f} />
      </div>
      <div>
        <label htmlFor="password" className="block text-xs text-[#8b97ab] mb-1">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={f} />
      </div>
      {state?.error ? <p role="alert" className="text-sm text-red-400">{state.error}</p> : null}
      <button disabled={pending} className="w-full h-10 rounded-md bg-[#2f8bff] text-sm font-medium text-white hover:bg-[#1f6bff] disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
