import Link from "next/link";
import { Logo } from "@/components/logo";
import { setupOpenFor } from "@/lib/owner-setup";
import { SetupForm } from "./setup-form";

export const metadata = { title: "Set your password" };
export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const owner = await setupOpenFor();
  return (
    <main className="dark min-h-dvh grid place-items-center bg-[#070b14] px-4 text-[#e6ebf4]">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <Logo />
          <div>
            <div className="text-lg font-semibold tracking-tight">City Reach 2.0</div>
            <div className="text-xs text-[#8b97ab]">Powered by MK Enterprise</div>
          </div>
        </div>
        <div className="rounded-lg border border-[#233049] bg-[#111827] p-6 shadow-2xl">
          {owner ? (
            <>
              <h1 className="text-base font-semibold">Set your password</h1>
              <p className="mt-1 mb-4 text-xs text-[#8b97ab]">
                One-time setup for <span className="text-[#e6ebf4]">{owner.username}</span>. This page closes after you sign in.
              </p>
              <SetupForm />
            </>
          ) : (
            <>
              <h1 className="text-base font-semibold">Password setup is closed</h1>
              <p className="mt-1 mb-4 text-xs text-[#8b97ab]">Your password has already been set.</p>
              <Link href="/login" className="text-sm text-[#2f8bff] hover:underline">Go to sign in</Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
