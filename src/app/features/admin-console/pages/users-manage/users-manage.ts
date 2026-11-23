import { Component, inject, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-users-manage',
  template: `
    <h1>Agents & Staff</h1>
    <table border="1" cellpadding="8" cellspacing="0" width="100%">
      <thead>
        <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
      </thead>
      <tbody>
        @for (u of admin.users(); track u.id) {
          <tr>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.role }}</td>
            <td>{{ u.isActive === false ? 'Deactivated' : 'Active' }}</td>
            <td>
              @if (u.isActive !== false) {
                <button (click)="admin.deactivateUser(u.id).subscribe()">Deactivate</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `
})
export class UsersManage implements OnInit {
  admin = inject(AdminService);
  ngOnInit() { this.admin.loadUsers(); }
}
