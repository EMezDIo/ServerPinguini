import { Component, inject} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports:[FormsModule],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private http = inject(HttpClient);
  private apiUrl = 'https://your-api.com/api/login';

  username = '';
  password = '';
  statusMessage = '';
  statusColor = '#800000';

  onLogin(): void {
    const user = this.username.trim();
    const pass = this.password.trim();

    if (user === '' || pass === '') {
      this.statusColor = '#800000';
      this.statusMessage = 'Please enter both username and password.';
      return;
    }

    this.statusColor = '#000000';
    this.statusMessage = 'Logging in...';

    this.http.post(this.apiUrl, { username: user, password: pass }).subscribe({
      next: (response) => {
        this.statusColor = '#006400';
        this.statusMessage = 'Login successful.';
      },
      error: (err) => {
        this.statusColor = '#800000';
        this.statusMessage = err.error?.message || 'Login failed. Check your credentials.';
      }
    });
  }
}
