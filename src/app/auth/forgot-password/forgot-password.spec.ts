import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ForgotPassword } from './forgot-password';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of } from 'rxjs';

describe('ForgotPassword', () => {
  let component: ForgotPassword;
  let fixture: ComponentFixture<ForgotPassword>;
  let mockAuthService: any;
  let mockRouter: any;
  let mockMessageService: any;

  beforeEach(async () => {
    mockAuthService = {
      resetPassword: jasmine
        .createSpy('resetPassword')
        .and.returnValue(
          of({ status: 'success', message: 'Password reset successful' })
        ),
    };
    mockRouter = { navigate: jasmine.createSpy('navigate') };
    mockMessageService = { add: jasmine.createSpy('add') };
    await TestBed.configureTestingModule({
      imports: [ForgotPassword],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
        { provide: MessageService, useValue: mockMessageService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ForgotPassword);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show error if passwords do not match', () => {
    component.forgotPasswordForm.setValue({
      email: 'test@example.com',
      newPassword: 'Password123!',
      confirmPassword: 'Password1234!',
    });
    const valid = component.checkValidations();
    expect(valid).toBe(false);
    expect(component.passwordErrMsg).toBe('Passwords do not match');
  });

  it('should return true if form is valid and passwords match', () => {
    component.forgotPasswordForm.setValue({
      email: 'test@example.com',
      newPassword: 'Password123!',
      confirmPassword: 'Password123!',
    });
    const valid = component.checkValidations();
    expect(valid).toBe(true);
    expect(component.passwordErrMsg).toBe('');
  });

  it('should call resetPassword and show success message on valid submit', () => {
    spyOn(console, 'log');
    component.forgotPasswordForm.setValue({
      email: 'test@example.com',
      newPassword: 'Password123!',
      confirmPassword: 'Password123!',
    });
    component.onSubmitForgotPasswordForm();
    expect(mockAuthService.resetPassword).toHaveBeenCalledWith(
      'test@example.com',
      'Password123!'
    );
    expect(mockMessageService.add).toHaveBeenCalledWith(
      jasmine.objectContaining({ severity: 'success' })
    );
  });

  it('should show error if form is invalid', () => {
    spyOn(console, 'error');
    component.forgotPasswordForm.setValue({
      email: '',
      newPassword: '',
      confirmPassword: '',
    });
    component.onSubmitForgotPasswordForm();
    expect(console.error).toHaveBeenCalled();
  });
});
