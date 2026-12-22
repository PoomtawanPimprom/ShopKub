import { NextRequest, NextResponse } from "next/server";
import { AuthError } from "./auth";

type ErrorResponder = (error: unknown) => Response;

export type RouteContext<Params> = { params: Promise<Params> };

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 500 response whose plain-text body is the error message. */
export function textError(error: unknown): Response {
  console.error(error);
  return new NextResponse(getErrorMessage(error), { status: 500 });
}

/** Builds a responder for a 500 JSON body, either fixed or derived from the error message. */
export function jsonError(
  body: object | ((message: string) => object)
): ErrorResponder {
  return (error) => {
    console.error(error);
    return NextResponse.json(
      typeof body === "function" ? body(getErrorMessage(error)) : body,
      { status: 500 }
    );
  };
}

/** Logs the cause and throws, so Next.js answers with its own empty 500 response. */
export function rethrowAs(message: string): ErrorResponder {
  return (error) => {
    console.error(error);
    throw new Error(message);
  };
}

/**
 * Wraps a route handler: resolves the dynamic route params and turns anything
 * the handler throws into a response.
 *
 * Handlers that parse the request body *before* their try block do not use
 * this: there, a malformed body must stay an unhandled error.
 */
export function withErrorHandler<Params = unknown>(
  handler: (request: NextRequest, params: Params) => Promise<Response>,
  onError: ErrorResponder = textError
) {
  return async (
    request: NextRequest,
    context: RouteContext<Params>
  ): Promise<Response> => {
    const params = await context.params;
    try {
      return await handler(request, params);
    } catch (error) {
      if (error instanceof AuthError) return error.toResponse();
      return onError(error);
    }
  };
}
