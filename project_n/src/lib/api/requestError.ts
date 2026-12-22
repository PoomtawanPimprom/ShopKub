import { Prisma } from "@prisma/client";

/**
 * Maps database and payload errors to an HTTP status and message.
 * Returns null for any other error, so the caller picks its own fallback.
 */
export function describeRequestError(
  error: unknown,
  duplicateStatus: number
): { status: number; message: string } | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2002"
      ? {
          status: duplicateStatus,
          message: "Duplicate field value violates unique constraint",
        }
      : { status: 500, message: `Database error: ${error.message}` };
  }
  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    return { status: 500, message: "Unknown database error occurred" };
  }
  if (error instanceof Prisma.PrismaClientValidationError) {
    return { status: 422, message: `Validation error: ${error.message}` };
  }
  if (error instanceof SyntaxError) {
    return { status: 400, message: "Invalid JSON payload" };
  }
  if (error instanceof TypeError) {
    return { status: 422, message: "Missing or invalid fields" };
  }
  return null;
}
