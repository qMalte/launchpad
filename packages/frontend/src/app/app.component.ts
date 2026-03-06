import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="header">
      <nav class="nav container">
        <h1 class="logo">ShipKit</h1>
        <ul class="nav-links">
          <li><a routerLink="/">Dashboard</a></li>
        </ul>
      </nav>
    </header>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .header {
      background: #1a1a2e;
      color: white;
      padding: 16px 0;
    }
    .nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
    }
    .nav-links {
      display: flex;
      list-style: none;
      gap: 24px;
    }
    .nav-links a {
      color: white;
      text-decoration: none;
    }
    .nav-links a:hover {
      text-decoration: underline;
    }
    main {
      padding-top: 24px;
    }
  `],
})
export class AppComponent {
  title = 'ShipKit';
}
