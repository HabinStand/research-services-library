import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }) {
  if (await currentRole()) redirect("/");
  const { e } = await searchParams;
  return (
    <main className="gate">
      <form method="post" action="/api/login">
        <h1>Research tools and services planner</h1>
        <p>Enter the password Research Services shared with you.</p>
        <label htmlFor="password" style={{ fontWeight: 600 }}>Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        {e === "1" && <p className="err">That password isn&apos;t right.</p>}
        {e === "2" && <p className="err">Too many attempts. Please wait 15 minutes and try again.</p>}
        <button className="btn" type="submit">Sign in</button>
      </form>
    </main>
  );
}
