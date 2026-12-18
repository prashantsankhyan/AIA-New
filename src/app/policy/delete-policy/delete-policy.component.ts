
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';

@Component({
  selector: 'app-delete-policy',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './delete-policy.component.html',
  styleUrl: './delete-policy.component.scss'
})
export class DeletePolicyComponent implements OnInit {

  deleteForm!: FormGroup;

  showSpiner = false;
  submit = false;

  ChildPolicyID: number = 0;
  LoginUserName: string = '';

  alertMessage = '';
  errorMessage = '';
messageSuccess = true;
  ExpirationDate: string = '';

  deleteReasons: string[] = [
    'Cancelled - General',
    'cancelled - Insured Request',
    'Cancelled - Non Payment',
    'Cancellation - Pending',
    'Cancellation - Processed',
    'cancelled - Rewritten',
    'Entered in Error/Clean-up',
    'Policy Marketed',
    'New bussiness',
    'Non - Review',
    'Non - Renew of new business by company',
    'Non - Renew of new business by insured',
    'Non - Renew of renewal by company',
    'Non - Renew of renewal by insured',
    'New Bussiness Quote',
    'Policy Lapse - Autolapse',
    'Policy Lapse - Lost Business',
    'Policy Lapse - Rebroke',
    'Policy Lapse - Revoked',
    'Quote Not Taken',
    'Reinstatement',
    'Renewal',
    'Rewrite',
    'Database Synchronization',
    'Client review',
    'Under Review',
    'Non Paying',
    'It Self',
    'Policy Line Adjustment',
    'Unreported Driver',
    'Unreported Unit',
    'Hazmat Material',
    'Telematics Cameras /ELD',
    'Material Change Risk',
    'Team Driving'
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    public dialogRef: MatDialogRef<DeletePolicyComponent>,
    private router: Router,
    private toastr: ToastrService
  ) {}

  // =========================================
  // INITIALIZATION
  // =========================================

  ngOnInit(): void {

    this.ChildPolicyID = Number(this.data?.ChildPolicyID) || 0;

    this.LoginUserName = sessionStorage.getItem('UserName') || '';

    this.currentDate();
    this.makeForm();

    console.log('ChildPolicyID:', this.ChildPolicyID);

  }

  // =========================================
  // CURRENT DATE
  // =========================================

  currentDate(): void {

    const date = new Date();

    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();

    this.ExpirationDate = `${month}/${day}/${year}`;

  }

  // =========================================
  // CREATE FORM
  // =========================================

  makeForm(): void {

    this.deleteForm = this.fb.group({

      ChildPolicyID: [this.ChildPolicyID],

      UserName: [this.LoginUserName],

      DeleteReason: ['', Validators.required],

      ExpirationDate: [null],

      DeletedBy: [this.LoginUserName]

    });

  }

  // =========================================
  // FORMAT DATE
  // =========================================

  formatDate(value: any): string | null {

    if (!value) {
      return null;
    }

    const date = new Date(value);

    if (isNaN(date.getTime())) {
      return null;
    }

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}T00:00:00`;

  }

  // =========================================
  // DELETE POLICY
  // =========================================

  deleteRecord(): void {

    this.submit = true;

    if (this.deleteForm.invalid) {

      this.deleteForm.markAllAsTouched();

      return;

    }

    if (!this.ChildPolicyID) {

      this.toastr.error('Child Policy ID not found', 'Error');

      return;

    }

    const formValue = this.deleteForm.getRawValue();

    const expirationDate = this.formatDate(formValue.ExpirationDate);

    if (formValue.ExpirationDate && !expirationDate) {

      this.toastr.error('Invalid expiration date', 'Error');

      return;

    }

    // Direct API request without model wrapper
    const request = {

      ChildPolicyID: this.ChildPolicyID,

      UserName: this.LoginUserName,

      DeleteReason: formValue.DeleteReason,

      ExpirationDate: expirationDate,

      DeletedBy: this.LoginUserName

    };

    console.log('Delete Policy Request:', request);

    this.showSpiner = true;

    this.http.addEditDataNew(ApiUrl.deletePolicy, request).subscribe({

      next: (response: any) => {

        this.showSpiner = false;

        console.log('Delete Policy Response:', response);

        // Handle lowercase API response
        if (response?.response == 1) {

          this.toastr.success(
            response?.errorMessage || 'Policy deleted successfully',
            'Success',
            { timeOut: 3000 }
          );

          this.closeModel();

          this.changeLocation();

        } else {

          this.toastr.error(
            response?.errorMessage || 'Unable to delete policy',
            'Error',
            { timeOut: 3000 }
          );

        }

      },

      error: (error: any) => {

        this.showSpiner = false;

        console.error('Delete Policy API Error:', error);

        const validationErrors = error?.error?.errors;

        this.errorMessage =
          validationErrors?.['$.ExpirationDate']?.[0] ||
          validationErrors?.['$.model.ExpirationDate']?.[0] ||
          validationErrors?.['model']?.[0] ||
          error?.error?.title ||
          'Something went wrong while deleting policy';

        this.toastr.error(
          this.errorMessage,
          'API Error',
          { timeOut: 4000 }
        );

      }

    });

  }

  // =========================================
  // FORM VALIDATION
  // =========================================

  get f() {
    return this.deleteForm.controls;
  }

  // =========================================
  // REFRESH CURRENT ROUTE
  // =========================================

  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

  // =========================================
  // CLOSE DIALOG
  // =========================================

  closeModel(): void {

    this.dialogRef.close();

  }

  closeComponent(): void {

    this.dialogRef.close();

  }

  onNoClick(): void {

    this.dialogRef.close();

  }

}
