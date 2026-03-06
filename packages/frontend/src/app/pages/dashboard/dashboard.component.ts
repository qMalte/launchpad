import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="dashboard">
      <h2>Dashboard</h2>
      <p>Welcome to ShipKit - Release and Config Management System</p>
    </div>
  `,
  styles: [`
    .dashboard h2 {
      margin-bottom: 16px;
    }
  `],
})
export class DashboardComponent {}
