import { redirect } from "next/navigation";
import { AuthError, requireStoreOwner } from "@/lib/api/auth";

/**
 * Sends everyone but the store's owner (or an admin) to the home page, like
 * the middleware does. The middleware only knows the store from login time.
 */
export async function requireStoreOwnerPage(storeId: number): Promise<void> {
  try {
    await requireStoreOwner(storeId);
  } catch (error) {
    if (error instanceof AuthError) redirect("/");
    throw error;
  }
}
