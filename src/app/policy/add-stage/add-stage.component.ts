
import { CommonModule } from '@angular/common';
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

import { ActivatedRoute, Router } from '@angular/router';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-add-stage',
  standalone: true,

  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],

  templateUrl: './add-stage.component.html',
  styleUrl: './add-stage.component.scss'
})

export class AddStageComponent implements OnInit {

  updateForm!: FormGroup;

  submit = false;
  isSaving = false;

  ChildPolicyID: any;
  accountId = '';

  userName: any;

  alertMessage = '';
  errorMessage = '';
  dataResponse: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,

    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,

    private cRouter: ActivatedRoute,
    private router: Router,

    public dialog: MatDialog,

    public dialogRef: MatDialogRef<AddStageComponent>
  ) {}

  ngOnInit(): void {

    this.userName = sessionStorage.getItem('UserName') || '';

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.ChildPolicyID = this.data?.ChildPolicyID;

    this.makeForm();
  }

  // FORM
makeForm() {

  this.updateForm = this.fb.group({

    ChildPolicyID: [this.ChildPolicyID],

    StageType: [
      this.data?.StageType || '',
      [Validators.required]
    ],

    StageChangedBy: [
      this.userName,
      [Validators.required]
    ],

    UpdatedBy: [this.userName]

  });

}

  // FORM CONTROLS
  get f() {
    return this.updateForm.controls;
  }

  // SAVE STAGE
  onSubmit(): void {

    this.submit = true;

    if (this.updateForm.invalid) {

      this.updateForm.markAllAsTouched();

      this.toastr.warning('Please select a stage.');

      return;
    }

    if (this.isSaving) {
      return;
    }

    this.isSaving = true;

    const obj = {
      ...this.updateForm.getRawValue(),
      ChildPolicyID: this.ChildPolicyID
    };

    console.log('UPDATE STAGE REQUEST:', obj);

    this.http.addEditData(
      ApiUrl.updateStage,
      obj
    ).subscribe({

      next: (data: any) => {

        console.log('UPDATE STAGE RESPONSE:', data);

        let result: any;

        try {

          result = typeof data === 'string'
            ? JSON.parse(data)
            : data;

        } catch (error) {

          console.error('Response Parse Error:', error);

          this.isSaving = false;

          this.toastr.error('Invalid response received from server.');

          return;
        }

        this.dataResponse = Number(result?.response);

        if (this.dataResponse !== 1) {

          this.isSaving = false;

          this.toastr.error(
            result?.errorMessage || 'Unable to update stage.'
          );

          return;
        }

        this.toastr.success(
          result?.errorMessage || 'Stage updated successfully.'
        );

        this.closeModel();

      },

      error: (error) => {

        console.error('Update Stage API Error:', error);

        this.isSaving = false;

        this.toastr.error(
          error?.error?.errorMessage ||
          'Something went wrong while updating stage.'
        );

      }

    });

  }

  // CLOSE DIALOG
  closeModel(): void {

    this.dialogRef.close(true);

    this.http.filter('5555555555555555555555555555555555555');

  }

}
