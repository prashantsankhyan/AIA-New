
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-re-added-data',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  templateUrl: './re-added-data.component.html',
  styleUrl: './re-added-data.component.scss'
})
export class ReAddedDataComponent implements OnInit {

  showSpiner = false;
  submit = false;

  retoreFormForm!: FormGroup;

  alertMessage = '';

  AccountID: any;
  MarkedPolicyID: any;
  ChildPolicyID: any;

  LoginUserName: any;

  Effective = '';
  Expiration = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<ReAddedDataComponent>
  ) {}

  ngOnInit(): void {

    this.AccountID = this.data.AccountID;
    this.MarkedPolicyID = this.data.MarkedPolicyID;
    this.ChildPolicyID = this.data.ChildPolicyID;

    this.LoginUserName = sessionStorage.getItem('UserName') || '';

    this.currentDate();
    this.makeForm();
  }

  // Format date as yyyy-MM-dd
  formatDateForApi(date: Date): string {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Set current Effective and Expiration dates
  currentDate(): void {

    const today = new Date();

    this.Effective = this.formatDateForApi(today);

    const expiry = new Date(
      today.getFullYear() + 1,
      today.getMonth(),
      today.getDate()
    );

    this.Expiration = this.formatDateForApi(expiry);
  }

  // Calculate next year expiration date
  changeNextDate(): void {

    if (!this.Effective) return;

    const date = new Date(this.Effective + 'T00:00:00');

    if (isNaN(date.getTime())) return;

    date.setFullYear(date.getFullYear() + 1);

    this.Expiration = this.formatDateForApi(date);

    this.retoreFormForm.patchValue({
      Expiration: this.Expiration
    });
  }

  // Initialize Form
  makeForm(): void {

    this.retoreFormForm = this.fb.group({

      AccountID: [
        this.AccountID,
        Validators.required
      ],

      MarkedPolicyID: [
        this.MarkedPolicyID
      ],

      ChildPolicyID: [
        this.ChildPolicyID,
        Validators.required
      ],

      Effective: [
        this.Effective,
        Validators.required
      ],

      Expiration: [
        this.Expiration,
        Validators.required
      ],

      CalculteExpiryDay: ['No'],

      UpdateExpiryDayStatusBy: [
        this.LoginUserName
      ]

    });
  }

  // Submit Restore Data
  onSubmit(): void {

    this.submit = true;
    this.alertMessage = '';

    if (this.retoreFormForm.invalid) {

      this.retoreFormForm.markAllAsTouched();

      return;
    }

    const formValue = this.retoreFormForm.getRawValue();

    // Keep dates in ISO date-only format
    const obj = {
      ...formValue,
      Effective: formValue.Effective,
      Expiration: formValue.Expiration
    };

    console.log('Restore API Request:', obj);

    this.showSpiner = true;

    this.http.addEditData(ApiUrl.restoreDeleteData, obj).subscribe({

      next: (data: any) => {

        this.showSpiner = false;

        console.log('Restore API Response:', data);

        if (data?.response === 1 || data?.Response === 1) {

          this.toastr.success(
            'Data restored successfully',
            '',
            { timeOut: 1500 }
          );

          this.dialogRef.close(true);

        } else {

          this.alertMessage =
            data?.errorMessage ||
            data?.ErrorMessage ||
            'Unable to restore data';

          this.showError();
        }
      },

      error: (error: any) => {

        this.showSpiner = false;

        console.error('Restore API Error:', error);

        this.alertMessage =
          error?.error?.errors?.['$.Effective']?.[0] ||
          error?.error?.errors?.model?.[0] ||
          error?.error?.title ||
          'Something went wrong while restoring data';

        this.showError();
      }

    });
  }

  // Form Controls
  get f() {
    return this.retoreFormForm.controls;
  }

  // Error Message
  showError(): void {

    this.toastr.error(
      this.alertMessage,
      '',
      { timeOut: 3000 }
    );
  }

  // Close Dialog
  onNoClick(): void {
    this.dialogRef.close(false);
  }
}
