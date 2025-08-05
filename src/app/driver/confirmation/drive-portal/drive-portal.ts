import { MapView } from '../../../shared/map-view/map-view';
import { Component } from '@angular/core';
import { DriveConfirm } from '../drive-confirm/drive-confirm';

@Component({
  selector: 'app-drive-portal',
  imports: [MapView, DriveConfirm],
  templateUrl: './drive-portal.html',
  styleUrl: './drive-portal.scss',
})
export class DrivePortal {}
