
import { Component, Inject, OnInit } from '@angular/core';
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
import { ToastrService } from 'ngx-toastr';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { ApiUrl } from '../../../_core/apiUrl';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';

import {
  NgbAlertModule,
  NgbDatepickerModule
} from '@ng-bootstrap/ng-bootstrap';


@Component({
  selector: 'app-add-or-edit-endrosement',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    NgbDatepickerModule,
    NgbAlertModule
  ],
  templateUrl: './add-or-edit-endrosement.component.html',
  styleUrl: './add-or-edit-endrosement.component.scss'
})
export class AddOrEditEndrosementComponent implements OnInit {

  addEndorsementForm!: FormGroup;

  submit = false;
  alertMessage = '';
  messageSuccess = true;

  ID: any = 0;
  AccountID: any;
  ChildPolicyID: any;
  MarkedPolicyID: any;

  EndorsementID: any;
  EndorsementType: any;

  EffectiveDateChange: any;

  userName: any;

  listOfData: any;

  DateReceived = new Date();
  date = new Date();

  userPermission: any;
  accountName: any;
  updateID = '';
  serEffectiveDateChange = new Date();
  updateBy = '';
  LoginUserName: any;

  IsChildPolicyExist = false;


  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private cRouter: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddOrEditEndrosementComponent>
  ) {}


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.userName = sessionStorage.getItem('UserName');

    this.AccountID = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    );

    this.MarkedPolicyID =
      localStorage.getItem('MarkedPolicyID');

    this.ChildPolicyID =
      localStorage.getItem('ChildPolicyID');

    if (!this.userName) {
      this.router.navigate(['/login']);
      return;
    }

    this.currentDate();

    this.makeForm();

    this.load();
  }


  // =====================================================
  // CURRENT DATE
  // =====================================================

  currentDate(): void {

    this.EffectiveDateChange =
      this.getCaliforniaCurrentDate();
  }


  getCaliforniaCurrentDate(): string {

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const month =
      parts.find(p => p.type === 'month')?.value || '';

    const day =
      parts.find(p => p.type === 'day')?.value || '';

    const year =
      parts.find(p => p.type === 'year')?.value || '';

    return `${month}/${day}/${year}`;
  }


  // =====================================================
  // CREATE FORM
  // =====================================================

  makeForm(): void {

    this.addEndorsementForm = this.fb.group({

      ID: ['0'],

      MarkedPolicyID: [
        this.MarkedPolicyID,
        Validators.required
      ],

      AccountID: [
        this.AccountID,
        Validators.required
      ],

      EffectiveDateChange: [
        this.getCaliforniaCurrentDate(),
        Validators.required
      ],

      EndorsementType: [
        '',
        Validators.required
      ],

      ChildPolicyID: [
        this.ChildPolicyID,
        Validators.required
      ],

      Description: [
        '',
        Validators.required
      ],

      Code: ['CHGE'],

      EnteredBy: [this.userName],

      UpdatedBy: ['']

    });
  }


  // =====================================================
  // LOAD EDIT DATA
  // =====================================================

  load(): void {

    if (!this.data) {
      return;
    }

    this.ID = this.data.EndorsementID;

    if (this.ID === undefined || this.ID === null) {
      return;
    }

    this.addEndorsementForm.patchValue({

      ID: this.ID,

      Description: this.data.Description || '',

      EndorsementType: this.data.EndorsementType || '',

      Code: this.data.Code || '',

      UpdatedBy: this.userName,

      EffectiveDateChange: this.formatDateForDisplay(
        this.data.EffectiveDateChange
      )

    });

    this.EffectiveDateChange =
      this.addEndorsementForm.get('EffectiveDateChange')?.value;
  }


  // =====================================================
  // FORMAT DATE FOR DISPLAY
  // =====================================================

  formatDateForDisplay(value: any): string {

    if (!value) {
      return this.getCaliforniaCurrentDate();
    }

    const valueString = String(value).trim();

    // MM/DD/YYYY
    if (valueString.includes('/')) {

      const parts = valueString.split('/');

      if (parts.length === 3) {

        return `${parts[0].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[2]}`;
      }
    }

    // YYYY-MM-DD or ISO
    const date = new Date(valueString);

    if (isNaN(date.getTime())) {
      return this.getCaliforniaCurrentDate();
    }

    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const year = date.getUTCFullYear();

    return `${month}/${day}/${year}`;
  }


  // =====================================================
  // PARSE DATE
  // =====================================================

  parseDate(value: any): Date | null {

    if (!value) {
      return null;
    }

    const valueString = String(value).trim();

    // MM/DD/YYYY
    if (valueString.includes('/')) {

      const parts = valueString.split('/');

      if (parts.length !== 3) {
        return null;
      }

      const month = Number(parts[0]);
      const day = Number(parts[1]);
      const year = Number(parts[2]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }

      return null;
    }

    // YYYY-MM-DD
    const isoParts = valueString.split('T')[0].split('-');

    if (isoParts.length === 3) {

      const year = Number(isoParts[0]);
      const month = Number(isoParts[1]);
      const day = Number(isoParts[2]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }
    }

    return null;
  }


  // =====================================================
  // FORMAT DATE FOR API
  // =====================================================

  formatDateForApi(date: Date): string {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}T00:00:00`;
  }


  // =====================================================
  // SUBMIT
  // =====================================================

 
onSubmit(): void {

  this.submit = true;
  this.messageSuccess = false;

  if (!this.addEndorsementForm.valid) {
    this.messageSuccess = true;
    this.addEndorsementForm.markAllAsTouched();
    return;
  }

  // GET FORM DATA
  let obj = JSON.parse(
    JSON.stringify(this.addEndorsementForm.getRawValue())
  );

  // DATE CONVERSION
  const parsedDate = this.parseDate(obj.EffectiveDateChange);

  if (!parsedDate) {
    this.toastr.error(
      'Please enter a valid Effective Date.',
      '',
      { timeOut: 3000 }
    );
    return;
  }

  obj.EffectiveDateChange = this.formatDateForApi(parsedDate);

  // UPDATE ID
  obj.ID = String(this.ID || obj.ID || '0');

  if (this.ID) {
    obj.ID = String(this.ID);
  }

  // CONVERT REQUIRED FIELDS
  obj.MarkedPolicyID = String(obj.MarkedPolicyID);
  obj.AccountID = Number(obj.AccountID);
  obj.ChildPolicyID = String(obj.ChildPolicyID);

  obj.EnteredBy = String(obj.EnteredBy || this.userName);
  obj.UpdatedBy = String(this.userName);

  // ADD POSTMAN FIELDS
  obj.StageType = '';
  obj.StageChangedBy = '';
  obj.IDBasedOnAMC = 0;
  obj.StageChangeDateTime = obj.EffectiveDateChange;

  console.log('Endorsement Request:', obj);

  // API CALL - FLAT JSON
  this.http.addEditDataNew(
    ApiUrl.addEditEndorsement,
    obj
  ).subscribe(

    (data: any) => {

      console.log('Endorsement Response:', data);

      // CHECK API RESPONSE
      if (Number(data?.response) !== 1) {

        this.toastr.error(
          data?.errorMessage || 'Unable to save endorsement.',
          '',
          { timeOut: 5000 }
        );

        return;
      }

      // GET RESPONSE DATA
      this.alertMessage =
        data?.errorMessage || 'Endorsement saved successfully';

      // CHECK ENDORSEMENTS ARRAY
      if (
        data.endorsements &&
        Array.isArray(data.endorsements) &&
        data.endorsements.length > 0
      ) {

        this.listOfData = data.endorsements;

        this.EndorsementID = this.listOfData[0].id ?? this.listOfData[0].ID;

        this.ChildPolicyID = this.listOfData[0].childPolicyID ?? this.listOfData[0].ChildPolicyID;

        this.MarkedPolicyID = this.listOfData[0].markedPolicyID ?? this.listOfData[0].MarkedPolicyID;

        this.EndorsementType = this.listOfData[0].endorsementType ?? this.listOfData[0].EndorsementType;

        // SAVE LOCAL STORAGE
        if (
          this.EndorsementType === 'Driver' ||
          this.EndorsementType === 'Truck' ||
          this.EndorsementType === 'Trailer'
        ) {

          localStorage.setItem(
            'MarkedPolicyID',
            String(this.MarkedPolicyID)
          );

          localStorage.setItem(
            'ChildPolicyID',
            String(this.ChildPolicyID)
          );

          localStorage.setItem(
            'EndorsementID',
            String(this.EndorsementID)
          );

          localStorage.setItem(
            'IsChildPolicyExist',
            'false'
          );
        }

      }

      // SUCCESS MESSAGE
      this.toastr.success(
        this.alertMessage,
        '',
        { timeOut: 3000 }
      );

      this.showSuccess();

      this.cancleModel();

      console.log('Final Request:', obj);

    },

    (error: any) => {

      console.error('Endorsement Error:', error);

      let errorMessage =
        'Error occurred while submitting data';

      if (error?.error?.errors) {

        const errors = error.error.errors;

        const messages: string[] = [];

        Object.keys(errors).forEach(key => {

          const value = errors[key];

          if (Array.isArray(value)) {
            messages.push(...value);
          } else {
            messages.push(String(value));
          }

        });

        if (messages.length > 0) {
          errorMessage = messages.join('\n');
        }

      } else if (error?.error?.errorMessage) {

        errorMessage = error.error.errorMessage;

      } else if (error?.error?.title) {

        errorMessage = error.error.title;

      }

      this.toastr.error(
        errorMessage,
        '',
        { timeOut: 5000 }
      );

    }

  );

}



  // =====================================================
  // FORM CONTROLS
  // =====================================================

  get f() {
    return this.addEndorsementForm.controls;
  }


  // =====================================================
  // SUCCESS
  // =====================================================

  showSuccess(): void {

    this.toastr.success(
      this.alertMessage || 'Endorsement saved successfully',
      'Success'
    );

    this.cancleModel();
  }


  // =====================================================
  // CLOSE DIALOG
  // =====================================================

  cancleModel(): void {

    this.dialogRef.close(true);

    this.changeLocation();
  }


  // =====================================================
  // REFRESH CURRENT ROUTE
  // =====================================================

  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

}
