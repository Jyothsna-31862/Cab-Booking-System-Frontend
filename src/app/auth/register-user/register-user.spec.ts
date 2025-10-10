import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterUser } from './register-user';
import { UserService } from '../../services/user-service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoadingService } from '../../services/loading-service';
import { of, throwError } from 'rxjs';

describe('RegisterUser', () => {
  let component: RegisterUser;
  let fixture: ComponentFixture<RegisterUser>;
  let mockUserService: any;
  let mockRouter: any;
  let mockMessageService: any;
  let mockLoadingService: any;

  beforeEach(async () => {
    mockUserService = {
      registerUser: jasmine
        .createSpy('registerUser')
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
      imports: [RegisterUser],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: Router, useValue: mockRouter },
        { provide: MessageService, useValue: mockMessageService },
        { provide: LoadingService, useValue: mockLoadingService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RegisterUser);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show error if form is invalid', () => {
    spyOn(console, 'log');
    component.userForm.setValue({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      reEnterPassword: '',
      gender: 'male',
      termsAndConditions: false,
    });
    component.onSubmitUserForm();
    expect(console.log).toHaveBeenCalledWith('Validation Failed');
  });

  it('should call registerUser and show success message on valid submit', () => {
    component.userForm.setValue({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      password: 'Password123!',
      reEnterPassword: 'Password123!',
      gender: 'male',
      termsAndConditions: true,
    });
    component.onSubmitUserForm();
    expect(mockUserService.registerUser).toHaveBeenCalled();
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'success' })
    );
  });

  it('should show error if registration fails', () => {
    mockUserService.registerUser.and.returnValue(
      throwError(() => ({ status: 'error', message: 'Registration failed' }))
    );
    component.userForm.setValue({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      password: 'Password123!',
      reEnterPassword: 'Password123!',
      gender: 'male',
      termsAndConditions: true,
    });
    component.onSubmitUserForm();
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'error' })
    );
  });
});
