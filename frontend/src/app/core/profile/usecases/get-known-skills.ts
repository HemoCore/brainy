import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { UserSkill } from '../models/user-skill';
import { ProfileGateway } from '../ports/profile.gateway';

@Injectable({ providedIn: 'root' })
export class GetKnownSkills {
  private readonly gateway = inject(ProfileGateway);

  execute(): Promise<Result<UserSkill[]>> {
    return toResult(this.gateway.getKnownSkills());
  }
}