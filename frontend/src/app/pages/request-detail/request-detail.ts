import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-request-detail',
  templateUrl: './request-detail.html',
  imports: [FormsModule, CommonModule],
})
export class RequestDetail implements OnInit {
  id = '';
  data: any;
  api = environment.apiUrl;
  remarks = '';
  delegateTo = '';
  file?: File;
  title = '';
  description = '';

  constructor(
    private route: ActivatedRoute,
    private apiSvc: ApiService,
    public auth: AuthService
  ) {}
  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.refresh();
  }
  refresh() {
    this.apiSvc.getRequest(this.id).subscribe((d: any) => {
      this.data = d;
      this.title = d.request.title;
      this.description = d.request.description;
    });
  }
  onFile(e: any) {
    this.file = e.target.files?.[0];
  }

  approve() {
    this.apiSvc.approve(this.id, { remarks: this.remarks }).subscribe(() => this.refresh());
  }
  reject() {
    this.apiSvc.reject(this.id, { remarks: this.remarks }).subscribe(() => this.refresh());
  }
  delegate() {
    if (!this.delegateTo) return;
    this.apiSvc
      .delegate(this.id, { to_approver_id: this.delegateTo, remarks: this.remarks })
      .subscribe(() => this.refresh());
  }
  resubmit() {
    const fd = new FormData();
    fd.append('title', this.title);
    fd.append('description', this.description);
    if (this.file) fd.append('document', this.file);
    this.apiSvc.resubmit(this.id, fd).subscribe(() => this.refresh());
  }
}
