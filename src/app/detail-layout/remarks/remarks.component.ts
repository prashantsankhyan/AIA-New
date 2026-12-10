
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule
} from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { HttpClientModule } from '@angular/common/http';
import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { SpinnerComponent } from '../../spinner/spinner.component';

@Component({
  selector: 'app-remarks',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    ReactiveFormsModule,
    MaterialModule,
    HttpClientModule,
    SpinnerComponent
  ],
  templateUrl: './remarks.component.html',
  styleUrl: './remarks.component.scss'
})
export class RemarksComponent implements OnInit {

  showSpinner = false;

  addEditRemarksForm!: FormGroup;

  listOfRemarks: any[] = [];

  accountId = 0;
  ChildPolicyID = 0;

  IsChildPolicyExist: any;
  MarkedPolicyId: any;

  showSaveButtion = true;

  constructor(
    private http: AllApiService,
    private fb: FormBuilder,
    private router: Router,
    public dialog: MatDialog,
    private toastr: ToastrService
  ) {}

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    const storedAccountId =
      localStorage.getItem('AccountID') ??
      localStorage.getItem('accountId') ??
      sessionStorage.getItem('AccountID') ??
      sessionStorage.getItem('accountId');

    this.accountId = Number(
      storedAccountId?.replace(/"/g, '') || 0
    );

    this.MarkedPolicyId =
      localStorage.getItem('MarkedPolicyID');

    this.ChildPolicyID = Number(
      localStorage.getItem('ChildPolicyID') || 0
    );

    this.IsChildPolicyExist =
      localStorage.getItem('IsChildPolicyExist');

    console.log('Account ID:', this.accountId);
    console.log('Marked Policy ID:', this.MarkedPolicyId);
    console.log('Child Policy ID:', this.ChildPolicyID);

    if (!this.accountId) {
      this.toastr.error(
        'Account ID not found. Please select an account.',
        'Error'
      );
      return;
    }

    this.initForm();
    this.getListOfRemarks();
  }

  // ==========================================
  // FORM INITIALIZATION
  // ==========================================

  initForm(): void {

    this.addEditRemarksForm = this.fb.group({

      RemarkID: [0],

      AutoLiability: [''],
      AL_Deductible: [''],

      PhysicalDamage: [''],
      PhyDamage_Deductible: [''],

      MTC: [''],
      MTC_Deductible: [''],
      MTC_Refer_Breakdown: [''],
      MTC_Theft_of_Electronic: [''],

      TrailerInterchange: [''],
      Trailer_limit: [''],
      Trailer_Interchange_Deductible: [''],

      GLC_occurence: [''],
      GLC_DamageToRented: [''],
      GLC_MedExp: [''],
      GLC_PersonalAdv: [''],
      GLC_GeneralAgg: [''],
      GLC_Productcomp: [''],
      GLC_Others: [''],

      Umbrella_Limit: [''],
      Umbrella_Deductible: [''],

      Contingent_CargoLimit: [''],
      Contingent_Deductible: [''],

      ContingentLiability_Limit: [''],
      ContingentLiability_Deductible: [''],

      Contingent_XS_Limit: [''],
      Contingent_XS_Deductible: [''],

      ExcessLiability_Limit: [''],
      ExcessLiablity_Deductible: [''],

      NonTrucking_Limit: [''],
      NonTrucking_Deductible: [''],

      TowingLimit_Limit: [''],
      TowingLimit_Deductible: [''],

      UninsuredMotorist: [''],
      UnderinsuredMotorist: [''],

      TIV: ['']

    });
  }

  // ==========================================
  // GET LATEST REMARKS
  // ==========================================

  getListOfRemarks(): void {

    this.showSpinner = true;

    this.http.getAllDataId(
      ApiUrl.getRemarksById,
      this.accountId
    ).subscribe({

      next: (res: any) => {

        console.log('Remarks API Response:', res);

        if (res?.response !== 1) {

          this.listOfRemarks = [];

          this.addEditRemarksForm.reset({
            RemarkID: 0
          });

          this.showSpinner = false;

          this.toastr.error(
            res?.errorMessage || 'Unable to load remarks',
            'Error'
          );

          return;
        }

        this.listOfRemarks = res?.brokers || [];

        if (this.listOfRemarks.length > 0) {

          // Latest record based on highest RemarkID
          const latestRemark = [...this.listOfRemarks].sort(
            (a, b) => Number(b.remarkID || 0) -
                      Number(a.remarkID || 0)
          )[0];

          console.log('Latest Remark:', latestRemark);

          this.patchForm(latestRemark);

        } else {

          this.addEditRemarksForm.reset({
            RemarkID: 0
          });

        }

        this.showSpinner = false;
      },

      error: (err: any) => {

        console.error('Remarks API Error:', err);

        this.showSpinner = false;

        this.toastr.error(
          err?.error?.errorMessage ||
          'Failed to load remarks',
          'Error'
        );

      }

    });
  }

  // ==========================================
  // PATCH FORM
  // ==========================================

  patchForm(data: any): void {

    if (!data || !this.addEditRemarksForm) {
      return;
    }

    this.addEditRemarksForm.patchValue({

      RemarkID: data?.remarkID ?? 0,

      AutoLiability: data?.autoLiability ?? '',
      AL_Deductible: data?.aL_Deductible ?? '',

      PhysicalDamage: data?.physicalDamage ?? '',
      PhyDamage_Deductible: data?.phyDamage_Deductible ?? '',

      MTC: data?.mtc ?? '',
      MTC_Deductible: data?.mtC_Deductible ?? '',
      MTC_Refer_Breakdown: data?.mtC_Refer_Breakdown ?? '',
      MTC_Theft_of_Electronic: data?.mtC_Theft_of_Electronic ?? '',

      TrailerInterchange: data?.trailerInterchange ?? '',
      Trailer_limit: data?.trailer_limit ?? '',
      Trailer_Interchange_Deductible:
        data?.trailer_Interchange_Deductible ?? '',

      GLC_occurence: data?.glC_occurence ?? '',
      GLC_DamageToRented: data?.glC_DamageToRented ?? '',
      GLC_MedExp: data?.glC_MedExp ?? '',
      GLC_PersonalAdv: data?.glC_PersonalAdv ?? '',
      GLC_GeneralAgg: data?.glC_GeneralAgg ?? '',
      GLC_Productcomp: data?.glC_Productcomp ?? '',
      GLC_Others: data?.glC_Others ?? '',

      Umbrella_Limit: data?.umbrella_Limit ?? '',
      Umbrella_Deductible: data?.umbrella_Deductible ?? '',

      Contingent_CargoLimit: data?.contingent_CargoLimit ?? '',
      Contingent_Deductible: data?.contingent_Deductible ?? '',

      ContingentLiability_Limit:
        data?.contingentLiability_Limit ?? '',

      ContingentLiability_Deductible:
        data?.contingentLiability_Deductible ?? '',

      Contingent_XS_Limit: data?.contingent_XS_Limit ?? '',
      Contingent_XS_Deductible: data?.contingent_XS_Deductible ?? '',

      ExcessLiability_Limit: data?.excessLiability_Limit ?? '',
      ExcessLiablity_Deductible: data?.excessLiablity_Deductible ?? '',

      NonTrucking_Limit: data?.nonTrucking_Limit ?? '',
      NonTrucking_Deductible: data?.nonTrucking_Deductible ?? '',

      TowingLimit_Limit: data?.towingLimit_Limit ?? '',
      TowingLimit_Deductible: data?.towingLimit_Deductible ?? '',

      UninsuredMotorist: data?.uninsuredMotorist ?? '',
      UnderinsuredMotorist: data?.underinsuredMotorist ?? '',

      TIV: data?.tiv ?? ''

    });

  }

  // ==========================================
  // SAVE REMARKS
  // ==========================================

  saveRemarks(): void {

    if (!this.addEditRemarksForm) {
      return;
    }

    if (!this.accountId) {

      this.toastr.error(
        'Account ID is missing',
        'Error'
      );

      return;
    }

    if (this.showSpinner) {
      return;
    }

    const formData = {

      ...this.addEditRemarksForm.getRawValue(),

      AccountId: Number(this.accountId),

      ChildPolicyID: Number(this.ChildPolicyID || 0)

    };

    console.log('Save Remarks Payload:', formData);

    this.showSpinner = true;

    this.http.addEditFormData(
      ApiUrl.addEditRemakrs,
      formData
    ).subscribe({

      next: (res: any) => {

        console.log('Save Remarks API Response:', res);

        this.showSpinner = false;

        if (res?.response !== 1) {

          this.toastr.error(
            res?.errorMessage || 'Unable to save remarks',
            'Error'
          );

          return;
        }

        this.toastr.success(
          res?.errorMessage || 'Remarks saved successfully',
          'Success'
        );

        this.getListOfRemarks();

      },

      error: (err: any) => {

        this.showSpinner = false;

        console.error('Save Remarks API Error:', err);
        console.error('API Error Details:', err?.error);

        this.toastr.error(
          err?.error?.errorMessage ||
          err?.message ||
          'Error saving remarks',
          'Error'
        );

      }

    });

  }

  // ==========================================
  // CURRENCY FORMATTING WHILE TYPING
  // ==========================================

  formatCurrencyText(
    controlName: string,
    event: Event
  ): void {

    const textarea = event.target as HTMLTextAreaElement;

    const oldValue = textarea.value;
    const cursorPosition = textarea.selectionStart;

    const beforeCursor =
      oldValue.substring(0, cursorPosition);

    const match = beforeCursor.match(
      /(?:\$)?([\d,]*(?:\.\d*)?)$/
    );

    if (!match) {
      return;
    }

    const numberText = match[1];

    if (!/\d/.test(numberText)) {
      return;
    }

    const cleanNumber = numberText.replace(/,/g, '');

    const parts = cleanNumber.split('.');

    const integerPart = parts[0] || '0';
    const decimalPart = parts[1];

    const formattedInteger =
      Number(integerPart).toLocaleString('en-US');

    let formattedNumber = formattedInteger;

    if (cleanNumber.includes('.')) {
      formattedNumber += '.' + (decimalPart ?? '');
    }

    const numberStart =
      cursorPosition - numberText.length;

    const hasDollar =
      numberStart > 0 &&
      oldValue[numberStart - 1] === '$';

    formattedNumber = '$' + formattedNumber;

    const start = hasDollar
      ? numberStart - 1
      : numberStart;

    const newValue =
      oldValue.substring(0, start) +
      formattedNumber +
      oldValue.substring(cursorPosition);

    const newCursorPosition =
      start + formattedNumber.length;

    this.addEditRemarksForm.patchValue(
      {
        [controlName]: newValue
      },
      {
        emitEvent: false
      }
    );

    setTimeout(() => {

      textarea.setSelectionRange(
        newCursorPosition,
        newCursorPosition
      );

    });

  }

  // ==========================================
  // COVERAGE FORMATTING
  // ==========================================

  formatCoverage(
    controlName: string,
    prefix: string
  ): void {

    const control =
      this.addEditRemarksForm.get(controlName);

    if (!control) {
      return;
    }

    let value =
      (control.value || '').toString().trim();

    if (!value) {

      control.setValue('');

      return;
    }

    if (value.startsWith(prefix)) {
      return;
    }

    // Keep custom text such as See Proposal
    if (!/^[\d$,]+$/.test(value)) {
      return;
    }

    const numericValue =
      value.replace(/\$/g, '').replace(/,/g, '');

    if (!isNaN(Number(numericValue))) {

      control.setValue(
        `${prefix} $${Number(numericValue).toLocaleString('en-US')}`
      );

    }

  }

  // ==========================================
  // GET VEHICLE DETAILS
  // ==========================================

  getDetails(): void {

    this.showSpinner = true;

    this.http.getAllDataByThreId(
      ApiUrl.getDetailsOfDataOfVehicle,
      this.accountId,
      this.MarkedPolicyId,
      this.ChildPolicyID
    ).subscribe({

      next: (res: any) => {

        console.log('Vehicle Details Response:', res);

        const details = Array.isArray(res?.Detail)
          ? res.Detail
          : [];

        if (details.length > 0) {

          const latestDetail =
            details[details.length - 1];

          this.patchForm(latestDetail);

          const tivValue =
            latestDetail?.TotalVehicleValueVINSeventeen ?? '';

          this.addEditRemarksForm.patchValue({
            TIV: tivValue
          });

        }

        this.showSpinner = false;

      },

      error: (err: any) => {

        console.error('Vehicle Details Error:', err);

        this.showSpinner = false;

        this.toastr.error(
          'Failed to fetch vehicle details',
          'Error'
        );

      }

    });

  }

}
