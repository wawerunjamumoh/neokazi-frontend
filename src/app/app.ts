import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <nav style="padding: 1rem; background: #f3f4f6; display: flex; justify-content: space-between;">
      <span><strong>PropertyHub</strong></span>
      <div>
        @if (auth.isAuthenticated()) {
          <span>Logged in as: <strong>{{ auth.currentUser()?.name }}</strong> ({{ auth.userRole() }})</span>
          <button (click)="auth.logout()" style="margin-left: 1rem;">Logout</button>
        } @else {
          <span>Guest Mode</span>
        }
      </div>
    </nav>

    <router-outlet />
  `
})
export class AppComponent {
  auth = inject(AuthService);
}
