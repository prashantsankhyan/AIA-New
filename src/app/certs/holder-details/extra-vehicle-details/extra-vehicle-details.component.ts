
import { Component, Inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';

import { AllApiService } from '../../../_service/all-api.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-extra-vehicle-details',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './extra-vehicle-details.component.html',
  styleUrl: './extra-vehicle-details.component.scss'
})
export class ExtraVehicleDetailsComponent implements OnInit {

  showButton = true;
  addEditHolderForm!: FormGroup;

  submit = false;

  alertMessage = '';
  errorMessage = '';

  dataResponse: any;

  messageSuccess = true;
  showSpiner = true;

  AccountID: any;
  LoginUserName: any;
  HoldingID: any;
  EnteredDateTime: any;
  EnteredBy: any;
  HoldingDetails: any;

  rowClicked: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private router: Router,
    private toastr: ToastrService,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<ExtraVehicleDetailsComponent>
  ) {}

  ngOnInit(): void {

    this.AccountID = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    );

    this.LoginUserName = sessionStorage.getItem('UserName');

    this.HoldingID = this.data?.HoldingID;

    this.makeForm();

    this.load();
  }

  // CREATE FORM
  makeForm(): void {

    this.addEditHolderForm = this.fb.group({

      holdingID: [this.HoldingID || 0],

      input: ['', Validators.required],

      enteredBy: [this.LoginUserName || '']

    });

  }

  // LOAD EXISTING DATA
  load(): void {

    const data = this.data || {};

    this.HoldingID = data.HoldingID ?? null;
    this.AccountID = data.AccountID ?? this.AccountID;

    this.EnteredBy = data.EnteredBy ?? this.LoginUserName;

    this.HoldingDetails = data.HoldingDetails ?? '';

    this.EnteredDateTime = data.EnteredDateTime ?? null;

    if (this.HoldingID !== null) {

      this.showSpiner = false;

      this.addEditHolderForm.patchValue({

        holdingID: this.HoldingID,

        input: this.HoldingDetails,

        enteredBy: this.EnteredBy

      });

    }

  }

  // SUBMIT
  onSubmit(): void {

    this.submit = true;

    if (this.addEditHolderForm.invalid) {

      this.addEditHolderForm.markAllAsTouched();

      return;

    }

    this.showButton = false;
    this.messageSuccess = false;

    const obj = {
      ...this.addEditHolderForm.getRawValue()
    };

    if (this.HoldingID) {
      obj.holdingID = this.HoldingID;
    }

    console.log('ORIGINAL DIALOG DATA:', this.data);

    console.log('FINAL FORM:', this.addEditHolderForm.value);

    console.log('FINAL API PAYLOAD:', obj);

    this.http.addEditData(
      ApiUrl.addFakeVehicle,
      obj
    ).subscribe({

      next: (data: any) => {

        console.log('API RESPONSE:', data);

        // Support both possible response structures
        const response = data?.Data ?? data;

        this.dataResponse =
          response?.Response ?? response?.response;

        this.errorMessage =
          response?.ErrorMessage ?? response?.errorMessage ?? '';

        if (this.dataResponse == 0) {

          this.toastr.error(
            this.errorMessage || 'Unable to save details.',
            '',
            { timeOut: 3000 }
          );

          this.showButton = true;
          this.messageSuccess = true;

          return;

        }

        this.alertMessage =
          this.errorMessage || 'Details saved successfully.';

        this.toastr.success(
          this.alertMessage,
          '',
          { timeOut: 3000 }
        );

        this.dialogRef.close(true);

        this.changeLocation();

      },

      error: (error: any) => {

        console.error('HTTP ERROR:', error);

        this.errorMessage =
          error?.error?.errorMessage ||
          error?.error?.ErrorMessage ||
          'Something went wrong while saving.';

        this.toastr.error(
          this.errorMessage,
          '',
          { timeOut: 3000 }
        );

        this.showButton = true;
        this.messageSuccess = true;

      }

    });

  }

  changeTableRowColor(idx: any): void {

    if (this.rowClicked === idx) {
      this.rowClicked = -1;
    } else {
      this.rowClicked = idx;
    }

  }

  get f() {
    return this.addEditHolderForm.controls;
  }

  onNoClick1(): void {
    this.dialogRef.close();
  }

  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

}
