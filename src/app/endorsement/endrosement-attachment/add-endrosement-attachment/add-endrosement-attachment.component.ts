
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-endrosement-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-endrosement-attachment.component.html',
  styleUrl: './add-endrosement-attachment.component.scss'
})
export class AddEndrosementAttachmentComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;

  accountId: any = '';

  files: File | null = null;

  myFile: File[] = [];

  listOfAllFolder: any[] = [];

  showFiv = true;

  isUploading = false;

  isDragOver = false;

  userPermission: any;

  name = '';

  detail = '';

  saveButtonShow = true;

  userName: any;

  accountName: any;

  teamName: any;

  // Allowed file extensions
  allowedExtensions: string[] = [
    '.pdf',
    '.xlsx',
    '.xls',
    '.doc',
    '.docx',
    '.ppt',
    '.pptx',
    '.txt',
    '.wav',
    '.msg',
     '.eml'
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private router: Router,
    public dialogRef: MatDialogRef<AddEndrosementAttachmentComponent>
  ) {}

  // =========================================
  // COMPONENT INITIALIZATION
  // =========================================

  ngOnInit(): void {
    this.accountId = this.getStoredAccountId();

    this.teamName = localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('accountName');

    this.makeForm();
    this.getAllFileDetail();
  }

  private getStoredAccountId(): any {
    const storedValue = localStorage.getItem('accountId');

    if (!storedValue) {
      return '';
    }

    try {
      return JSON.parse(storedValue);
    } catch {
      return storedValue;
    }
  }

  // =========================================
  // CREATE FORM
  // =========================================

  makeForm(): void {
    this.addEditAttachmentForm = this.fb.group({
      abc: [[], Validators.required],
      AccountID: [this.accountId, Validators.required],
      FolderID: [''],
      AttachedBy: ['jj'],
      Description: [''],
      PolicyType: [''],
      TransactionType: [''],
      TeamName: ['Endrosement'],
      EnteredBy: [this.userName]
    });
  }

  get productForm() {
    return this.addEditAttachmentForm.controls;
  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  // =========================================
  // CHECK ALLOWED FILE TYPE
  // Used by HTML template
  // =========================================

 isAllowedFile(file: File): boolean {
  const fileName = file.name.toLowerCase();

  if (file.type.startsWith('image/')) {
    return true;
  }

  return this.allowedExtensions.some(extension =>
    fileName.endsWith(extension)
  );
}

  // =========================================
  // GET FOLDER DETAILS
  // =========================================

  getAllFileDetail(): void {
    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({
      next: (data: any) => {
        try {
          const obj = typeof data === 'string'
            ? JSON.parse(data)
            : data;

          this.listOfAllFolder = obj?.Folders || [];
        } catch (error) {
          console.error('Folder response parsing error:', error);
          this.listOfAllFolder = [];
        }
      },
      error: (error: any) => {
        console.error('Folder loading error:', error);

        this.toastr.error(
          'Unable to load folder details.',
          'Error'
        );
      }
    });
  }

  // =========================================
  // DRAG OVER
  // =========================================

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.isUploading) {
      return;
    }

    this.isDragOver = true;
  }

  // =========================================
  // DRAG LEAVE
  // =========================================

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDragOver = false;
  }

  // =========================================
  // DROP MULTIPLE FILES
  // =========================================

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDragOver = false;

    if (this.isUploading) {
      return;
    }

    const droppedFiles = event.dataTransfer?.files;

    if (!droppedFiles || droppedFiles.length === 0) {
      return;
    }

    this.addFiles(Array.from(droppedFiles));
  }

  // =========================================
  // FILE BROWSE SELECTION
  // =========================================

  onFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const selectedFiles = Array.from(input.files);

    this.addFiles(selectedFiles);

    // Reset input so the same file can be selected again
    input.value = '';
  }

  // =========================================
  // COMMON MULTIPLE FILE HANDLER
  // =========================================

  addFiles(selectedFiles: File[]): void {
    if (this.isUploading) {
      return;
    }

    const validFiles: File[] = [];

    selectedFiles.forEach(file => {

      // Check file format
      if (!this.isAllowedFile(file)) {
        this.toastr.warning(
          `${file.name} is not a supported file type.`,
          'Invalid File'
        );

        return;
      }

      // Check duplicate file
      const alreadyExists = this.myFile.some(existingFile =>
        existingFile.name === file.name &&
        existingFile.size === file.size &&
        existingFile.lastModified === file.lastModified
      );

      if (alreadyExists) {
        this.toastr.info(
          `${file.name} is already selected.`,
          'Duplicate File'
        );

        return;
      }

      validFiles.push(file);
    });

    // Add new files without removing previously selected files
    if (validFiles.length > 0) {
      this.myFile = [
        ...this.myFile,
        ...validFiles
      ];

      this.updateFileFormValue();

      this.toastr.success(
        `${validFiles.length} file(s) added successfully.`,
        'Files Added'
      );
    }

    console.log('Total Selected Files:', this.myFile.length);
  }

  // =========================================
  // UPDATE FORM FILE VALUE
  // =========================================

  updateFileFormValue(): void {
    const fileControl = this.addEditAttachmentForm.get('abc');

    fileControl?.setValue(this.myFile);
    fileControl?.updateValueAndValidity();

    this.files = this.myFile.length > 0
      ? this.myFile[this.myFile.length - 1]
      : null;
  }

  // =========================================
  // REMOVE SELECTED FILE
  // =========================================

  removeFile(index: number): void {
    if (this.isUploading) {
      return;
    }

    this.myFile = this.myFile.filter(
      (_, i) => i !== index
    );

    this.updateFileFormValue();
  }

  // =========================================
  // SUBMIT / MULTIPLE FILE UPLOAD
  // =========================================

  onSubmit(): void {
    this.submit = true;

    if (this.isUploading) {
      return;
    }

    if (this.myFile.length === 0) {
      this.toastr.warning(
        'Please select at least one file.',
        'File Required'
      );

      return;
    }

    if (this.addEditAttachmentForm.invalid) {
      this.addEditAttachmentForm.markAllAsTouched();
      return;
    }

    this.isUploading = true;
    this.showFiv = false;

    const productFormData = new FormData();

    // Append every selected file using the same field name
    this.myFile.forEach((file: File, index: number) => {
      productFormData.append(
        'abc',
        file,
        file.name
      );

      console.log(
        `Uploading File ${index + 1}:`,
        file.name,
        file.size
      );
    });

    // Get other form values
    const formValue = this.addEditAttachmentForm.getRawValue();

    // Append remaining fields
    productFormData.append(
      'AccountID',
      String(this.accountId || '')
    );

    productFormData.append(
      'AttachedBy',
      String(formValue.AttachedBy || '')
    );

    productFormData.append(
      'Description',
      String(formValue.Description || '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.userName || '')
    );

    productFormData.append(
      'PolicyType',
      String(formValue.PolicyType || '')
    );

    productFormData.append(
      'TransactionType',
      String(formValue.TransactionType || '')
    );

    productFormData.append(
      'TeamName',
      String(formValue.TeamName || 'Endrosement')
    );

    productFormData.append(
      'FolderID',
      String(formValue.FolderID || '')
    );

    console.log('Total Files:', this.myFile.length);

    // Call upload API
    this._addProduct(productFormData);
  }

  // =========================================
  // API CALL
  // =========================================

  private _addProduct(productData: FormData): void {
    this.http.addEditFormDataText(
      ApiUrl.uploadPolicyAndEndrosementAttachement,
      productData
    ).subscribe({
      next: (data: any) => {
        console.log('Upload Success:', data);

        this.isUploading = false;
        this.showFiv = true;

        this.toastr.success(
          'All files uploaded successfully.',
          'Success',
          {
            timeOut: 3000
          }
        );

        this.dialogRef.close(true);

        this.changeLocation();
      },

      error: (error: any) => {
        console.error('Upload Error:', error);
        console.error('Status:', error.status);
        console.error('Error Body:', error.error);

        this.isUploading = false;
        this.showFiv = true;

        this.toastr.error(
          error.error?.message ||
          error.message ||
          'File upload failed.',
          'Upload Error'
        );
      }
    });
  }

  // =========================================
  // CLOSE DIALOG
  // =========================================

  onNoClick1(): void {
    this.dialogRef.close();
  }

  // =========================================
  // REFRESH CURRENT ROUTE
  // =========================================

  changeLocation(): void {
    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {
      this.router.navigateByUrl(currentRoute);
    });
  }
}
