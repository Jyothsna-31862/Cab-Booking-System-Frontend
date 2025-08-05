import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { MapView } from '../../../shared/map-view/map-view';
import { RideConfirm } from '../ride-confirm/ride-confirm';

@Component({
  selector: 'app-ride-portal',
  imports: [MapView, RideConfirm],
  templateUrl: './ride-portal.html',
  styleUrl: './ride-portal.scss',
})
export class RidePortal {
  constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}
