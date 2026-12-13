import { redirect } from "next/navigation";
import { getOwner } from "@/lib/auth";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/logo";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getOwner()) redirect("/");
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
          <h1 className="text-base font-semibold">Owner sign in</h1>
          <p className="mt-1 mb-4 text-xs text-[#8b97ab]">Private dashboard. Authorized owner only.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}

