import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("__session") || cookieStore.get("__org_session") || cookieStore.get("clerk_session");

  if (!sessionCookie) {
    redirect("/signup");
  }

  return null;
}
