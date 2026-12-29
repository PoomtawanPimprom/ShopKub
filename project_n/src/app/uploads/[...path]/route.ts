import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { parseUploadUrl, readStoredFile } from "@/lib/uploads/files";

// Files added to public/ after the build are not served, so uploads need this.
export const GET = withErrorHandler<{ path: string[] }>(
  async (_request, { path }) => {
    const file = parseUploadUrl(`/uploads/${path.join("/")}`);
    if (!file) return new Response("Not found", { status: 404 });

    // Slips show names and bank accounts.
    const isPrivate = file.folder === "slip";
    if (isPrivate) await requireSelfOrAdmin(file.ownerId);

    const stored = await readStoredFile(file);
    if (!stored) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(stored.data), {
      headers: {
        "Content-Type": stored.contentType,
        "X-Content-Type-Options": "nosniff",
        // A stored file never changes: a new image gets a new name.
        "Cache-Control": isPrivate
          ? "private, no-store"
          : "public, max-age=31536000, immutable",
      },
    });
  }
);
