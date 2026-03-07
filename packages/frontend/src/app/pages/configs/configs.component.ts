import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AccordionModule } from 'primeng/accordion';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfigService } from '../../services/config.service';
import {
  ConfigDto,
  ConfigListItemDto,
  CreateConfigDto,
  UpdateConfigDto,
} from '@shipkit/shared';

@Component({
  selector: 'app-configs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    ToastModule,
    ConfirmDialogModule,
    AccordionModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './configs.component.html',
  styleUrl: './configs.component.scss',
})
export class ConfigsComponent implements OnInit {
  protected configService = inject(ConfigService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  showDialog = signal(false);
  showDetailDialog = signal(false);
  isEditing = signal(false);
  jsonError = signal<string | null>(null);

  formData = {
    uuid: '',
    tag: '',
    content: '{\n  \n}',
  };

  selectedConfig: ConfigDto | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  async loadData(): Promise<void> {
    await this.configService.loadConfigs();
  }

  openCreateDialog(): void {
    this.isEditing.set(false);
    this.jsonError.set(null);
    this.formData = { uuid: '', tag: '', content: '{\n  \n}' };
    this.showDialog.set(true);
  }

  async openEditDialog(uuid: string, tag: string): Promise<void> {
    const configs = await this.configService.loadConfigsByUuid(uuid);
    const config = configs.find((c) => c.tag === tag);

    if (config) {
      this.isEditing.set(true);
      this.jsonError.set(null);
      this.selectedConfig = config;
      this.formData = {
        uuid: config.uuid,
        tag: config.tag,
        content: JSON.stringify(config.content, null, 2),
      };
      this.showDialog.set(true);
    }
  }

  async openDetailDialog(uuid: string, tag: string): Promise<void> {
    const configs = await this.configService.loadConfigsByUuid(uuid);
    const config = configs.find((c) => c.tag === tag);

    if (config) {
      this.selectedConfig = config;
      this.showDetailDialog.set(true);
    }
  }

  validateJson(): boolean {
    try {
      JSON.parse(this.formData.content);
      this.jsonError.set(null);
      return true;
    } catch (e) {
      this.jsonError.set(e instanceof Error ? e.message : 'Invalid JSON');
      return false;
    }
  }

  async saveConfig(): Promise<void> {
    if (!this.formData.tag.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Tag is required',
      });
      return;
    }

    if (!this.validateJson()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid JSON content',
      });
      return;
    }

    const content = JSON.parse(this.formData.content);

    if (this.isEditing() && this.selectedConfig) {
      const dto: UpdateConfigDto = { content };

      const result = await this.configService.updateConfig(
        this.selectedConfig.uuid,
        this.selectedConfig.tag,
        dto
      );

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Config updated',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    } else {
      const dto: CreateConfigDto = {
        uuid: this.formData.uuid || undefined,
        tag: this.formData.tag,
        content,
      };

      const result = await this.configService.createConfig(dto);

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Config created',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    }
  }

  confirmDelete(uuid: string, tag: string): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete config "${uuid}:${tag}"?`,
      header: 'Confirm Delete',
      icon: 'fa-solid fa-triangle-exclamation',
      accept: async () => {
        const success = await this.configService.deleteConfig(uuid, tag);
        if (success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Config deleted',
          });
          await this.loadData();
        }
      },
    });
  }

  confirmDeleteAll(uuid: string): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete ALL configs for UUID "${uuid}"?`,
      header: 'Confirm Delete All',
      icon: 'fa-solid fa-triangle-exclamation',
      accept: async () => {
        const success = await this.configService.deleteAllByUuid(uuid);
        if (success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'All configs deleted',
          });
          await this.loadData();
        }
      },
    });
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text);
    this.messageService.add({
      severity: 'info',
      summary: 'Copied',
      detail: 'Copied to clipboard',
    });
  }

  getPublicUrl(uuid: string, tag: string): string {
    return this.configService.getPublicUrl(uuid, tag);
  }
}
