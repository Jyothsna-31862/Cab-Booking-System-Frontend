import { Component } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { PasswordModule } from 'primeng/password';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import {
  FormControl,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

import { InputMaskModule } from 'primeng/inputmask';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-forgot-password',
  imports: [
    InputTextModule,
    FloatLabel,
    IconFieldModule,
    InputIconModule,
    PasswordModule,
    RadioButtonModule,
    FormsModule,
    InputMaskModule,
    ReactiveFormsModule,
    FormsModule,
    SelectModule,
    ButtonModule,
    SelectButtonModule,
    ToastModule,
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
  passwordErrMsg: string = '';

  forgotPasswordForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    newPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(9),
      Validators.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\-])[A-Za-z\d!@#$%^&*()_+{}\[\]:;<>,.?~\\-]{8,}$/
      ),
    ]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  checkValidations() {
    const newPassword = this.forgotPasswordForm.get('newPassword')?.value;
    const confirmPassword =
      this.forgotPasswordForm.get('confirmPassword')?.value;

    if (newPassword !== confirmPassword) {
      this.passwordErrMsg = 'Passwords do not match';
      return false;
    } else {
      this.passwordErrMsg = '';
      if (this.forgotPasswordForm.valid) {
        return true;
      }
    }
    return true;
  }

  onSubmitForgotPasswordForm() {
    if (this.checkValidations()) {
      const formData = this.forgotPasswordForm.value;
      console.log('Form submitted successfully', formData);
      this.forgotPasswordForm.reset();
    } else {
      console.error('Form is invalid or passwords do not match');
    }
  }
}
