import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-requests',
  templateUrl: './my-requests.html',
  imports: [CommonModule, FormsModule],
})
export class MyRequests implements OnInit {
  rows: any[] = [];
  api = environment.apiUrl;
  constructor(private apiSvc: ApiService, private router: Router) {}
  ngOnInit() {
    this.apiSvc.myRequests().subscribe((r) => (this.rows = r));
  }
  view(id: string) {
    this.router.navigate(['/requests', id]);
  }
}
