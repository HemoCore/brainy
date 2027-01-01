import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { UserSkill } from '../models/user-skill';
import { ProfileGateway } from '../ports/profile.gateway';

@Injectable({ providedIn: 'root' })
export class SetKnownSkills {
  private readonly gateway = inject(ProfileGateway);

  execute(skillIds: number[]): Promise<Result<UserSkill[]>> {
    return toResult(this.gateway.setKnownSkills(skillIds));
  }
}