
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

import { MaterialModule } from '../sharingModule/material/material.module';
import { AllApiService } from '../_service/all-api.service';
import { ApiUrl } from '../_core/apiUrl';

interface LoginDetail {
  loginID: number;
  userName: string;
  emailID: string;
  team: string;
  teamType: string;
  permissionGranted: boolean;
  saving?: boolean;
}

@Component({
  selector: 'app-login-permission',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './login-permission.component.html',
  styleUrl: './login-permission.component.scss'
})
export class LoginPermissionComponent implements OnInit {

  showSpiner = false;

  searchText = '';

  listOfAllLoginDetail: LoginDetail[] = [];

  addEditRegistrationForm!: FormGroup;

  submit = false;

  constructor(
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.makeForm();
    this.getAllLoginList();
  }

  makeForm(): void {
    this.addEditRegistrationForm = this.fb.group({
      LoginID: ['0'],
      PermissionGranted: [false, Validators.required]
    });
  }

  // Search Filter
  get filteredLoginList(): LoginDetail[] {

    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.listOfAllLoginDetail;
    }

    return this.listOfAllLoginDetail.filter(user =>
      user.userName?.toLowerCase().includes(search) ||
      user.emailID?.toLowerCase().includes(search) ||
      user.team?.toLowerCase().includes(search) ||
      user.teamType?.toLowerCase().includes(search) ||
      user.loginID?.toString().includes(search)
    );
  }

  // Get All Login Users
  getAllLoginList(): void {

    this.showSpiner = true;

    this.http.getAllData(ApiUrl.getALlLogin).subscribe({

      next: (data: any) => {

        const response = data.Data ?? data;

        if (response.response === 1 || response.Response === 1) {

          this.listOfAllLoginDetail = (response.loginDetail || []).map(
            (user: LoginDetail) => ({
              ...user,
              permissionGranted: user.permissionGranted === true
            })
          );

        } else {

          this.listOfAllLoginDetail = [];

          this.toastr.error(
            response.errorMessage || 'Unable to load login users.'
          );
        }

        this.showSpiner = false;
      },

      error: (error) => {

        console.error('Login List Error:', error);

        this.showSpiner = false;

        this.toastr.error('Unable to load login users.');
      }

    });
  }

  // Update Permission ON / OFF
  updatePermission(user: LoginDetail, event: Event): void {

    const checkbox = event.target as HTMLInputElement;

    const previousPermission = user.permissionGranted;

    const newPermission = checkbox.checked;

    if (previousPermission === newPermission) {
      return;
    }

    user.permissionGranted = newPermission;
    user.saving = true;

    const obj = {
      loginId: Number(user.loginID),
      permissionGranted: newPermission
    };

    console.log('Permission Update:', obj);

    this.http.addEditDataNew(ApiUrl.getPermissionToLogin, obj).subscribe({

      next: (data: any) => {

        const response = data.Data ?? data;

        user.saving = false;

        if (response.response == 1 || response.Response == 1) {

          this.toastr.success(
            `${user.userName}: Permission ${newPermission ? 'Granted' : 'Revoked'} successfully.`
          );

        } else {

          user.permissionGranted = previousPermission;

          this.toastr.error(
            response.errorMessage ||
            response.ErrorMessage ||
            'Permission update failed.'
          );
        }

      },

      error: (error) => {

        console.error('Permission Update Error:', error);

        user.permissionGranted = previousPermission;

        user.saving = false;

        this.toastr.error('Unable to update permission.');

      }

    });

  }

  // Statistics
  get totalUsers(): number {
    return this.listOfAllLoginDetail.length;
  }

  get grantedUsers(): number {
    return this.listOfAllLoginDetail.filter(
      user => user.permissionGranted
    ).length;
  }

  get deniedUsers(): number {
    return this.totalUsers - this.grantedUsers;
  }

}
