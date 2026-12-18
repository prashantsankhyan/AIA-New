
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';

import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterModule } from '@angular/router';
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-edit-carrier',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    NgbAlertModule
  ],
  templateUrl: './add-edit-carrier.component.html',
  styleUrl: './add-edit-carrier.component.scss'
})
export class AddEditCarrierComponent implements OnInit {

  showSpiner = false;
  submit = false;
  messageSuccess = true;

  alertMessage = '';

  addEditCarrierForm!: FormGroup;

  carrierId: any = null;
  LoginUserName: any;

  CarrierName = '';
  listCarrierName: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddEditCarrierComponent>
  ) { }

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    this.LoginUserName = sessionStorage.getItem('UserName');

    this.carrierId = this.data?.carrierId ?? null;

    this.makeForm();

    if (this.carrierId) {
      this.updateCarrier();
    }

  }

  // ==========================================
  // CREATE FORM
  // ==========================================

  makeForm(): void {

    this.addEditCarrierForm = this.fb.group({

      ID: ['0'],

      AccountName: [''],

      CarrierName: ['', Validators.required],

      LookUpCode: [''],

      TypeofCompany: [''],

      Phone: [''],

      EmailID: [''],

      FaxNo: [''],

      Country: [''],

      State: [''],

      City: [''],

      ZIP: [''],

      Description: [''],

      Comments: [''],

      NAIC: [''],

      Address: [''],

      Website: [''],

      EnteredBy: [this.LoginUserName],

      IsDeleted: [null],

      UpdatedBy: [''],

      CarrierPrimaryDetail: this.fb.array([
        this.moreEmployeeDetails()
      ])

    });

  }

  // ==========================================
  // PRIMARY CONTACT FORM
  // ==========================================

  moreEmployeeDetails(): FormGroup {

    return this.fb.group({

      Name: [''],

      Designation: [''],

      PhoneNo: [''],

      EmailID: ['']

    });

  }

  get employeeFormArr(): FormArray {

    return this.addEditCarrierForm.get('CarrierPrimaryDetail') as FormArray;

  }

  addEmployeeDetailsRow(): void {

    this.employeeFormArr.push(this.moreEmployeeDetails());

  }

  removeEmployee(index: number): void {

    if (index >= 1) {
      this.employeeFormArr.removeAt(index);
    }

  }

  // ==========================================
  // LOAD CARRIER FOR EDIT
  // ==========================================

  updateCarrier(): void {

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getCarrierById,
      this.carrierId
    ).subscribe({

      next: (data: any) => {

        this.showSpiner = false;

        const carrier =
          data?.carrier?.[0] ??
          data?.Carrier?.[0] ??
          data?.data?.carrier?.[0] ??
          data?.data?.Carrier?.[0];

        if (!carrier) {

          this.toastr.error('Carrier details not found');

          return;

        }

        this.addEditCarrierForm.patchValue({

          ID: carrier.id ?? carrier.ID ?? '0',

          AccountName: carrier.accountName ?? carrier.AccountName ?? '',

          CarrierName: carrier.carrierName ?? carrier.CarrierName ?? '',

          LookUpCode: carrier.lookUpCode ?? carrier.LookUpCode ?? '',

          TypeofCompany: carrier.typeofCompany ?? carrier.TypeofCompany ?? '',

          Phone: carrier.phone ?? carrier.Phone ?? '',

          EmailID: carrier.emailID ?? carrier.EmailID ?? '',

          FaxNo: carrier.faxNo ?? carrier.FaxNo ?? '',

          Country: carrier.country ?? carrier.Country ?? '',

          State: carrier.state ?? carrier.State ?? '',

          City: carrier.city ?? carrier.City ?? '',

          ZIP: carrier.zip ?? carrier.ZIP ?? '',

          Description: carrier.description ?? carrier.Description ?? '',

          Comments: carrier.comments ?? carrier.Comments ?? '',

          NAIC: carrier.naic ?? carrier.NAIC ?? '',

          Address: carrier.address ?? carrier.Address ?? '',

          Website: carrier.website ?? carrier.Website ?? '',

          EnteredBy: carrier.enteredBy ?? carrier.EnteredBy ?? this.LoginUserName,

          IsDeleted: carrier.isDeleted ?? carrier.IsDeleted ?? '',

          UpdatedBy: carrier.updatedBy ?? carrier.UpdatedBy ?? ''

        });

        // Load primary contact details

        const details =
          carrier.carrierPrimaryDetail ??
          carrier.CarrierPrimaryDetail ??
          [];

        this.employeeFormArr.clear();

        if (details.length > 0) {

          details.forEach((item: any) => {

            this.employeeFormArr.push(

              this.fb.group({

                Name: [item.name ?? item.Name ?? ''],

                Designation: [item.designation ?? item.Designation ?? ''],

                PhoneNo: [item.phoneNo ?? item.PhoneNo ?? ''],

                EmailID: [item.emailID ?? item.EmailID ?? '']

              })

            );

          });

        } else {

          this.employeeFormArr.push(this.moreEmployeeDetails());

        }

      },

      error: () => {

        this.showSpiner = false;

        this.toastr.error('Unable to load carrier details');

      }

    });

  }

  // ==========================================
  // ACCOUNT NAME CHANGE
  // ==========================================

onChangeAccountName(): void {
  const carrierName = this.addEditCarrierForm.get('CarrierName')?.value || '';

  this.addEditCarrierForm.patchValue({
    AccountName: carrierName
  });
}

  // ==========================================
  // SUBMIT FORM
  // ==========================================

onSubmit(): void {

  this.submit = true;
  this.messageSuccess = false;

  if (this.addEditCarrierForm.invalid) {
    this.messageSuccess = true;
    this.addEditCarrierForm.markAllAsTouched();
    return;
  }

  this.showSpiner = true;

  const obj: any = {
    ...this.addEditCarrierForm.value,

    ID: Number(this.addEditCarrierForm.value.ID || 0),

    IsDeleted:
      this.addEditCarrierForm.value.IsDeleted === true
        ? true
        : this.addEditCarrierForm.value.IsDeleted === false
          ? false
          : null
  };

  if (this.carrierId) {
    obj.carrierId = this.carrierId;
  }

  this.http.addEditData(
    ApiUrl.addEditCarrier,
    obj
  ).subscribe({

    next: (data: any) => {

      this.showSpiner = false;

      const response = data?.Data ?? data?.data ?? data;

      if (String(response?.Response ?? response?.response) === '1') {

        this.alertMessage =
          response?.ErrorMessage ??
          response?.errorMessage ??
          'Carrier saved successfully';

        this.showSuccess();

      } else {

        this.toastr.error(
          response?.ErrorMessage ??
          response?.errorMessage ??
          'Unable to save carrier'
        );

      }

    },

    error: (error: any) => {

      this.showSpiner = false;

      console.log('Carrier API Error:', error);

      this.toastr.error(
        error?.error?.title ?? 'Unable to save carrier'
      );

    }

  });

}

  // ==========================================
  // SUCCESS MESSAGE
  // ==========================================

  showSuccess(): void {

    this.toastr.success(
      this.alertMessage,
      '',
      {
        timeOut: 3000
      }
    );

    this.dialogRef.close(true);

    this.changeLocation();

  }

  // ==========================================
  // REFRESH CURRENT ROUTE
  // ==========================================

  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

  // ==========================================
  // FORM CONTROLS
  // ==========================================

  get f() {

    return this.addEditCarrierForm.controls;

  }

  // ==========================================
  // CLOSE DIALOG
  // ==========================================

  closeModel(): void {

    this.dialogRef.close();

  }

}
