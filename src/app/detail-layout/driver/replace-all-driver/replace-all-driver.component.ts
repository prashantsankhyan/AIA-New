
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-replace-all-driver',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './replace-all-driver.component.html',
  styleUrl: './replace-all-driver.component.scss'
})
export class ReplaceAllDriverComponent implements OnInit {

  showSpiner = true;
  addExcelForm!: FormGroup;

  submit = false;
  accountId = '';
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
  showFiv = true;

  userPermission: any;
  name = '';
  detail = '';

  myFile: File[] = [];
  fileNameLista: File[] = [];

  userName: any;
  displayError = false;
  displayExcellError = '';

  isDragging = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private router: Router,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<ReplaceAllDriverComponent>
  ) {}

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    ) || '';

    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID');
    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');
    this.EndorsementID = localStorage.getItem('EndorsementID');

    this.userName = sessionStorage.getItem('UserName');

    if (!this.userName) {
      this.router.navigate(['/login']);
      this.dialogRef.close();
      return;
    }

    if (!this.EndorsementID) {
      this.EndorsementID = '0';
    }

    this.IsChildPolicyExist = localStorage.getItem('IsChildPolicyExist');

    this.makeForm();
  }

  makeForm(): void {

    this.addExcelForm = this.fb.group({
      ExcelFile: ['', Validators.required],
      AccountID: [this.accountId, Validators.required],
      MarkedPolicyID: [this.MarkedPolicyId, Validators.required],
      ChildPolicyID: [this.ChildPolicyID, Validators.required],
      EndorsementID: [this.EndorsementID, Validators.required],
      EnteredBy: [this.userName]
    });
  }

  get productForm() {
    return this.addExcelForm.controls;
  }

  get f() {
    return this.addExcelForm.controls;
  }

  // FILE INPUT
  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.addSelectedFiles(Array.from(input.files));
    }

    // Same file can be selected again
    input.value = '';
  }

  // DRAG OVER
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  // DRAG LEAVE
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  // DROP FILE
  onFileDrop(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

    const files = Array.from(event.dataTransfer?.files || []);

    this.addSelectedFiles(files);
  }

  // ADD MULTIPLE FILES
  addSelectedFiles(files: File[]): void {

    files.forEach(file => {

      const extension = file.name.split('.').pop()?.toLowerCase();

      if (extension !== 'xls' && extension !== 'xlsx') {
        this.toastr.warning(
          'Only XLS and XLSX files are allowed',
          'Invalid File'
        );
        return;
      }

      const exists = this.myFile.some(
        existingFile =>
          existingFile.name === file.name &&
          existingFile.size === file.size
      );

      if (!exists) {
        this.myFile.push(file);
      }

    });

    this.updateFileForm();
  }

  // UPDATE FORM FILE VALUE
  updateFileForm(): void {

    this.addExcelForm.get('ExcelFile')?.setValue(
      this.myFile.length ? this.myFile : null
    );

    this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

    this.fileNameLista = [...this.myFile];

    this.detail = this.myFile
      .map(file => file.name)
      .join(', ');

    this.files = this.myFile.length
      ? this.myFile[this.myFile.length - 1]
      : null;
  }

  // REMOVE SELECTED FILE
  removeFile(index: number): void {

    if (index < 0 || index >= this.myFile.length) {
      return;
    }

    this.myFile.splice(index, 1);

    this.updateFileForm();
  }

  // FILE SIZE
  formatFileSize(bytes: number): string {

    if (bytes < 1024) {
      return bytes + ' Bytes';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  // SUBMIT
  onSubmit(): void {

    this.submit = true;
    this.displayError = false;
    this.displayExcellError = '';

    this.addExcelForm.markAllAsTouched();

    if (this.addExcelForm.invalid || this.myFile.length === 0) {

      this.showFiv = true;

      this.toastr.warning(
        'Please select at least one Excel file',
        'Validation'
      );

      return;
    }

    const productFormData = new FormData();

    this.myFile.forEach(file => {
      productFormData.append('ExcelFile', file, file.name);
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
      String(this.addExcelForm.get('EndorsementID')?.value ?? '0')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addExcelForm.get('EnteredBy')?.value ?? '')
    );

    this.showFiv = false;

    this._addProduct(productFormData);
  }

  // API CALL
  private _addProduct(productData: FormData): void {

    this.http.addEditFormDataText(
      ApiUrl.addDriverReplace,
      productData
    ).subscribe({

      next: (data: any) => {

        this.showFiv = true;

        let response = data;

        if (typeof response === 'string') {
          response = response.trim();

          try {
            response = JSON.parse(response);
          } catch {
            // API returned plain text
          }
        }

        if (
          response === 'The Excel file has been successfully uploaded.'
        ) {

          this.showSuccess();

          this.dialogRef.close(true);

        } else {

          this.displayError = true;

          this.displayExcellError =
            typeof response === 'string'
              ? response
              : response?.message ||
                response?.Message ||
                'Excel upload failed';

          this.toastr.error(
            this.displayExcellError,
            'Upload Error',
            { timeOut: 4000 }
          );
        }
      },

      error: (error: any) => {

        console.error('Replace Driver Excel API Error:', error);

        this.showFiv = true;
        this.displayError = true;

        this.displayExcellError =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message ||
              error.error?.title ||
              'Excel upload failed. Please try again.';

        this.toastr.error(
          this.displayExcellError,
          'Upload Error',
          { timeOut: 4000 }
        );
      }

    });
  }

  showSuccess(): void {

    this.toastr.success(
      'Driver data replaced successfully',
      'Success',
      { timeOut: 3000 }
    );
  }

  onNoClick1(): void {
    this.dialogRef.close();
  }

}
