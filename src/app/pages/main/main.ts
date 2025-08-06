import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Footer } from '../../components/footer/footer';
import { Navbar } from '../../components/navbar/navbar';
import { CommonModule } from '@angular/common';
import { Padding } from 'maplibre-gl';

@Component({
  selector: 'app-main',
  imports: [RouterOutlet, Footer, Navbar, CommonModule],
  templateUrl: './main.html',
  styleUrls: ['./main.scss'],
})
export class Main {
  currentRoute: string = '';
  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.urlAfterRedirects;
      });
  }

  get containerStyle() {
    return this.currentRoute.includes('/user')
      ? { padding: '2rem 3rem 2rem 3rem' }
      : {};
  }
}
