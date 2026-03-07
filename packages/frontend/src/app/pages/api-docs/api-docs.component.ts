import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { environment } from '../../../environments/environment';

function getApiUrl(): string {
  if (environment.production) {
    return window.location.origin;
  }
  return environment.apiUrl;
}

@Component({
  selector: 'app-api-docs',
  standalone: true,
  imports: [CommonModule, CardModule, TabViewModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './api-docs.component.html',
  styleUrl: './api-docs.component.scss',
})
export class ApiDocsComponent {
  private messageService = inject(MessageService);

  baseUrl = getApiUrl();

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text);
    this.messageService.add({
      severity: 'info',
      summary: 'Copied',
      detail: 'Command copied to clipboard',
    });
  }
}
