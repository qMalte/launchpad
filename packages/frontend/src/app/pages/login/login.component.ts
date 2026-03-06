import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ButtonModule, CardModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private router = inject(Router);
  protected authService = inject(AuthService);

  async loginWithPasskey(): Promise<void> {
    const success = await this.authService.authenticateWithPasskey();
    if (success) {
      this.router.navigate(['/dashboard']);
    }
  }
}
