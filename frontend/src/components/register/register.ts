import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  standalone: true,
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  statusMessage = '';
  statusColor = '#800000';

  onRegister(): void {
    const user = this.username.trim();
    const mail = this.email.trim();
    const pass = this.password.trim();
    const confirm = this.confirmPassword.trim();

    if (user === '' || mail === '' || pass === '' || confirm === '') {
      this.statusColor = '#800000';
      this.statusMessage = 'Please fill in all fields.';
      return;
    }

    if (pass !== confirm) {
      this.statusColor = '#800000';
      this.statusMessage = 'Passwords do not match.';
      return;
    }

    this.statusColor = '#006400';
    this.statusMessage = 'Account created for ' + user + '.';
  }
}
