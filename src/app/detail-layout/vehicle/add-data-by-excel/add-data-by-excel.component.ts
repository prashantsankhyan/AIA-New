
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterModule
} from '@angular/router';

import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-data-by-excel',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './add-data-by-excel.component.html',
  styleUrl: './add-data-by-excel.component.scss'
})
export class AddDataByExcelComponent implements OnInit {

  showSpiner = true;

  addExcelForm!: FormGroup;

  submit = false;

  accountId = '';

  VehicleID = '';

  MarkedPolicyId: any;

  EndorsementID: any;

  ChildPolicyID: any;

  IsChildPolicyExist: any;

  alertMessage = '';

  FileDisplay!: string | ArrayBuffer;

  files: File | null = null;

  file: File | null = null;

  listOfAllFolder: any[] = [];

  fileName = '';

  // true = Form ready, false = uploading
  showFiv = true;

  userPermission: any;

  name = '';

  detail = '';

  // Actual selected files
  myFile: File[] = [];

  userName: any;

  // Drag and drop
  isDragging = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private cRouter: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<AddDataByExcelComponent>
  ) { }


  // ==========================================
  // INIT
  // ==========================================

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.userName = sessionStorage.getItem('UserName');

    if (!this.userName) {
      this.router.navigate(['/login']);
      this.dialogRef.close();
      return;
    }

    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID');

    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');

    this.EndorsementID = localStorage.getItem('EndorsementID') || '0';

    this.IsChildPolicyExist = localStorage.getItem('IsChildPolicyExist');

    this.makeForm();
  }


  // ==========================================
  // FORM
  // ==========================================

  makeForm(): void {

    this.addExcelForm = this.fb.group({

      ExcelFile: [
        '',
        Validators.required
      ],

      AccountID: [
        this.accountId,
        Validators.required
      ],

      MarkedPolicyID: [
        this.MarkedPolicyId,
        Validators.required
      ],

      ChildPolicyID: [
        this.ChildPolicyID,
        Validators.required
      ],

      EndorsementID: [
        this.EndorsementID,
        Validators.required
      ],

      EnteredBy: [
        this.userName
      ]

    });

  }


  get productForm() {
    return this.addExcelForm.controls;
  }


  get f() {
    return this.addExcelForm.controls;
  }


  // ==========================================
  // FILE UPLOAD
  // ==========================================

  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    this.addSelectedFiles(Array.from(input.files));

    // Allows selecting the same file again
    input.value = '';
  }


  // ==========================================
  // ADD SELECTED FILES
  // ==========================================

  addSelectedFiles(selectedFiles: File[]): void {

    const allowedExtensions = ['xls', 'xlsx'];

    selectedFiles.forEach((selectedFile: File) => {

      const extension = selectedFile.name
        .split('.')
        .pop()
        ?.toLowerCase();

      if (!extension || !allowedExtensions.includes(extension)) {

        this.toastr.warning(
          'Only Excel files (.xls, .xlsx) are allowed.',
          'Invalid File'
        );

        return;
      }

      // Prevent duplicate files
      const alreadyExists = this.myFile.some(
        file =>
          file.name === selectedFile.name &&
          file.size === selectedFile.size &&
          file.lastModified === selectedFile.lastModified
      );

      if (!alreadyExists) {
        this.myFile.push(selectedFile);
      }

    });

    this.updateFileForm();

  }


  // ==========================================
  // UPDATE FORM FILE VALUE
  // ==========================================

  updateFileForm(): void {

    this.addExcelForm.get('ExcelFile')?.setValue(
      this.myFile.length > 0 ? this.myFile : ''
    );

    this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

    this.detail = this.myFile.length > 0
      ? this.myFile[0].name
      : '';

  }


  // ==========================================
  // REMOVE FILE
  // ==========================================

  removeFile(index: number): void {

    if (index < 0 || index >= this.myFile.length) {
      return;
    }

    this.myFile.splice(index, 1);

    this.updateFileForm();

    this.toastr.info(
      'File removed successfully.',
      'Attachment'
    );

  }


  // ==========================================
  // FILE SIZE FORMAT
  // ==========================================

  formatFileSize(bytes: number): string {

    if (!bytes || bytes === 0) {
      return '0 Bytes';
    }

    const units = ['Bytes', 'KB', 'MB', 'GB'];

    const index = Math.floor(
      Math.log(bytes) / Math.log(1024)
    );

    const size = bytes / Math.pow(1024, index);

    return `${size.toFixed(2)} ${units[index]}`;

  }


  // ==========================================
  // DRAG OVER
  // ==========================================

  onDragOver(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = true;

  }


  // ==========================================
  // DRAG LEAVE
  // ==========================================

  onDragLeave(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

  }


  // ==========================================
  // DROP FILE
  // ==========================================

  onFileDrop(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

    if (event.dataTransfer?.files) {

      const selectedFiles = Array.from(
        event.dataTransfer.files
      );

      this.addSelectedFiles(selectedFiles);

    }

  }


  // ==========================================
  // SUBMIT
  // ==========================================

  onSubmit(): void {

    this.submit = true;

    if (this.myFile.length === 0) {

      this.addExcelForm.get('ExcelFile')?.markAsTouched();

      this.toastr.warning(
        'Please select an Excel file.',
        'File Required'
      );

      return;
    }

    if (this.addExcelForm.invalid) {

      this.addExcelForm.markAllAsTouched();

      this.toastr.warning(
        'Please check all required details.',
        'Validation'
      );

      return;
    }

    this.showFiv = false;

    const productFormData = new FormData();

    // Append actual File objects
    this.myFile.forEach((selectedFile: File) => {

      productFormData.append(
        'ExcelFile',
        selectedFile,
        selectedFile.name
      );

    });

    productFormData.append(
      'AccountID',
      String(this.addExcelForm.get('AccountID')?.value ?? '')
    );

    productFormData.append(
      'MarkedPolicyID',
      String(this.addExcelForm.get('MarkedPolicyID')?.value ?? '')
    );

    productFormData.append(
      'ChildPolicyID',
      String(this.addExcelForm.get('ChildPolicyID')?.value ?? '')
    );

    productFormData.append(
      'EndorsementID',
      String(this.addExcelForm.get('EndorsementID')?.value ?? '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addExcelForm.get('EnteredBy')?.value ?? '')
    );

    this._addProduct(productFormData);

  }


  // ==========================================
  // API CALL
  // ==========================================

  private _addProduct(productData: FormData): void {

    this.http.addEditFormDataNew(
      ApiUrl.addVehicleByExcelFile,
      productData
    ).subscribe({

      next: (data) => {

        console.log('Excel Upload Response:', data);

        this.showFiv = true;

        this.showSuccess();

        this.dialogRef.close(true);

        this.changeLocation();

      },

      error: (error) => {

        console.error('Excel Upload Error:', error);

        this.showFiv = true;

        this.toastr.error(
          error?.error?.errorMessage ||
          error?.error?.message ||
          error?.error ||
          'Excel upload failed. Please try again.',
          'Upload Error',
          {
            timeOut: 4000
          }
        );

      }

    });

  }


  // ==========================================
  // SUCCESS MESSAGE
  // ==========================================

  showSuccess(): void {

    this.toastr.success(
      'Vehicle Excel data uploaded successfully.',
      'Success',
      {
        timeOut: 3000
      }
    );

  }


  // ==========================================
  // CLOSE DIALOG
  // ==========================================

  onNoClick1(): void {

    this.dialogRef.close();

  }


  // ==========================================
  // REFRESH CURRENT ROUTE
  // ==========================================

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
