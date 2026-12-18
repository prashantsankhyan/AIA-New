
import { Component, Inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ApiUrl } from '../../../_core/apiUrl';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';

import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-transaction-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-edit-transaction-attachment.component.html',
  styleUrl: './add-edit-transaction-attachment.component.scss'
})

export class AddEditTransactionAttachmentComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  accountId = '';

  files: File[] = [];

  listOfAllFolder: any[] = [];

  fileName = '';

  showFiv = true;
  saveButtonShow = true;

  userPermission: any;
  userName: any;
  accountName: any;
  teamName: any;

  isDragOver = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddEditTransactionAttachmentComponent>
  ) {}

  // INITIALIZE
  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.teamName = localStorage.getItem('teamName');

    this.userName = sessionStorage.getItem('UserName');

    this.accountName = localStorage.getItem('accountName');

    this.makeForm();

    this.getAllFileDetail();

  }

  // CREATE FORM
  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [[], Validators.required],

      AccountID: [this.accountId, Validators.required],

      AttachedBy: [this.userName],

      Description: [''],

      EnteredBy: [this.userName],

      PolicyType: [''],

      TransactionType: ['']

    });

  }

  // FORM CONTROLS
  get productForm() {
    return this.addEditAttachmentForm.controls;
  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  // GET FOLDER DETAILS
  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({

      next: (data: any) => {

        this.listOfAllFolder = data?.Folders || [];

      },

      error: (error: any) => {

        console.error('Folder loading error:', error);

      }

    });

  }

  // FILE INPUT
  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.addFiles(Array.from(input.files));

      input.value = '';

    }

  }

  // ADD MULTIPLE FILES
  addFiles(selectedFiles: File[]): void {

    selectedFiles.forEach((file: File) => {

      const alreadyExists = this.files.some(existingFile =>

        existingFile.name === file.name &&
        existingFile.size === file.size &&
        existingFile.lastModified === file.lastModified

      );

      if (!alreadyExists) {

        this.files.push(file);

      }

    });

    this.updateFileForm();

  }

  // UPDATE FILE FORM
  updateFileForm(): void {

    this.addEditAttachmentForm.patchValue({

      abc: this.files

    });

    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

  }

  // DRAG OVER
  onDragOver(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragOver = true;

  }

  // DRAG LEAVE
  onDragLeave(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragOver = false;

  }

  // DROP FILES
  onDrop(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragOver = false;

    if (event.dataTransfer?.files?.length) {

      const droppedFiles = Array.from(event.dataTransfer.files);

      this.addFiles(droppedFiles);

    }

  }

  // REMOVE SINGLE FILE
  removeFile(index: number): void {

    this.files.splice(index, 1);

    this.updateFileForm();

  }

  // CLEAR ALL FILES
  clearFiles(): void {

    this.files = [];

    this.updateFileForm();

    this.submit = false;

  }

  // GET FILE ICON
  getFileIcon(file: File): string {

    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {

      case 'pdf':
        return 'picture_as_pdf';

      case 'doc':
      case 'docx':
        return 'description';

      case 'xls':
      case 'xlsx':
        return 'table_chart';

      case 'ppt':
      case 'pptx':
        return 'slideshow';

      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return 'image';

      case 'wav':
      case 'mp3':
        return 'audio_file';

      default:
        return 'insert_drive_file';

    }

  }

  // FORMAT FILE SIZE
  formatFileSize(size: number): string {

    if (size < 1024) {

      return size + ' B';

    }

    if (size < 1024 * 1024) {

      return (size / 1024).toFixed(2) + ' KB';

    }

    return (size / (1024 * 1024)).toFixed(2) + ' MB';

  }

  // SUBMIT
  onSubmit(): void {

    this.submit = true;

    if (
      this.addEditAttachmentForm.invalid ||
      this.files.length === 0
    ) {

      this.addEditAttachmentForm.markAllAsTouched();

      this.toastr.warning(
        'Please select at least one file.',
        'Validation'
      );

      return;

    }

    const productFormData = new FormData();

    // MULTIPLE FILES
    this.files.forEach((file: File) => {

      productFormData.append('abc', file, file.name);

    });

    productFormData.append(
      'AccountID',
      String(this.addEditAttachmentForm.get('AccountID')?.value ?? '')
    );

    productFormData.append(
      'AttachedBy',
      String(this.addEditAttachmentForm.get('AttachedBy')?.value ?? '')
    );

    productFormData.append(
      'Description',
      String(this.addEditAttachmentForm.get('Description')?.value ?? '')
    );

    productFormData.append(
      'PolicyType',
      String(this.addEditAttachmentForm.get('PolicyType')?.value ?? '')
    );

    productFormData.append(
      'TransactionType',
      String(this.addEditAttachmentForm.get('TransactionType')?.value ?? '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addEditAttachmentForm.get('EnteredBy')?.value ?? '')
    );

    this._addProduct(productFormData);

  }

  // UPLOAD API
  private _addProduct(productData: FormData): void {

    this.showFiv = false;

    this.saveButtonShow = false;

    this.http.addEditFormDataText(
      ApiUrl.uploadTransactionFile,
      productData
    ).subscribe({

      next: (data: any) => {

        console.log('Upload response:', data);

        this.showFiv = true;

        this.saveButtonShow = true;

        this.showSuccess();

        this.dialogRef.close(true);

        this.changeLocation();

      },

      error: (error: HttpErrorResponse) => {

        console.error('File upload error:', error);

        this.showFiv = true;

        this.saveButtonShow = true;

        let errorMessage = 'Unable to upload files. Please try again.';

        if (error.error instanceof ErrorEvent) {

          errorMessage = error.error.message;

        } else if (error.error?.message) {

          errorMessage = error.error.message;

        } else if (
          typeof error.error === 'string' &&
          error.error.trim()
        ) {

          errorMessage = error.error;

        } else if (error.status === 200) {

          errorMessage =
            'Server returned an invalid response. Please check API response format.';

        }

        this.toastr.error(errorMessage, 'Upload Failed');

      }

    });

  }

  // SUCCESS MESSAGE
  showSuccess(): void {

    this.toastr.success('Files uploaded successfully.', 'Success', {
      timeOut: 3000
    });

  }

  // CLOSE DIALOG
  onNoClick1(): void {

    this.dialogRef.close();

  }

  // REFRESH CURRENT ROUTE
  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {

      this.router.navigateByUrl(currentRoute);

    });

  }

}
