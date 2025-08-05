import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '../../components/footer/footer';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-main',
  imports: [RouterOutlet, Footer, Navbar],
  templateUrl: './main.html',
  styleUrls: ['./main.scss'],
})
export class Main {}
