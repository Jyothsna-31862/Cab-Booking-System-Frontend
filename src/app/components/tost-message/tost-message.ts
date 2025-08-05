import { Component } from '@angular/core';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Input } from '@angular/core';
import { ResponseStatus } from '../../models/response-status';

@Component({
  selector: 'app-tost-message',
  imports: [ToastModule],
  templateUrl: './tost-message.html',
  styleUrl: './tost-message.scss',
})
export class ToastMessage {
  constructor(private messageService: MessageService) {}

  @Input() response: ResponseStatus = {
    status: '',
    message: '',
  };

  statusList = {
    success: 'success',
    info: 'info',
    warn: 'warn',
    error: 'error',
    contrast: 'contrast',
    secondary: 'secondary',
  };

  ngOnInit() {
    switch (this.response.status) {
      case this.statusList.success:
        this.showSuccess();
        break;
      case this.statusList.info:
        this.showInfo();
        break;
      case this.statusList.warn:
        this.showWarn();
        break;
      case this.statusList.error:
        this.showError();
        break;
      case this.statusList.contrast:
        this.showContrast();
        break;
      case this.statusList.secondary:
        this.showSecondary();
        break;

      default:
        break;
    }
  }

  showSuccess() {
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Message Content',
    });
  }

  showInfo() {
    this.messageService.add({
      severity: 'info',
      summary: 'Info',
      detail: 'Message Content',
    });
  }

  showWarn() {
    this.messageService.add({
      severity: 'warn',
      summary: 'Warn',
      detail: 'Message Content',
    });
  }

  showError() {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Message Content',
    });
  }

  showContrast() {
    this.messageService.add({
      severity: 'contrast',
      summary: 'Error',
      detail: 'Message Content',
    });
  }

  showSecondary() {
    this.messageService.add({
      severity: 'secondary',
      summary: 'Secondary',
      detail: 'Message Content',
    });
  }
}
