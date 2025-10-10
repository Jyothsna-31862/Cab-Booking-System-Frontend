import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoadingService } from '../../services/loading-service';
import { of } from 'rxjs';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let mockAuthService: any;
  let mockRouter: any;
  let mockMessageService: any;
  let mockLoadingService: any;

  beforeEach(async () => {
    mockAuthService = {
      authLogin: jasmine
        .createSpy('authLogin')
        .and.returnValue(
          of({ status: 'success', message: 'Login successful' })
        ),
    };
    mockRouter = { navigate: jasmine.createSpy('navigate') };
    mockMessageService = { add: jasmine.createSpy('add') };
    mockLoadingService = {
      show: jasmine.createSpy('show'),
      hide: jasmine.createSpy('hide'),
    };
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
        { provide: MessageService, useValue: mockMessageService },
        { provide: LoadingService, useValue: mockLoadingService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call authLogin and show success message on valid login', () => {
    spyOn(console, 'log');
    component.loginForm.setValue({
      email: 'test@example.com',
      password: 'Password123!',
    });
    component.onSubmitLoginForm();
    expect(mockAuthService.authLogin).toHaveBeenCalledWith(
      'test@example.com',
      'Password123!'
    );
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'success' })
    );
  });

  it('should show error if login fails', () => {
    mockAuthService.authLogin.and.returnValue(
      of({ status: 'error', message: 'Login failed' })
    );
    component.loginForm.setValue({
      email: 'test@example.com',
      password: 'Password123!',
    });
    component.onSubmitLoginForm();
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'error' })
    );
  });

  it('should show error if form is invalid', () => {
    spyOn(console, 'error');
    component.loginForm.setValue({ email: '', password: '' });
    component.onSubmitLoginForm();
    expect(console.error).toHaveBeenCalled();
  });
});
