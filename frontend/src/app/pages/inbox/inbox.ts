import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.html',
  imports: [CommonModule, FormsModule],
})
export class Inbox implements OnInit {
  rows: any[] = [];
  constructor(private api: ApiService, private router: Router) {}
  ngOnInit() {
    this.api.inbox().subscribe((r) => (this.rows = r));
  }
  open(id: string) {
    this.router.navigate(['/requests', id]);
  }
}
