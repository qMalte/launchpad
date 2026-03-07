import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TreeTableModule } from 'primeng/treetable';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabViewModule } from 'primeng/tabview';
import { MessageService, ConfirmationService, TreeNode } from 'primeng/api';
import { ProjectService } from '../../services/project.service';
import {
  ProjectDto,
  ProjectTreeDto,
  CreateProjectDto,
  UpdateProjectDto,
  BuildNumberLogDto,
} from '@shipkit/shared';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    TreeTableModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DropdownModule,
    ToastModule,
    ConfirmDialogModule,
    TabViewModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  protected projectService = inject(ProjectService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  showDialog = signal(false);
  showDetailDialog = signal(false);
  showLogsDialog = signal(false);
  isEditing = signal(false);
  treeNodes = signal<TreeNode[]>([]);
  buildLogs = signal<BuildNumberLogDto[]>([]);

  formData = {
    name: '',
    description: '',
    parentUuid: null as string | null,
  };

  selectedProject: ProjectDto | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  async loadData(): Promise<void> {
    await Promise.all([
      this.projectService.loadProjects(),
      this.projectService.loadProjectTree(),
    ]);
    this.updateTreeNodes();
  }

  updateTreeNodes(): void {
    const tree = this.projectService.projectTree();
    this.treeNodes.set(this.convertToTreeNodes(tree));
  }

  convertToTreeNodes(projects: ProjectTreeDto[]): TreeNode[] {
    return projects.map((p) => ({
      data: p,
      children: this.convertToTreeNodes(p.children),
      expanded: true,
    }));
  }

  getParentOptions(): { label: string; value: string | null }[] {
    const projects = this.projectService.projects();
    const options: { label: string; value: string | null }[] = [
      { label: 'None (Root)', value: null },
    ];

    projects.forEach((p) => {
      if (!this.isEditing() || p.uuid !== this.selectedProject?.uuid) {
        options.push({ label: p.name, value: p.uuid });
      }
    });

    return options;
  }

  openCreateDialog(): void {
    this.isEditing.set(false);
    this.formData = { name: '', description: '', parentUuid: null };
    this.showDialog.set(true);
  }

  openEditDialog(project: ProjectDto): void {
    this.isEditing.set(true);
    this.selectedProject = project;
    this.formData = {
      name: project.name,
      description: project.description || '',
      parentUuid: project.parentUuid,
    };
    this.showDialog.set(true);
  }

  async openDetailDialog(project: ProjectDto): Promise<void> {
    this.selectedProject = project;
    this.showDetailDialog.set(true);
  }

  async openLogsDialog(project: ProjectDto): Promise<void> {
    this.selectedProject = project;
    const logs = await this.projectService.getBuildNumberLogs(project.uuid);
    this.buildLogs.set(logs);
    this.showLogsDialog.set(true);
  }

  async saveProject(): Promise<void> {
    if (!this.formData.name.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Name is required',
      });
      return;
    }

    if (this.isEditing() && this.selectedProject) {
      const dto: UpdateProjectDto = {
        name: this.formData.name,
        description: this.formData.description || undefined,
        parentUuid: this.formData.parentUuid,
      };

      const result = await this.projectService.updateProject(
        this.selectedProject.uuid,
        dto
      );

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Project updated',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    } else {
      const dto: CreateProjectDto = {
        name: this.formData.name,
        description: this.formData.description || undefined,
        parentUuid: this.formData.parentUuid || undefined,
      };

      const result = await this.projectService.createProject(dto);

      if (result) {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Project created',
        });
        this.showDialog.set(false);
        await this.loadData();
      }
    }
  }

  confirmDelete(project: ProjectDto): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${project.name}"?`,
      header: 'Confirm Delete',
      icon: 'fa-solid fa-triangle-exclamation',
      accept: async () => {
        const success = await this.projectService.deleteProject(project.uuid);
        if (success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Project deleted',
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
