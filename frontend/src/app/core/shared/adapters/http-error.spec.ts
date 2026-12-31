import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { fromHttp, toAppError } from './http-error';

describe('toAppError', () => {
  const kindFor = (status: number) => toAppError(new HttpErrorResponse({ status })).kind;

  it('maps HTTP statuses to error kinds', () => {
    expect(kindFor(0)).toBe('network');
    expect(kindFor(401)).toBe('unauthorized');
    expect(kindFor(403)).toBe('forbidden');
    expect(kindFor(404)).toBe('not-found');
    expect(kindFor(409)).toBe('conflict');
    expect(kindFor(500)).toBe('unknown');
  });

  it('maps anything else to unknown', () => {
    expect(toAppError(new Error('boom')).kind).toBe('unknown');
  });

  it('makes fromHttp reject with an AppError', async () => {
    await expect(
      fromHttp(throwError(() => new HttpErrorResponse({ status: 404 })))
    ).rejects.toEqual({ kind: 'not-found' });
  });
});