"use client";
import { useActionState } from "react";
import { setupPasswordAction } from "./actions";

export function SetupForm() {
  const [state, action, pending] = useActionState(setupPasswordAction, null);
  const f = "w-full h-10 rounded-md border border-[#233049] bg-[#0a0f1a] px-3 text-sm focus:border-[#2f8bff] focus:outline-none";
  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="password" className="block text-xs text-[#8b97ab] mb-1">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} className={f} />
      </div>
      <div>
        <label htmlFor="confirm" className="block text-xs text-[#8b97ab] mb-1">Type it again</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={12} className={f} />
      </div>
      <p className="text-xs text-[#8b97ab]">At least 12 characters, with an upper-case letter, a lower-case letter and a number.</p>
      {state?.error ? <p role="alert" className="text-sm text-red-400">{state.error}</p> : null}
      <button disabled={pending} className="w-full h-10 rounded-md bg-[#2f8bff] text-sm font-medium text-white hover:bg-[#1f6bff] disabled:opacity-60">
        {pending ? "Saving…" : "Set password and sign in"}
      </button>
    </form>
  );
}
