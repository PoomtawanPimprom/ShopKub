/** Validation messages keyed by field name, as thrown by `validateWithZod`. */
export type FieldErrors = Record<string, { message: string }>;

/** Returns the field errors when `error` was thrown by `validateWithZod`. */
export function getFieldErrors(error: unknown): FieldErrors | undefined {
  return (error as { fieldErrors?: FieldErrors } | null)?.fieldErrors;
}

/** Returns the `message` of a caught value, if it has one. */
export function getErrorMessage(error: unknown): string | undefined {
  return (error as { message?: string } | null)?.message;
}
