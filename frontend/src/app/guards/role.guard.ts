import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, Role } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard  {
  constructor(private auth: AuthService, private router: Router) {}
  can(roles: Role[]) {
    if (this.auth.hasRole(...roles)) return true;
    this.router.navigate(['/']);
    return false;
  }
}
