
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-edit-broker',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './add-edit-broker.component.html',
  styleUrl: './add-edit-broker.component.scss'
})
export class AddEditBrokerComponent implements OnInit {

  addEditBrokerForm!: FormGroup;

  BrokerID: any = null;
  LoginUserName: any;

  submit = false;
  isSaving = false;
  showSpiner = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<AddEditBrokerComponent>
  ) {}

  ngOnInit(): void {
    this.LoginUserName = sessionStorage.getItem('UserName');

    this.BrokerID = this.data?.BrokerID ?? this.data?.brokerID ?? null;

    this.makeForm();

    if (this.BrokerID) {
      this.updateCarrier();
    }
  }

  makeForm(): void {
    this.addEditBrokerForm = this.fb.group({
      BrokerID: ['0'],
      AccountName: ['', Validators.required],
      LookUpCode: [''],
      Address1: [''],
      Address2: [''],
      City: [''],
      StateCode: [''],
      ZipCode: [''],
      RegionProvince: [''],
      PrimaryNumber: [''],
      PrimaryEmailAddress: ['', Validators.email],
      WebsiteAddress: [''],
      WebsiteDescription: ['']
    });
  }

  // Get broker details for Edit
  updateCarrier(): void {
    this.showSpiner = true;

    this.http.getAllDataId(ApiUrl.getBrokerById, this.BrokerID).subscribe({
      next: (response: any) => {
        console.log('Broker Details:', response);

        // Support both PascalCase and camelCase API responses
        const broker =
          response?.Brokers?.[0] ??
          response?.brokers?.[0] ??
          response?.Data?.Brokers?.[0] ??
          response?.Data?.brokers?.[0] ??
          response?.data?.brokers?.[0] ??
          response?.data ??
          response;

        if (!broker) {
          this.toastr.error('Broker details not found.');
          this.showSpiner = false;
          return;
        }

        this.addEditBrokerForm.patchValue({
          BrokerID: broker.BrokerID ?? broker.brokerID ?? this.BrokerID,
          AccountName: broker.AccountName ?? broker.accountName ?? '',
          LookUpCode: broker.LookUpCode ?? broker.lookUpCode ?? '',
          Address1: broker.Address1 ?? broker.address1 ?? '',
          Address2: broker.Address2 ?? broker.address2 ?? '',
          City: broker.City ?? broker.city ?? '',
          StateCode: broker.StateCode ?? broker.stateCode ?? '',
          ZipCode: broker.ZipCode ?? broker.zipCode ?? '',
          RegionProvince: broker.RegionProvince ?? broker.regionProvince ?? '',
          PrimaryNumber: broker.PrimaryNumber ?? broker.primaryNumber ?? '',
          PrimaryEmailAddress: broker.PrimaryEmailAddress ?? broker.primaryEmailAddress ?? '',
          WebsiteAddress: broker.WebsiteAddress ?? broker.websiteAddress ?? '',
          WebsiteDescription: broker.WebsiteDescription ?? broker.websiteDescription ?? ''
        });

        this.showSpiner = false;
      },
      error: (error: any) => {
        console.error('Get Broker Error:', error);
        this.showSpiner = false;
        this.toastr.error('Unable to load broker details.');
      }
    });
  }

  // Save / Update Broker
  onSubmit(): void {
    this.submit = true;

    if (this.addEditBrokerForm.invalid || this.isSaving) {
      this.addEditBrokerForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;

    const obj = {
      ...this.addEditBrokerForm.getRawValue(),
      BrokerID: this.BrokerID ?? this.addEditBrokerForm.value.BrokerID ?? '0'
    };

    this.http.addEditData(ApiUrl.addEditBroker, obj).subscribe({
      next: (response: any) => {
        console.log('Save Broker Response:', response);

        const result =
          response?.Data ??
          response?.data ??
          response;

        const status = result?.Response ?? result?.response;

        if (String(status) === '1') {
          const message =
            result?.ErrorMessage ??
            result?.errorMessage ??
            (this.BrokerID ? 'Broker updated successfully.' : 'Broker added successfully.');

          this.toastr.success(message);
          this.dialogRef.close(true);
        } else {
          const message =
            result?.ErrorMessage ??
            result?.errorMessage ??
            'Unable to save broker.';

          this.toastr.error(message);
          this.isSaving = false;
        }
      },
      error: (error: any) => {
        console.error('Save Broker Error:', error);
        this.toastr.error('Something went wrong while saving broker.');
        this.isSaving = false;
      }
    });
  }

  closeModel(): void {
    this.dialogRef.close(false);
  }

  get f() {
    return this.addEditBrokerForm.controls;
  }
}
