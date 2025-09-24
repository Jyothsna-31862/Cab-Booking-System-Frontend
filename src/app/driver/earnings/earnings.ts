import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SideBar } from '../../components/side-bar/side-bar';
import { RideService } from '../../services/ride-service';
import { DriverService } from '../../services/driver-service';
import { Subscription } from 'rxjs';

declare var Chart: any; // For Chart.js

@Component({
  selector: 'app-earnings',
  imports: [SideBar, CommonModule],
  templateUrl: './earnings.html',
  styleUrl: './earnings.scss',
})
export class Earnings implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef;

  isSidebarOpen: boolean = false;
  private subscriptions = new Subscription();

  // Dynamic earnings data
  driverStats = {
    totalRides: 0,
    completedRides: 0,
    cancelledRides: 0,
    declinedRides: 0,
    ongoingRides: 0,
    thisMonthRides: 0,
    thisMonthCompleted: 0,
    thisMonthEarnings: 0,
    totalEarnings: 0,
    last7DaysEarnings: 0,
    avgEarningsPerRide: 0,
    totalDistance: 0,
    completionRate: 0,
    cancellationRate: 0,
    avgRating: 0,
  };

  // Chart data
  earningsChart: any;
  chartData: any[] = [];

  constructor(
    private rideService: RideService,
    private driverService: DriverService
  ) {}

  ngOnInit(): void {
    if (window.innerWidth >= 1024) {
      this.isSidebarOpen = true;
    }
    this.loadEarningsData();
  }

  ngAfterViewInit(): void {
    // Chart will be created after data is loaded
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.earningsChart) {
      this.earningsChart.destroy();
    }
  }

  loadEarningsData(): void {
    const driverId = this.driverService.getDriverId();
    if (driverId) {
      // Load driver stats
      const statsSub = this.rideService.getDriverStats(driverId).subscribe({
        next: (stats) => {
          this.driverStats = stats;
          console.log('📊 Earnings Data Loaded:', this.driverStats);
        },
        error: (error) => {
          console.error('Error loading earnings data:', error);
        },
      });
      this.subscriptions.add(statsSub);

      // Load detailed earnings for chart
      const ridesSub = this.rideService.getRidesForDriver().subscribe({
        next: (rides) => {
          this.processChartData(rides);
          // Create chart after data is processed
          setTimeout(() => this.createChart(), 100);
        },
        error: (error) => {
          console.error('Error loading rides for chart:', error);
        },
      });
      this.subscriptions.add(ridesSub);
    }
  }

  processChartData(rides: any[]): void {
    // Process rides for last 7 days earnings chart
    const completedRides = rides.filter((ride) => ride.status === 'completed');
    const today = new Date();
    const chartData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format

      const dayEarnings = completedRides
        .filter((ride) => ride.bookingDate === dateString)
        .reduce((sum, ride) => sum + (ride.fare || 0), 0);

      chartData.push({
        date: date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        earnings: Math.round(dayEarnings * 100) / 100,
      });
    }

    this.chartData = chartData;
    console.log('📈 Chart Data:', this.chartData);
  }

  createChart(): void {
    if (!this.chartCanvas) {
      console.log('Chart canvas not ready yet');
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');

    // Simple chart implementation without external library
    this.drawSimpleChart(ctx);
  }

  drawSimpleChart(ctx: CanvasRenderingContext2D): void {
    const canvas = ctx.canvas;
    canvas.width = 800;
    canvas.height = 400;

    const padding = 50;
    const chartWidth = canvas.width - 2 * padding;
    const chartHeight = canvas.height - 2 * padding;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (this.chartData.length === 0) {
      ctx.fillStyle = '#666';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        'No earnings data available',
        canvas.width / 2,
        canvas.height / 2
      );
      return;
    }

    const maxEarnings =
      Math.max(...this.chartData.map((d) => d.earnings)) || 100;
    const stepX = chartWidth / (this.chartData.length - 1);
    const stepY = chartHeight / maxEarnings;

    // Draw axes
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    // Draw grid lines
    ctx.strokeStyle = '#f0f0f0';
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
    }

    // Draw earnings line
    ctx.strokeStyle = '#4CAF50';
    ctx.lineWidth = 3;
    ctx.beginPath();

    this.chartData.forEach((data, index) => {
      const x = padding + stepX * index;
      const y = canvas.height - padding - data.earnings * stepY;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      // Draw points
      ctx.fillStyle = '#4CAF50';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });
    ctx.stroke();

    // Draw labels
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';

    this.chartData.forEach((data, index) => {
      const x = padding + stepX * index;
      // Date labels
      ctx.fillText(data.date, x, canvas.height - padding + 20);
      // Earnings labels
      ctx.fillText(
        `₹${data.earnings}`,
        x,
        canvas.height - padding - data.earnings * stepY - 10
      );
    });

    // Y-axis labels
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = Math.round((maxEarnings / 5) * i);
      const y = canvas.height - padding - (chartHeight / 5) * i;
      ctx.fillText(`₹${value}`, padding - 10, y + 3);
    }

    // Chart title
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Last 7 Days Earnings', canvas.width / 2, 30);
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    console.log(
      'EARNINGS: onSidebarToggle called. isSidebarOpen is now:',
      this.isSidebarOpen
    );
    document.body.style.overflow = this.isSidebarOpen ? 'hidden' : '';
  }
}
