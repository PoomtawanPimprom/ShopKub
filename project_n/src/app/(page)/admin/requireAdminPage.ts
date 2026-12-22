import { redirect } from "next/navigation";
import { AuthError, requireAdmin } from "@/lib/api/auth";

/**
 * Sends everyone but admins to the home page, like the middleware does. The
 * middleware only knows the role from login time; this one reads the current one.
 */
export async function requireAdminPage(): Promise<void> {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) redirect("/");
    throw error;
  }
}
