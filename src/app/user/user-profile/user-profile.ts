import { Component } from '@angular/core';
import { Card } from 'primeng/card';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { Divider } from 'primeng/divider';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Toast, ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { UserService } from '../../services/user-service';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth-service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-user-profile',
  imports: [
    AvatarModule,
    AvatarGroupModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputNumberModule,
    FormsModule,
    Card,
    CommonModule,
    ButtonModule,
    ToastModule,
    MessageModule,
    ConfirmDialogModule,
  ],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
  providers: [ConfirmationService, MessageService],
})
export class UserProfile {
  enableEditIcon: boolean = false;
  errorMsg: string = '';
  user: User = { fullName: '', email: '', phone: '', password: '', gender: '' };
  newUser: User = {
    fullName: '',
    email: '',
    phone: '',
    password: '',
    gender: '',
  };
  editFullName: boolean = false;
  editEmail: boolean = false;
  editNumber: boolean = false;
  editGender: boolean = false;
  editPassword: boolean = false;

  ngOnInit() {
    this.userService.getUser().subscribe({
      next: (user) => {
        this.user = user;
        this.newUser = { ...user };
      },
      error: (err) => {
        console.error('Failed to load user data:', err);
        this.errorMsg = 'Failed to load user data. Please try again.';
      },
    });
  }

  onClickEditBtn() {
    this.enableEditIcon = !this.enableEditIcon;
  }

  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private authService: AuthService,
    private confirmationService: ConfirmationService
  ) {}

  validate(user: any): boolean {
    if (!user.email || !user.phone || !user.password || !user.gender) {
      this.errorMsg = 'Validation failed: All fields are required.';
      return false;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailRegex.test(user.email)) {
      this.errorMsg = 'Validation failed: Invalid email format.';
      return false;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(user.phone)) {
      this.errorMsg =
        'Validation failed: Invalid phone number format (e.g., must be 10 digits).';
      return false;
    }
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(user.password)) {
      this.errorMsg =
        'Validation failed: Password must be at least 8 characters long and contain a mix of uppercase letters, lowercase letters, numbers, and special characters.';
      return false;
    }

    const allowedGenders = ['male', 'female', 'other'];
    if (!allowedGenders.includes(user.gender.toLowerCase())) {
      this.errorMsg =
        'Validation failed: Invalid gender. Please select from male, female, or other.';
      return false;
    }

    console.log('All complex validations passed!');
    this.errorMsg = '';
    return true;
  }

  onClickSave() {
    const user = {
      fullName: this.user.fullName,
      email: this.newUser.email,
      phone: this.newUser.phone,
      password: this.newUser.password,
      gender: this.newUser.gender,
    };
    if (!this.validate(user)) {
      return this.messageService.add({
        severity: 'error',
        summary: 'Details Failed to Updated',
        detail: 'Your Details Are Failed To Updated.',
      });
    }

    this.userService.updateUserDetails(this.user.userId || '', user).subscribe({
      next: (response) => {
        console.log('User updated successfully:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Details Updated',
          detail: 'Your Details Updated Successfully.',
        });
        this.enableEditIcon = !this.enableEditIcon;
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Details Failed to Updated',
          detail: 'Your Details Are Failed To Updated.',
        });
      },
    });
  }

  edit(value: string) {
    switch (value) {
      case 'email':
        this.editEmail = !this.editEmail;
        console.log(this.newUser.email);
        break;
      case 'number':
        this.editNumber = !this.editNumber;
        break;
      case 'gender':
        this.editGender = !this.editGender;
        break;
      case 'password':
        this.editPassword = !this.editPassword;
        break;
    }
  }

  confirmDelete() {
    this.confirmationService.confirm({
      message:
        'Are you sure you want to delete your account? This action cannot be undone.',
      header: 'Delete Account',
      icon: 'pi pi-exclamation-triangle', // A warning icon

      // Change the "Accept" button to red
      acceptButtonStyleClass: 'p-button-danger',

      // Change the "Reject" button to gray
      rejectButtonStyleClass: 'p-button-secondary',

      accept: () => {
        // This is the accept callback.
        // It's the new home for your original onClickDelete() logic.
        this.executeDelete();
      },
      reject: () => {
        // This is the reject callback.
        // You can optionally add a message if the user cancels.
        this.messageService.add({
          severity: 'info',
          summary: 'Canceled',
          detail: 'Account deletion has been canceled.',
        });
      },
    });
  }

  /**
   * This is your original deletion logic, now in a separate function.
   * It is only called from the confirmDelete() method's accept callback.
   */
  executeDelete() {
    this.userService.deleteUser(this.user.userId || '').subscribe({
      next: (response) => {
        console.log('User deleted:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Account Deleted',
          detail: 'Your account has been deleted successfully.',
        });
        setTimeout(() => {
          this.authService.logout();
          // You can also add navigation here if needed, for example:
          // this.router.navigate(['/login']);
        }, 1000); // Adjust the delay time as needed
      },
      error: (error) => {
        console.error('Delete error:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Delete Failed',
          detail: 'Unable to delete account. Please try again.',
        });
      },
    });
  }
}
