/** Error categories a use case can report, independent of the transport (HTTP, IndexedDB…). */
export type AppErrorKind =
  | 'not-found'
  | 'conflict'
  | 'unauthorized'
  | 'forbidden'
  | 'network'
  | 'unknown';

export interface AppError {
  kind: AppErrorKind;
}

/** Outcome of every use case: either a value or an error, never an exception. */
export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T = never>(error: AppError): Result<T> {
  return { ok: false, error };
}

export function isAppError(error: unknown): error is AppError {
  return typeof error === 'object' && error !== null && 'kind' in error;
}

/** Wraps a gateway call: gateways throw an AppError, use cases return a Result. */
export async function toResult<T>(promise: Promise<T>): Promise<Result<T>> {
  try {
    return ok(await promise);
  } catch (error) {
    return fail(isAppError(error) ? error : { kind: 'unknown' });
  }
}

/** Value of a result, or the fallback while it is missing (loading) or failed. */
export function valueOf<T>(result: Result<T> | undefined, fallback: T): T {
  return result?.ok ? result.value : fallback;
}

/** Error of a result, or null when it is missing (loading) or succeeded. */
export function errorOf(result: Result<unknown> | undefined): AppError | null {
  return result !== undefined && !result.ok ? result.error : null;
}