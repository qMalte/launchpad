import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MultiSelectModule } from 'primeng/multiselect';
import { ChipModule } from 'primeng/chip';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ReleaseService } from '../../services/release.service';
import { ProjectService } from '../../services/project.service';
import {
  ReleaseDto,
  ReleaseWithProjectsDto,
  CreateReleaseDto,
  UpdateReleaseDto,
  ProjectDto,
} from '@shipkit/shared';

@Component({
  selector: 'app-releases',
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
    MultiSelectModule,
    ChipModule,
    ToastModule,
    ConfirmDialogModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './releases.component.html',
  styleUrl: './releases.component.scss',
})
export class ReleasesComponent implements OnInit {
  protected releaseService = inject(ReleaseService);
  protected projectService = inject(ProjectService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  showDialog = signal(false);
  showDetailDialog = signal(false);
  showProjectsDialog = signal(false);
  isEditing = signal(false);

  formData = {
    name: '',
    version: '',
    notes: '',
    projectUuids: [] as string[],
  };

  selectedProjectUuids: string[] = [];
  selectedRelease: ReleaseWithProjectsDto | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  async loadData(): Promise<void> {
    await Promise.all([
      this.releaseService.loadReleases(),
      this.projectService.loadProjects(),
    ]);
  }

  getProjectOptions(): { label: string; value: string }[] {
    return this.projectService.projects().map((p) => ({
      label: p.name,
      value: p.uuid,
    }));
  }

  openCreateDialog(): void {
    this.isEditing.set(false);
    this.formData = { name: '', version: '', notes: '', projectUuids: [] };
    this.showDialog.set(true);
  }

  openEditDialog(release: ReleaseDto): void {
    this.isEditing.set(true);
    this.selectedRelease = release as ReleaseWithProjectsDto;
    this.formData = {
      name: release.name || '',
      version: release.version,
      notes: release.notes || '',
      projectUuids: [],
    };
    this.showDialog.set(true);
  }

  async openDetailDialog(release: ReleaseDto): Promise<void> {
    const full = await this.releaseService.getRelease(release.uuid);
    if (full) {
      this.selectedRelease = full;
      this.showDetailDialog.set(true);
    }
  }

  async openProjectsDialog(release: ReleaseDto): Promise<void> {
    const full = await this.releaseService.getRelease(release.uuid);
    if (full) {
      this.selectedRelease = full;
      this.selectedProjectUuids = full.projects.map((p) => p.uuid);
      this.showProjectsDialog.set(true);
    }
  }

  async saveRelease(): Promise<void> {
    if (!this.formData.version.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Version is required',
      });
      return;
    }

    if (this.isEditing() && this.selectedRelease) {
      const dto: UpdateReleaseDto = {
        name: this.formData.name || undefined,
        version: this.formData.version,
        notes: this.formData.notes || undefined,
      };

      const result = await this.releaseService.updateRelease(
        this.selectedRelease.uuid,
        dto
      );

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Release updated',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    } else {
      const dto: CreateReleaseDto = {
        name: this.formData.name || undefined,
        version: this.formData.version,
        notes: this.formData.notes || undefined,
        projectUuids:
          this.formData.projectUuids.length > 0
            ? this.formData.projectUuids
            : undefined,
      };

      const result = await this.releaseService.createRelease(dto);

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Release created',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    }
  }

  async saveProjectAssignments(): Promise<void> {
    if (!this.selectedRelease) return;

    const currentUuids = this.selectedRelease.projects.map((p) => p.uuid);
    const toAttach = this.selectedProjectUuids.filter(
      (uuid) => !currentUuids.includes(uuid)
    );
    const toDetach = currentUuids.filter(
      (uuid) => !this.selectedProjectUuids.includes(uuid)
    );

    if (toDetach.length > 0) {
      await this.releaseService.detachProjects(
        this.selectedRelease.uuid,
        toDetach
      );
    }

    if (toAttach.length > 0) {
      await this.releaseService.attachProjects(
        this.selectedRelease.uuid,
        toAttach
      );
    }

    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Projects updated',
    });

    this.showProjectsDialog.set(false);
    await this.loadData();
  }

  confirmDelete(release: ReleaseDto): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete release "${release.version}"?`,
      header: 'Confirm Delete',
      icon: 'fa-solid fa-triangle-exclamation',
      accept: async () => {
        const success = await this.releaseService.deleteRelease(release.uuid);
        if (success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Release deleted',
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
      detail: 'UUID copied to clipboard',
    });
  }
}
