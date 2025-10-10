import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject } from 'rxjs';
import { Navbar } from './navbar';
import { AuthService } from '../../services/auth-service';
import { UserService } from '../../services/user-service';
import { DriverService } from '../../services/driver-service';
import { User } from '../../models/user';
import { Driver } from '../../models/driver';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let mockAuthService: jasmine.SpyObj<AuthService>;
  let mockUserService: jasmine.SpyObj<UserService>;
  let mockDriverService: jasmine.SpyObj<DriverService>;
  let isLoggedInSubject: BehaviorSubject<boolean>;
  let userRoleSubject: BehaviorSubject<string>;

  const mockDriver: Driver = {
    driverId: 'driver-d02bvrndu',
    fullName: 'sai raj',
    email: 'sai@gmail.com',
    phone: '0987654321',
    vehicleName: 'Maruti Suzuki',
    vehicleNumber: 'AP35TS2341',
    carSeater: '5',
    licenceNumber: 'AP0420150012345',
    password: 'qweASD@123',
    isAvailable: true,
    gender: 'male',
    rating: 4,
    role: 'driver',
  };

  const mockUser: User = {
    fullName: 'Maneesh',
    email: 'qwe@gmail.com',
    phone: '1234567806',
    password: 'ASDqwe123@',
    gender: 'male',
    code: 1234,
    role: 'user',
    userId: 'user-eo7y4ivaz',
  };

  beforeEach(async () => {
    isLoggedInSubject = new BehaviorSubject<boolean>(false);
    userRoleSubject = new BehaviorSubject<string>('');

    mockAuthService = jasmine.createSpyObj('AuthService', ['logout'], {
      isLoggedIn$: isLoggedInSubject.asObservable(),
      userRole$: userRoleSubject.asObservable(),
    });

    mockUserService = jasmine.createSpyObj('UserService', ['getUser']);
    mockDriverService = jasmine.createSpyObj('DriverService', ['getDriver']);

    await TestBed.configureTestingModule({
      imports: [Navbar, RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UserService, useValue: mockUserService },
        { provide: DriverService, useValue: mockDriverService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update role when user logs in as driver', () => {
    mockDriverService.getDriver.and.returnValue(of(mockDriver));

    isLoggedInSubject.next(true);
    userRoleSubject.next('driver');

    fixture.detectChanges();

    expect(component.isLoggedIn).toBe(true);
    expect(component.role).toBe('driver');
  });

  it('should update role when user logs in as user', () => {
    mockUserService.getUser.and.returnValue(of(mockUser));

    isLoggedInSubject.next(true);
    userRoleSubject.next('user');

    fixture.detectChanges();

    expect(component.isLoggedIn).toBe(true);
    expect(component.role).toBe('user');
  });

  it('should handle logout', () => {
    component.confirmLogout();
    expect(mockAuthService.logout).toHaveBeenCalled();
  });

  it('should toggle menu', () => {
    expect(component.isMenuOpen).toBe(false);
    component.toggleMenu();
    expect(component.isMenuOpen).toBe(true);
  });

  it('should show correct navigation items for guests', () => {
    component.isLoggedIn = false;
    fixture.detectChanges();
    expect(component.navItems.guest).toBeDefined();
    expect(component.navItems.guest.length).toBeGreaterThan(0);
  });
});
