import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLogin({ searchParams }) {
  if ((await currentRole()) === "admin") redirect("/admin");
  const { e } = await searchParams;
  return (
    <main className="gate">
      <form method="post" action="/api/admin-login">
        <h1>Admin sign-in</h1>
        <p>For Research Services admins, to view saved searches.</p>
        <label htmlFor="password" style={{ fontWeight: 600 }}>Admin password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        {e === "1" && <p className="err">That password isn&apos;t right.</p>}
        {e === "2" && <p className="err">Too many attempts. Please wait 15 minutes and try again.</p>}
        <button className="btn" type="submit">Sign in</button>
      </form>
    </main>
  );
}
