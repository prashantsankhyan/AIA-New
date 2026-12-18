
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

import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-replace-all-vehicle',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './replace-all-vehicle.component.html',
  styleUrl: './replace-all-vehicle.component.scss'
})
export class ReplaceAllVehicleComponent implements OnInit {

  showSpiner = true;

  addExcelForm!: FormGroup;

  submit = false;

  accountId: any = '';
  VehicleID: any = '';

  MarkedPolicyId: any;
  EndorsementID: any;
  ChildPolicyID: any;
  IsChildPolicyExist: any;

  myFile: File[] = [];

  alertMessage = '';

  FileDisplay!: string | ArrayBuffer;

  files: any;
  file: any;

  listOfAllFolder: any = [];

  fileName = '';

  showFiv = true;

  isDragging = false;

  userPermission: any;
  name = '';
  detail = '';

  userName: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private cRouter: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<ReplaceAllVehicleComponent>
  ) { }

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    );

    this.userName = sessionStorage.getItem('UserName');

    if (!this.userName) {
      this.router.navigate(['/login']);
      this.dialogRef.close();
      return;
    }

    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID');

    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');

    this.EndorsementID = localStorage.getItem('EndorsementID');

    if (this.EndorsementID == null) {
      this.EndorsementID = '0';
    }

    this.IsChildPolicyExist = localStorage.getItem('IsChildPolicyExist');

    this.makeForm();
  }


  // =====================================
  // FORM
  // =====================================

  makeForm(): void {

    this.addExcelForm = this.fb.group({

      ExcelFile: ['', Validators.required],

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


  // =====================================
  // FILE UPLOAD
  // =====================================

  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      const selectedFiles = Array.from(input.files);

      this.addSelectedFiles(selectedFiles);

    }

    // Allow selecting same file again
    input.value = '';

  }


  // =====================================
  // ADD SELECTED FILES
  // =====================================

  addSelectedFiles(selectedFiles: File[]): void {

    selectedFiles.forEach(file => {

      const extension = file.name
        .split('.')
        .pop()
        ?.toLowerCase();

      if (extension !== 'xls' && extension !== 'xlsx') {

        this.toastr.warning(
          `${file.name} is not a valid Excel file.`,
          'Invalid File'
        );

        return;
      }

      // Prevent duplicate files
      const exists = this.myFile.some(
        existingFile =>
          existingFile.name === file.name &&
          existingFile.size === file.size &&
          existingFile.lastModified === file.lastModified
      );

      if (!exists) {

        this.myFile.push(file);

      } else {

        this.toastr.info(
          `${file.name} is already selected.`,
          'Duplicate File'
        );

      }

    });

    this.updateFileForm();

  }


  // =====================================
  // UPDATE FORM FILE VALUE
  // =====================================

  updateFileForm(): void {

    if (!this.addExcelForm) {
      return;
    }

    this.addExcelForm.get('ExcelFile')?.setValue(
      this.myFile.length > 0 ? this.myFile : ''
    );

    this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

    this.detail = this.myFile
      .map(file => file.name)
      .join(', ');

  }


  // =====================================
  // REMOVE FILE
  // =====================================

  removeFile(index: number): void {

    if (index < 0 || index >= this.myFile.length) {
      return;
    }

    const removedFile = this.myFile[index];

    this.myFile.splice(index, 1);

    this.updateFileForm();

    this.toastr.info(
      `${removedFile.name} removed.`,
      'File Removed',
      {
        timeOut: 2000
      }
    );

  }


  // =====================================
  // FILE SIZE
  // =====================================

  formatFileSize(bytes: number): string {

    if (bytes < 1024) {
      return bytes + ' Bytes';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + ' KB';
    }

    if (bytes < 1024 * 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';

  }


  // =====================================
  // DRAG OVER
  // =====================================

  onDragOver(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = true;

  }


  // =====================================
  // DRAG LEAVE
  // =====================================

  onDragLeave(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

  }


  // =====================================
  // DROP FILE
  // =====================================

  onFileDrop(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

    const files = Array.from(
      event.dataTransfer?.files || []
    );

    if (files.length > 0) {

      this.addSelectedFiles(files);

    }

  }


  // =====================================
  // SUBMIT
  // =====================================

  onSubmit(): void {

    this.submit = true;

    this.addExcelForm.markAllAsTouched();

    if (this.myFile.length === 0) {

      this.addExcelForm.get('ExcelFile')?.setErrors({
        required: true
      });

      this.toastr.warning(
        'Please select an Excel file.',
        'File Required'
      );

      return;

    }

    this.updateFileForm();

    if (this.addExcelForm.invalid) {

      this.toastr.warning(
        'Please check all required fields.',
        'Validation'
      );

      return;

    }

    this.showFiv = false;

    const productFormData = new FormData();

    // Append all selected Excel files
    for (let i = 0; i < this.myFile.length; i++) {

      productFormData.append(
        'ExcelFile',
        this.myFile[i]
      );

    }

    productFormData.append(
      'AccountID',
      this.addExcelForm.get('AccountID')?.value
    );

    productFormData.append(
      'MarkedPolicyID',
      this.addExcelForm.get('MarkedPolicyID')?.value
    );

    productFormData.append(
      'ChildPolicyID',
      this.addExcelForm.get('ChildPolicyID')?.value
    );

    productFormData.append(
      'EndorsementID',
      this.addExcelForm.get('EndorsementID')?.value
    );

    productFormData.append(
      'EnteredBy',
      this.addExcelForm.get('EnteredBy')?.value || ''
    );

    this._addProduct(productFormData);

  }


  // =====================================
  // API CALL
  // =====================================

  private _addProduct(productData: FormData): void {

    this.http
      .addEditFormDataTextNew(
        ApiUrl.addVechileReplace,
        productData
      )
      .subscribe({

        next: (data: any) => {

          console.log(
            'Replace Vehicle API Response:',
            data
          );

          this.showSuccess();

          this.dialogRef.close(true);

          this.changeLocation();

        },

        error: (error: any) => {

          console.error(
            'Replace Vehicle API Error:',
            error
          );

          this.showFiv = true;

          const errorMessage =
            error?.error?.message ||
            error?.error ||
            error?.message ||
            'Excel upload failed. Please try again.';

          this.toastr.error(
            typeof errorMessage === 'string'
              ? errorMessage
              : 'Excel upload failed. Please try again.',
            'Upload Error',
            {
              timeOut: 4000
            }
          );

        }

      });

  }


  // =====================================
  // SUCCESS MESSAGE
  // =====================================

  showSuccess(): void {

    this.toastr.success(
      'Vehicle data replaced successfully.',
      'Success',
      {
        timeOut: 3000
      }
    );

  }


  // =====================================
  // CLOSE DIALOG
  // =====================================

  onNoClick1(): void {

    this.dialogRef.close(false);

  }


  // =====================================
  // REFRESH CURRENT ROUTE
  // =====================================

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
