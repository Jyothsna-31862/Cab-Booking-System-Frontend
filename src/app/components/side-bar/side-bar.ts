import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-side-bar',
  imports: [CommonModule, RouterLink],
  templateUrl: './side-bar.html',
  styleUrls: ['./side-bar.scss'],
})
export class SideBar {
  @Input() isOpen: boolean = false;

  @Output() closeSidebar = new EventEmitter<void>();

  constructor(private router: Router) {}

  Profile(): void {
    console.log('Sidebar: Navigating to Profile from sidebar...');
    this.router.navigate(['/profile']);
    this.closeSidebar.emit();
  }

  logout(): void {
    console.log('Sidebar: User logged out!');

    this.router.navigate(['/login']);
    this.closeSidebar.emit();
  }

  onCloseClick(): void {
    this.closeSidebar.emit();
    console.log('Sidebar: Close button clicked, emitting closeSidebar event.');
  }
  onCloseClickk(): void {
    this.router.navigate(['/history-page'], {
      queryParams: { reload: Date.now() },
    });
  }
  onCloseClickd(): void {
    this.router.navigate(['/dashboar'], {
      queryParams: { reload: Date.now() },
    });
  }
}
