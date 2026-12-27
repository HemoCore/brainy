import { HttpErrorResponse } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { AppError, AppErrorKind } from '../result';

const KIND_BY_STATUS: Record<number, AppErrorKind> = {
  0: 'network',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not-found',
  409: 'conflict'
};

/** Translates an HTTP failure into a transport-independent AppError. */
export function toAppError(error: unknown): AppError {
  if (error instanceof HttpErrorResponse) {
    return { kind: KIND_BY_STATUS[error.status] ?? 'unknown' };
  }
  return { kind: 'unknown' };
}

/** Runs an HttpClient request as a promise that rejects with an AppError. */
export async function fromHttp<T>(request: Observable<T>): Promise<T> {
  try {
    return await firstValueFrom(request);
  } catch (error) {
    throw toAppError(error);
  }
}