import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [CommonModule, FormsModule],
})
export class Login {
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService, private router: Router) {}
  submit() {
    this.auth.login(this.email, this.password).subscribe({
      next: (res: any) => {
        this.auth.setToken(res.token);
        this.router.navigate(['/']);
      },
      error: (e) => (this.error = e.error?.error || 'Login failed'),
    });
  }
}
