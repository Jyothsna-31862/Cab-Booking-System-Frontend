import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('cab-booking');

  locations = [
    {
      area: 'Adambakkam',
      location: 'South and East Chennai',
      latitude: 12.988,
      longitude: 80.2047,
    },
    {
      area: 'Adyar',
      location: 'South and East Chennai',
      latitude: 13.0012,
      longitude: 80.2565,
    },
    {
      area: 'Alandur',
      location: 'South and East Chennai',
      latitude: 12.9975,
      longitude: 80.2006,
    },
    {
      area: 'Alapakkam',
      location: 'West Chennai',
      latitude: 13.049,
      longitude: 80.1673,
    },
    {
      area: 'Alwarthirunagar',
      location: 'West Chennai',
      latitude: 13.0426,
      longitude: 80.184,
    },
    {
      area: 'Ambattur',
      location: 'West Chennai',
      latitude: 13.1143,
      longitude: 80.1548,
    },
    {
      area: 'Aminjikarai',
      location: 'West Chennai',
      latitude: 13.0698,
      longitude: 80.2245,
    },
    {
      area: 'Anna Nagar',
      location: 'West Chennai',
      latitude: 13.085,
      longitude: 80.2101,
    },
    {
      area: 'Annanur',
      location: 'West Chennai',
      latitude: 13.1184,
      longitude: 80.1246,
    },
    {
      area: 'Arumbakkam',
      location: 'West Chennai',
      latitude: 13.0724,
      longitude: 80.2102,
    },
    {
      area: 'Siruseri',
      location: 'Suburbs along ECR and OMR of Chennai',
      latitude: 12.835,
      longitude: 80.22,
    },
  ];

  pickup: [number, number] = [
    this.locations[0].longitude,
    this.locations[0].latitude,
  ];
  destination: [number, number] = [
    this.locations[1].longitude,
    this.locations[1].latitude,
  ];

  selectedInfo: {
    pickup: string;
    destination: string;
    distance: number;
  } | null = null;

  onLocationsSelected(event: {
    pickup: maplibregl.LngLat;
    destination: maplibregl.LngLat;
    distance: number;
    pickupPlace: string;
    destinationPlace: string;
  }) {
    this.selectedInfo = {
      pickup: event.pickupPlace,
      destination: event.destinationPlace,
      distance: event.distance,
    };
  }
}
