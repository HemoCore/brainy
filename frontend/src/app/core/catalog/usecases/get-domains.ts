import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Domain } from '../models/domain';
import { CatalogGateway } from '../ports/catalog.gateway';

@Injectable({ providedIn: 'root' })
export class GetDomains {
  private readonly gateway = inject(CatalogGateway);

  execute(): Promise<Result<Domain[]>> {
    return toResult(this.gateway.getDomains());
  }
}