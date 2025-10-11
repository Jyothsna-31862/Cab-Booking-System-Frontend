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
import { Footer } from '../../components/footer/footer';
import { Navbar } from '../../components/navbar/navbar';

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
    Footer,
    Navbar,
    ConfirmDialogModule,
  ],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
  providers: [ConfirmationService, MessageService],
})
export class UserProfile {
  enableEditIcon: boolean = false;
  errorMsg: string = '';
  user: User = { fullName: '', email: '', phone: '', gender: '' };
  newUser: User = {
    fullName: '',
    email: '',
    phone: '',
    gender: '',
  };
  editFullName: boolean = false;
  editNumber: boolean = false;
  editGender: boolean = false;

  ngOnInit() {
    this.userService.getUserById(this.userService.getUserId()).subscribe({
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
    if (!user.fullName || !user.phone || !user.gender) {
      this.errorMsg = 'Validation failed: All fields are required.';
      return false;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(user.phone)) {
      this.errorMsg =
        'Validation failed: Invalid phone number format (e.g., must be 10 digits).';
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
      fullName: this.newUser.fullName,
      email: this.user.email,
      phone: this.newUser.phone,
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

        this.user = { ...this.user, ...this.newUser };

        this.editFullName = false;
        this.editNumber = false;
        this.editGender = false;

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
    this.editFullName = false;
    this.editNumber = false;
    this.editGender = false;

    switch (value) {
      case 'fullName':
        this.editFullName = !this.editFullName;
        break;
      case 'number':
        this.editNumber = !this.editNumber;
        break;
      case 'gender':
        this.editGender = !this.editGender;
        break;
    }
  }

  confirmDelete() {
    this.confirmationService.confirm({
      message:
        'Are you sure you want to delete your account? This action cannot be undone.',
      header: 'Delete Account',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary',

      accept: () => {
        this.executeDelete();
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Canceled',
          detail: 'Account deletion has been canceled.',
        });
      },
    });
  }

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
        }, 1000);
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
