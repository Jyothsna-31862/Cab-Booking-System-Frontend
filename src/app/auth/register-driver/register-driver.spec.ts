import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterDriver } from './register-driver';
import { DriverService } from '../../services/driver-service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoadingService } from '../../services/loading-service';
import { of, throwError } from 'rxjs';

describe('RegisterDriver', () => {
  let component: RegisterDriver;
  let fixture: ComponentFixture<RegisterDriver>;
  let mockDriverService: any;
  let mockRouter: any;
  let mockMessageService: any;
  let mockLoadingService: any;

  beforeEach(async () => {
    mockDriverService = {
      registerDriver: jasmine
        .createSpy('registerDriver')
        .and.returnValue(
          of({ status: 'success', message: 'Registered successfully' })
        ),
    };
    mockRouter = { navigate: jasmine.createSpy('navigate') };
    mockMessageService = { add: jasmine.createSpy('add') };
    mockLoadingService = {
      show: jasmine.createSpy('show'),
      hide: jasmine.createSpy('hide'),
    };
    await TestBed.configureTestingModule({
      imports: [RegisterDriver],
      providers: [
        { provide: DriverService, useValue: mockDriverService },
        { provide: Router, useValue: mockRouter },
        { provide: MessageService, useValue: mockMessageService },
        { provide: LoadingService, useValue: mockLoadingService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RegisterDriver);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show error if passwords do not match', () => {
    component.driverForm.setValue({
      fullName: 'Test Driver',
      email: 'test@example.com',
      phone: '1234567890',
      vehicleNumber: 'AP35TS2341',
      vehicleName: 'Car',
      carSeater: '4',
      licenceNumber: 'AP0420150012345',
      password: 'Password123!',
      reEnterPassword: 'Password1234!',
      gender: 'male',
      termsAndConditions: true,
    });
    const valid = component.checkValidations();
    expect(valid).toBe(false);
    expect(component.passwordErrMsg).toBe('*Incorrect Password');
  });

  it('should call registerDriver and show success message on valid submit', () => {
    component.driverForm.setValue({
      fullName: 'Test Driver',
      email: 'test@example.com',
      phone: '1234567890',
      vehicleNumber: 'AP35TS2341',
      vehicleName: 'Car',
      carSeater: '4',
      licenceNumber: 'AP0420150012345',
      password: 'Password123!',
      reEnterPassword: 'Password123!',
      gender: 'male',
      termsAndConditions: true,
    });
    component.onSubmitdriverForm();
    expect(mockDriverService.registerDriver).toHaveBeenCalled();
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'success' })
    );
  });

  it('should show error if registration fails', () => {
    mockDriverService.registerDriver.and.returnValue(
      throwError(() => ({ status: 'error', message: 'Registration failed' }))
    );
    component.driverForm.setValue({
      fullName: 'Test Driver',
      email: 'test@example.com',
      phone: '1234567890',
      vehicleNumber: 'AP35TS2341',
      vehicleName: 'Car',
      carSeater: '4',
      licenceNumber: 'AP0420150012345',
      password: 'Password123!',
      reEnterPassword: 'Password123!',
      gender: 'male',
      termsAndConditions: true,
    });
    component.onSubmitdriverForm();
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'error' })
    );
  });
});
