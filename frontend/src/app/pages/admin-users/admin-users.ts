import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.html',
  imports: [DatePipe, CommonModule, FormsModule],
})
export class AdminUsers implements OnInit {
  rows: any[] = [];
  name = '';
  email = '';
  password = '';
  role = 'user';
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.load();
  }
  load() {
    this.api.listUsers().subscribe((r) => (this.rows = r));
  }
  create() {
    this.api
      .createUser({ name: this.name, email: this.email, password: this.password, role: this.role })
      .subscribe(() => {
        this.name = '';
        this.email = '';
        this.password = '';
        this.role = 'user';
        this.load();
      });
  }
}
