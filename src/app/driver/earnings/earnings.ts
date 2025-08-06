import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

/* import { Chart } from 'chart.js'; */

import { SideBar } from '../../components/side-bar/side-bar';

@Component({
  selector: 'app-earnings',
  imports: [SideBar, CommonModule],
  templateUrl: './earnings.html',
  styleUrl: './earnings.scss',
})
export class Earnings implements OnInit {
  isSidebarOpen: boolean = false;
  public chart: any;

  constructor() {}

  ngOnInit(): void {
    if (window.innerWidth >= 1024) {
      this.isSidebarOpen = true;
    }
    this.createChart();
  }

  createChart() {
    /* this.chart = new Chart('MyChart', {
      type: 'line',

      data: {
        // values on X-Axis
        labels: [
          '2022-05-10',
          '2022-05-11',
          '2022-05-12',
          '2022-05-13',
          '2022-05-14',
          '2022-05-15',
          '2022-05-16',
          '2022-05-17',
        ],
        datasets: [
          {
            label: 'Sales',
            data: ['467', '576', '572', '79', '92', '574', '573', '576'],
            backgroundColor: 'blue',
          },
          {
            label: 'Profit',
            data: ['542', '542', '536', '327', '17', '0.00', '538', '541'],
            backgroundColor: 'limegreen',
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
      },
    }); */
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    console.log(
      'DASHBOARD: onSidebarToggle called. isSidebarOpen is now:',
      this.isSidebarOpen
    );
    document.body.style.overflow = this.isSidebarOpen ? 'hidden' : '';
  }
}
