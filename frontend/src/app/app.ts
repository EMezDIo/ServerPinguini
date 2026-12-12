import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Login } from '../components/login/login';
import { Register } from '../components/register/register';
import { Dashboard } from '../components/dashboard/dashboard';
import { NewDashboard } from '../components/new-dashboard/new-dashboard';

@Component({
  imports: [RouterOutlet, Login, Register, Dashboard, NewDashboard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
}
