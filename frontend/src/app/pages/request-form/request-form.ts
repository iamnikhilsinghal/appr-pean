import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-request-form',
  templateUrl: './request-form.html',
  imports: [FormsModule, CommonModule],
})
export class RequestForm implements OnInit {
  categories: any[] = [];
  category_id = '';
  title = '';
  description = '';
  file?: File;
  msg = '';

  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.getCategories().subscribe((res) => (this.categories = res));
  }
  onFile(e: any) {
    this.file = e.target.files?.[0];
  }
  submit() {
    const fd = new FormData();
    fd.append('category_id', this.category_id);
    fd.append('title', this.title);
    fd.append('description', this.description);
    if (this.file) fd.append('document', this.file);
    this.api.createRequest(fd).subscribe((_) => (this.msg = 'Request created'));
  }
}
