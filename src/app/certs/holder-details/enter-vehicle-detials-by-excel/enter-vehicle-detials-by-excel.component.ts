
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { ApiUrl } from '../../../_core/apiUrl';

import {
  FormBuilder,
  FormGroup,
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
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-enter-vehicle-detials-by-excel',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  templateUrl: './enter-vehicle-detials-by-excel.component.html',
  styleUrl: './enter-vehicle-detials-by-excel.component.scss'
})
export class EnterVehicleDetialsByExcelComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  isSaving = false;

  accountId: any;

  selectedFiles: File[] = [];

  listOfAllFolder: any[] = [];

  showFiv = true;

  userPermission: any;

  name = '';
  detail = '';

  saveButtonShow = true;

  userName: any;
  accountName: any;
  teamName: any;
  HoldingID: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private cRouter: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<EnterVehicleDetialsByExcelComponent>
  ) {}

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '{}'
    );

    this.teamName = localStorage.getItem('teamName');

    this.userName = sessionStorage.getItem('UserName');

    this.accountName = localStorage.getItem('accountName');

    this.HoldingID = this.data?.HoldingID;

    this.makeForm();

    this.getAllFileDetail();

  }

  // =========================
  // CREATE FORM
  // =========================

  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [
        [],
        Validators.required
      ],

      HoldingId: [
        this.HoldingID
      ],

      EnteredBy: [
        this.userName
      ]

    });

  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  // =========================
  // GET FILE DETAILS
  // =========================

  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({

      next: (data: any) => {

        this.listOfAllFolder = data?.Folders || [];

      },

      error: (error: any) => {

        console.error('FOLDER API ERROR:', error);

      }

    });

  }

  // =========================
  // FILE SELECTION
  // =========================

  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const newFiles = Array.from(input.files);

    newFiles.forEach((newFile: File) => {

      // Avoid duplicate files with same name and size
      const alreadyExists = this.selectedFiles.some(
        file =>
          file.name === newFile.name &&
          file.size === newFile.size
      );

      if (!alreadyExists) {
        this.selectedFiles.push(newFile);
      }

    });

    // Update form control
    this.addEditAttachmentForm.get('abc')?.setValue(
      this.selectedFiles
    );

    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

    // Show selected file names in console
    console.log('SELECTED FILES:', this.selectedFiles);

    // Clear input so same file can be selected again if needed
    input.value = '';

  }

  // =========================
  // REMOVE SELECTED FILE
  // =========================

  removeFile(index: number): void {

    this.selectedFiles.splice(index, 1);

    this.addEditAttachmentForm.get('abc')?.setValue(
      this.selectedFiles
    );

    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

  }

  // =========================
  // SUBMIT
  // =========================

  onSubmit(): void {

    this.submit = true;

    if (this.isSaving) {
      return;
    }

    if (this.selectedFiles.length === 0) {

      this.addEditAttachmentForm.get('abc')?.markAsTouched();

      this.toastr.warning(
        'Please select at least one file',
        'Validation'
      );

      return;

    }

    if (this.addEditAttachmentForm.invalid) {

      this.addEditAttachmentForm.markAllAsTouched();

      return;

    }

    const productFormData = new FormData();

    // Append all selected files
    this.selectedFiles.forEach((file: File) => {

      productFormData.append(
        'abc',
        file,
        file.name
      );

    });

    productFormData.append(
      'HoldingId',
      String(this.addEditAttachmentForm.get('HoldingId')?.value ?? '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addEditAttachmentForm.get('EnteredBy')?.value ?? '')
    );

    // Debug FormData
    productFormData.forEach((value, key) => {

      console.log('FORM DATA:', key, value);

    });

    this._addProduct(productFormData);

  }

  // =========================
  // UPLOAD API
  // =========================

 private _addProduct(productData: FormData): void {

  this.isSaving = true;

  this.http.addEditFormDataText(
    ApiUrl.manualVehicelImportByExcel,
    productData
  ).subscribe({

    next: (response: string) => {

      console.log('RAW VEHICLE EXCEL RESPONSE:', response);

      this.isSaving = false;

      let data: any;

      // Try parsing JSON response
      try {
        data = JSON.parse(response);
      } catch {

        // Response is plain text
        data = {
          response: 1,
          errorMessage: response
        };

      }

      console.log('FINAL API RESPONSE:', data);

      if (data?.response === 1) {

        this.toastr.success(
          data?.errorMessage || 'Vehicle details uploaded successfully',
          'Success',
          { timeOut: 3000 }
        );

        this.dialogRef.close(true);

        this.changeLocation();

      } else {

        this.toastr.error(
          data?.errorMessage || 'Unable to upload Excel file',
          'Error'
        );

      }

    },

    error: (error: any) => {

      this.isSaving = false;

      console.error('VEHICLE EXCEL UPLOAD ERROR:', error);

      this.toastr.error(
        'Unable to upload Excel file',
        'Error'
      );

    }

  });

}

  // =========================
  // ROUTE REFRESH
  // =========================

  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl(
      '/',
      { skipLocationChange: true }
    ).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

}
