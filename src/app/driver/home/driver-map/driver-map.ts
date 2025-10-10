import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
  Inject,
  PLATFORM_ID,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import maplibregl from 'maplibre-gl';

@Component({
  selector: 'app-driver-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './driver-map.html',
  styleUrls: ['./driver-map.scss'],
})
export class DriverMap implements AfterViewInit, OnChanges {
  @ViewChild('mapContainer') mapContainer!: ElementRef;
  @Input() driverLocation: { lat: number; lng: number } | null = null;
  @Input() isLocationEnabled: boolean = false;

  private map!: maplibregl.Map;
  private driverMarker!: maplibregl.Marker;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeMap();
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (this.map && changes['driverLocation'] && this.driverLocation) {
      this.updateDriverLocation();
    }
  }

  private initializeMap(): void {
    const defaultCenter: [number, number] = this.driverLocation
      ? [this.driverLocation.lng, this.driverLocation.lat]
      : [80.2707, 13.0827]; // Chennai center

    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style:
        'https://api.maptiler.com/maps/streets/style.json?key=3r0AiWi7opOA6NfQ4dbt',
      center: defaultCenter,
      zoom: 13,
    });

    this.map.on('load', () => {
      this.addDriverMarker();
    });
  }

  private addDriverMarker(): void {
    if (this.driverLocation && this.isLocationEnabled) {
      // Create a custom driver marker
      const driverIcon = document.createElement('div');
      driverIcon.className = 'driver-marker';
      driverIcon.style.cssText = `
        width: 32px;
        height: 32px;
        background-color: #3B82F6;
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        font-size: 14px;
        color: white;
        font-weight: bold;
      `;
      driverIcon.innerHTML = '🚗';

      this.driverMarker = new maplibregl.Marker(driverIcon)
        .setLngLat([this.driverLocation.lng, this.driverLocation.lat])
        .addTo(this.map);

      // Add a popup showing driver info
      const popup = new maplibregl.Popup({ offset: 25 }).setHTML(`
          <div class="driver-popup">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">Your Location</h3>
            <p style="margin: 0; font-size: 12px; color: #666;">
              Lat: ${this.driverLocation.lat.toFixed(6)}<br>
              Lng: ${this.driverLocation.lng.toFixed(6)}
            </p>
          </div>
        `);

      this.driverMarker.setPopup(popup);
    }
  }

  private updateDriverLocation(): void {
    if (this.driverMarker && this.driverLocation) {
      // Update marker position
      this.driverMarker.setLngLat([
        this.driverLocation.lng,
        this.driverLocation.lat,
      ]);

      // Update map center smoothly
      this.map.flyTo({
        center: [this.driverLocation.lng, this.driverLocation.lat],
        zoom: 15,
        duration: 2000,
      });

      // Update popup content
      const popup = new maplibregl.Popup({ offset: 25 }).setHTML(`
          <div class="driver-popup">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">Your Location</h3>
            <p style="margin: 0; font-size: 12px; color: #666;">
              Lat: ${this.driverLocation.lat.toFixed(6)}<br>
              Lng: ${this.driverLocation.lng.toFixed(6)}
            </p>
            <p style="margin: 4px 0 0 0; font-size: 10px; color: #999;">
              Updated: ${new Date().toLocaleTimeString()}
            </p>
          </div>
        `);

      this.driverMarker.setPopup(popup);
    } else if (this.driverLocation && !this.driverMarker) {
      // Create marker if it doesn't exist
      this.addDriverMarker();
    }
  }
}
