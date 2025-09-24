import {
  Component,
  AfterViewInit,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import maplibregl from 'maplibre-gl';
import { RideService } from '../../services/ride-service';
import { AuthService } from '../../services/auth-service';
import { BookingConfirmationModal } from '../../user/confirmation/booking-confirmation-modal/booking-confirmation-modal';

@Component({
  selector: 'app-map-view',
  standalone: true,
  imports: [CommonModule, BookingConfirmationModal],
  templateUrl: './map-view.html',
  styleUrl: './map-view.scss',
})
export class MapView implements AfterViewInit {
  @ViewChild(BookingConfirmationModal)
  confirmModal!: BookingConfirmationModal;

  @ViewChild('mapContainer') mapContainer!: ElementRef;

  pickupLocation?: [number, number];
  destinationLocation?: [number, number];

  private map!: maplibregl.Map;
  private markers: { type: string; marker: maplibregl.Marker }[] = [];
  private alreadyBooked = false;
  private role!: string;

  constructor(
    private http: HttpClient,
    private rideService: RideService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    this.authService.getRole().subscribe((role) => {
      this.role = role;
    });

    this.route.queryParams.subscribe(async (params) => {
      const rideId = params['rideId'];

      if (rideId) {
        this.rideService.getRideById(rideId).subscribe((ride) => {
          if (ride) {
            this.alreadyBooked = true;
            if (ride.status === 'CANCELLED' && this.role === 'user') {
              this.alreadyBooked = false;
              this.router.navigate(['/user']);
            }
            const rideLocations = this.rideService.getRideLocations();
            if (rideLocations) {
              this.pickupLocation = rideLocations.pickupLocation;
              this.destinationLocation = rideLocations.dropLocation;
            }
          }
        });
      } else {
        const rideLocations = this.rideService.getRideLocations();
        if (rideLocations) {
          this.pickupLocation = rideLocations.pickupLocation;
          this.destinationLocation = rideLocations.dropLocation;
        }
      }
    });

    const defaultCenter: [number, number] = [80.2707, 13.0827];
    const center = this.pickupLocation || defaultCenter;

    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style:
        'https://api.maptiler.com/maps/streets/style.json?key=3r0AiWi7opOA6NfQ4dbt',
      center,
      zoom: 11,
    });

    this.map.on('load', () => {
      this.renderMarkers();
    });

    this.map.on('click', (e: any) => this.handleMapClick(e.lngLat));
  }

  private renderMarkers(): void {
    if (this.pickupLocation) {
      const pickup = new maplibregl.LngLat(...this.pickupLocation);
      this.addMarker(pickup, 'pickup');
    }

    if (this.destinationLocation) {
      const destination = new maplibregl.LngLat(...this.destinationLocation);
      this.addMarker(destination, 'destination');
    }

    if (this.markers.length === 2) {
      const pickup = this.markers
        .find((m) => m.type === 'pickup')!
        .marker.getLngLat();
      const destination = this.markers
        .find((m) => m.type === 'destination')!
        .marker.getLngLat();
      this.fitMapToMarkers(pickup, destination);
      if (!this.alreadyBooked) {
        this.processLocationInfo(pickup, destination);
      }
    }
  }

  private handleMapClick(lngLat: maplibregl.LngLat): void {
    if (this.markers.length === 2) this.clearMarkers();

    const type = this.markers.some((m) => m.type === 'pickup')
      ? 'destination'
      : 'pickup';
    this.addMarker(lngLat, type);

    if (this.markers.length === 2) {
      const pickup = this.markers
        .find((m) => m.type === 'pickup')!
        .marker.getLngLat();
      const destination = this.markers
        .find((m) => m.type === 'destination')!
        .marker.getLngLat();
      this.fitMapToMarkers(pickup, destination);
      this.processLocationInfo(pickup, destination);
    }
  }

  private addMarker(
    position: maplibregl.LngLat,
    type: 'pickup' | 'destination'
  ): void {
    const el = document.createElement('img');
    el.src = 'https://cdn-icons-png.flaticon.com/512/684/684908.png';
    el.style.width = '30px';
    el.style.height = '30px';
    el.style.transform = 'translate(-50%, -100%)';

    const marker = new maplibregl.Marker({ element: el })
      .setLngLat(position)
      .addTo(this.map);

    this.markers.push({ type, marker });
  }

  private fitMapToMarkers(p1: maplibregl.LngLat, p2: maplibregl.LngLat): void {
    const bounds = new maplibregl.LngLatBounds(p1, p1);
    bounds.extend(p2);
    this.map.fitBounds(bounds, { padding: 100, maxZoom: 15, duration: 1000 });
  }

  private clearMarkers(): void {
    this.markers.forEach((m) => m.marker.remove());
    this.markers = [];
  }

  private async processLocationInfo(
    pickup: maplibregl.LngLat,
    destination: maplibregl.LngLat
  ) {
    const distance = this.calculateDistance(pickup, destination);
    const pickupPlace = await this.reverseGeocode(pickup);
    const destinationPlace = await this.reverseGeocode(destination);
    console.log('Pickup Place:', pickupPlace);
    console.log('Destination Place:', destinationPlace);
    console.log('Distance:', distance, 'km');

    if (!this.alreadyBooked && this.role === 'user') {
      this.confirmModal.showModal(distance);
    } else if (!this.alreadyBooked && this.role === 'driver') {
      // this.rideService.setRideLocations(
      //   [pickup.lng, pickup.lat],
      //   [destination.lng, destination.lat]
      // );
    }
  }

  private async reverseGeocode(lngLat: maplibregl.LngLat): Promise<string> {
    try {
      const url = `https://api.maptiler.com/geocoding/${lngLat.lng},${lngLat.lat}.json?key=3r0AiWi7opOA6NfQ4dbt`;
      const res: any = await this.http.get(url).toPromise();
      return res?.features?.[0]?.place_name || 'Unknown';
    } catch {
      return 'Unknown';
    }
  }

  private calculateDistance(
    p1: maplibregl.LngLat,
    p2: maplibregl.LngLat
  ): number {
    const R = 6371;
    const dLat = this.deg2rad(p2.lat - p1.lat);
    const dLng = this.deg2rad(p2.lng - p1.lng);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.deg2rad(p1.lat)) *
        Math.cos(this.deg2rad(p2.lat)) *
        Math.sin(dLng / 2) ** 2;

    return +(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2);
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
