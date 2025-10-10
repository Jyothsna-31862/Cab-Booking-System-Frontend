import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  // A private BehaviorSubject to hold the current loading state.
  // We initialize it to 'false' (not loading).
  private _loading = new BehaviorSubject<boolean>(false);

  // A public observable for components to subscribe to.
  public readonly loading$ = this._loading.asObservable();

  constructor() {}
  show() {
    this._loading.next(true);
  }

  hide() {
    this._loading.next(false);
  }
}
