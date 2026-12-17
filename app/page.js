import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";
import Library from "./Library";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!(await currentRole())) redirect("/login");
  return <Library />;
}
