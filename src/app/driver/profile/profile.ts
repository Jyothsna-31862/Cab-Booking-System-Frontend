import { Component } from '@angular/core';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { FileUploadModule } from 'primeng/fileupload';
import { SideBar } from '../../components/side-bar/side-bar';

@Component({
  selector: 'app-driver-profile',
  standalone: true,
  imports: [
    FileUploadModule,
    AvatarModule,
    AvatarGroupModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputNumberModule,
    FormsModule,
    CommonModule,
    ButtonModule,
    MessageModule,
    SideBar,
  ],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss'], // Corrected property
})
export class Profile {
  isSidebarOpen = false;
  private readonly lgBreakpoint = 1024;
  editMode = false;
  errorMsg = '';
  genderOptions = ['Male', 'Female', 'Other'];
  carSeaterOptions = ['5-Seater', '7-Seater', 'Mini'];

  driver = {
    fullName: 'Yelamma Jones',
    location: 'Thiruporur, Tamil Nadu',
    email: 'yelamma@gmail.com',
    gender: '',
    phone: '9978543265',
    password: 'Maneesh@1227',
    vehicleName: 'Toyota Innova',
    vehicleNumber: 'TN25AB1234',
    carSeater: '',
    licenceNumber: 'TN2024DR1234567',
    vehicleImages: [
      'https://images.carexpert.com.au/resize/3000/-/app/uploads/2023/06/2023-Mahindra-XUV700-overseas-review-85.jpg',
    ],
    profilePicUrl: 'https://example.com/avatar.jpg',
  };

  updatedDriver = { ...this.driver };

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    this.updatedDriver = { ...this.driver };
  }

  handleUpload(event: any): void {
    console.log('File uploaded:', event);
  }

  saveChanges(): void {
    if (!this.validate(this.updatedDriver)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Failed',
        detail: this.errorMsg,
      });
      return;
    }

    this.driver = { ...this.updatedDriver };
    this.editMode = false;

    this.messageService.add({
      severity: 'success',
      summary: 'Changes Saved',
      detail: 'Driver profile updated successfully.',
    });

    console.log('Profile updated:', this.driver);
  }

  validate(user: typeof this.updatedDriver): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    const phoneRegex = /^\d{10}$/;
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    const allowedGenders = ['male', 'female', 'other'];

    if (!user.fullName || user.fullName.trim().length === 0) {
      this.errorMsg = 'Full name is required.';
      return false;
    }

    if (!user.location || user.location.trim().length === 0) {
      this.errorMsg = 'Location is required.';
      return false;
    }

    if (!emailRegex.test(user.email)) {
      this.errorMsg = 'Invalid email format.';
      return false;
    }
    if (!phoneRegex.test(user.phone)) {
      this.errorMsg = 'Phone number must be 10 digits.';
      return false;
    }
    if (!passwordRegex.test(user.password)) {
      this.errorMsg =
        'Password must have at least 8 characters, including uppercase, lowercase, number, and special symbol.';
      return false;
    }
    if (!allowedGenders.includes(user.gender.toLowerCase())) {
      this.errorMsg = 'Gender must be male, female, or other.';
      return false;
    }

    this.errorMsg = '';
    return true;
  }

  enableEdit(): void {
    // Add any specific logic here if needed
  }
}
