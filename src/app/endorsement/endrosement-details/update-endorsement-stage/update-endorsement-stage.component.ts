
import { Component, Inject, OnInit } from '@angular/core';
import { ApiUrl } from '../../../_core/apiUrl';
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
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import {
  NgbAlertModule,
  NgbDatepickerModule
} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-update-endorsement-stage',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    NgbDatepickerModule,
    NgbAlertModule
  ],
  templateUrl: './update-endorsement-stage.component.html',
  styleUrl: './update-endorsement-stage.component.scss'
})
export class UpdateEndorsementStageComponent implements OnInit {

  showSpiner = false;
  updateForm!: FormGroup;

  submit = false;

  userName: any;
  accountId: any;

  EndorsementID: number | null = null;

  alertMessage = '';
  errorMessage = '';

  messageSuccess = true;
  dataResponse: any;

  MarkedPolicyID: any;
  ChildPolicyID: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private cRouter: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<UpdateEndorsementStageComponent>
  ) {}

  ngOnInit(): void {

    this.userName = sessionStorage.getItem('UserName');

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '0'
    );

    // Get Dialog Data
    console.log('Dialog Data:', this.data);

    // Get Endorsement ID
    const id = this.data?.EndorsementID ?? this.data?.ID;

    this.EndorsementID =
      id !== null && id !== undefined && id !== ''
        ? Number(id)
        : null;

    this.MarkedPolicyID = this.data?.MarkedPolicyID;
    this.ChildPolicyID = this.data?.ChildPolicyID;

    console.log('Endorsement ID:', this.EndorsementID);

    this.makeForm();
  }

  makeForm(): void {

    this.updateForm = this.fb.group({

      ID: [
        this.EndorsementID,
        [Validators.required]
      ],

      StageType: [
        '',
        [Validators.required]
      ],

      StageChangedBy: [
        this.userName,
        [Validators.required]
      ],

      UpdatedBy: [
        this.userName
      ]

    });

  }

 onSubmit(): void {

  console.log('1. Submit button clicked');

  this.submit = true;

  console.log('2. Dialog Data:', this.data);
  console.log('3. EndorsementID:', this.EndorsementID);
  console.log('4. Form Value:', this.updateForm.value);
  console.log('5. Form Valid:', this.updateForm.valid);

  if (this.updateForm.invalid) {

    console.error('Form Invalid:', this.updateForm.errors);

    Object.keys(this.updateForm.controls).forEach(key => {
      console.log(key, this.updateForm.get(key)?.errors);
    });

    this.updateForm.markAllAsTouched();

    this.toastr.error('Please check all required fields', '');
    return;
  }

  const endorsementId = Number(this.EndorsementID);

  if (!Number.isInteger(endorsementId) || endorsementId <= 0) {

    console.error('Invalid ID:', this.EndorsementID);

    this.toastr.error('Endorsement ID is missing', '');
    return;
  }

  const obj = {
    ID: endorsementId,
    StageType: this.updateForm.value.StageType,
    StageChangedBy: this.userName,
    UpdatedBy: this.userName
  };

  console.log('6. Final API Payload:', obj);

  this.showSpiner = true;

  this.http.addEditDataNew(ApiUrl.updateEndroesement, obj)
    .subscribe({

      next: (data: any) => {

        console.log('7. API Success:', data);

        this.showSpiner = false;

        if (data?.Data?.Response == 0) {

          this.toastr.error(
            data?.Data?.ErrorMessage || 'Update failed',
            ''
          );

          return;
        }

        this.toastr.success(
          data?.Data?.ErrorMessage || 'Updated successfully',
          ''
        );

        this.dialogRef.close(true);

        this.changeLocation();
      },

      error: (err: any) => {

        this.showSpiner = false;

        console.error('8. API Error:', err);

        this.toastr.error(
          err.error?.title || 'API request failed',
          ''
        );

      }

    });

}

  showSuccess(): void {

    this.toastr.success(this.alertMessage, '', {
      timeOut: 3000
    });

  }

  error(): void {

    this.toastr.error(this.errorMessage, '', {
      timeOut: 3000
    });

  }

  get f() {
    return this.updateForm.controls;
  }

  closeModel(): void {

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
