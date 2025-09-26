import { Component, ChangeDetectorRef } from '@angular/core';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { FileUploadModule } from 'primeng/fileupload';
import { SideBar } from '../../components/side-bar/side-bar';
import { DriverService } from '../../services/driver-service';
import { Driver } from '../../models/driver';
import { AuthService } from '../../services/auth-service';
import { ConfirmDialog, ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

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
    ConfirmDialogModule,
    ToastModule,
  ],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss'],
  providers: [MessageService, ConfirmationService],
})
export class Profile {
  isSidebarOpen = false;
  private readonly lgBreakpoint = 1024;
  editMode = false;
  driverId = '';
  errorMsg = '';
  genderOptions = ['Male', 'Female', 'Other'];
  carSeaterOptions = ['5', '7', '4'];
  location: string = 'Chennai, Tamil Nadu, India';
  profilePicUrl =
    'https://primefaces.org/cdn/primeng/images/demo/avatar/amyelsner.png';
  driver: Driver = {
    fullName: '',
    email: '',
    gender: '',
    phone: '',
    password: '',
    vehicleName: '',
    vehicleNumber: '',
    carSeater: '',
    licenceNumber: '',
    rating: 4.5,
    isAvailable: true,
    role: 'driver',
  };

  updatedDriver = { ...this.driver };

  constructor(
    private messageService: MessageService,
    private driverService: DriverService,
    private crd: ChangeDetectorRef,
    private authService: AuthService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;

    this.driverService.getDriver().subscribe({
      next: (driver) => {
        this.driver = driver;
        this.driverId = driver.driverId || '';
        this.updatedDriver = { ...driver };
      },
    });
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    this.updatedDriver = { ...this.driver };
    this.crd.detectChanges();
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
    this.driverService
      .updateDriverDetails(this.driver.driverId || '', this.driver)
      .subscribe({
        next: (response) => {
          console.log('Driver updated successfully:', response);
          this.messageService.add({
            severity: 'success',
            summary: 'Profile Updated',
            detail: 'Your profile has been updated successfully.',
          });
          this.driverService.setDriver(this.driver);
        },
      });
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

    if (!this.location || this.location.trim().length === 0) {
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
    if (!allowedGenders.includes(user.gender.toLowerCase())) {
      this.errorMsg = 'Gender must be male, female, or other.';
      return false;
    }

    this.errorMsg = '';
    return true;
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
        this.deleteAccount();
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

  deleteAccount() {
    this.driverService.deleteDriver(this.driver.email).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Account Deleted',
          detail: 'Your account has been successfully deleted.',
        });
        this.authService.logout();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Delete Failed',
          detail: 'There was a problem deleting your account.',
        });
        console.error(err);
      },
    });
  }
}
