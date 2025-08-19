import { Component, AfterViewInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard implements AfterViewInit {
  constructor(private api: ApiService, public auth: AuthService) {}
  async ngAfterViewInit() {
    const data: any = await this.api.statusCounts().toPromise();
    const labels = data.map((d: any) => d.status);
    const counts = data.map((d: any) => d.count);
    new Chart('statusChart', {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Requests by Status', data: counts }] },
      options: { responsive: true },
    });
  }
}
