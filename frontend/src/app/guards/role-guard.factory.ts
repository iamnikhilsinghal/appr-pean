import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { RoleGuard } from './role.guard';
import { Role } from '../services/auth.service';

export const roleGuard = (roles: Role[]): CanActivateFn => {
  return () => inject(RoleGuard).can(roles);
};
