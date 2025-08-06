import { Component } from '@angular/core';
import { Hero } from '../hero/hero';
import { Features } from '../features/features';
import { HowItWorks } from '../how-it-works/how-it-works';
import { Testimonals } from '../testimonals/testimonals';
import { Footer } from '../../../components/footer/footer';

@Component({
  selector: 'app-landing-page',
  imports: [Hero, Features, HowItWorks, Testimonals, Footer],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss',
})
export class LandingPage {}
