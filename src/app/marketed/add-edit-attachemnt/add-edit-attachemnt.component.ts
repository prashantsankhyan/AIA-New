
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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

import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AllApiService } from '../../_service/all-api.service';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-add-edit-attachemnt',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-edit-attachemnt.component.html',
  styleUrl: './add-edit-attachemnt.component.scss'
})
export class AddEditAttachemntComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  accountId: any = '';
  accountName = '';

  FileDisplay!: string | ArrayBuffer;
  files: File[] = [];
  file: File | null = null;

  listOfAllFolder: any[] = [];
  fileName = '';

  showFiv = true;
  userPermission: any;
  name = '';
  detail = '';

  // Selected files
  myFile: File[] = [];
  fileNameLista: File[] = [];

  saveButtonShow = true;
  userName: any;
  teamName: any;

  isDragging = false;
  displayError = false;
  displayErrorMessage = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private cRouter: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddEditAttachemntComponent>
  ) {}

  ngOnInit(): void {

    const storedAccountId = localStorage.getItem('accountId');

    try {
      this.accountId = storedAccountId
        ? JSON.parse(storedAccountId)
        : '';
    } catch {
      this.accountId = storedAccountId || '';
    }

    this.teamName = localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('accountName') || '';

    this.makeForm();
    this.getAllFileDetail();
  }

  // GET FOLDER DETAILS
  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({
      next: (data: any) => {

        let response = data;

        if (typeof response === 'string') {
          try {
            response = JSON.parse(response);
          } catch {
            response = {};
          }
        }

        this.listOfAllFolder = response?.Folders || [];
      },
      error: (error: any) => {
        console.error('Folder API Error:', error);
      }
    });
  }

  // FORM
  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [null, Validators.required],

      AccountID: [this.accountId, Validators.required],

      AttachedBy: [''],

      Description: ['', Validators.required],

      ChangeType: [''],

      PolicyType: [''],

      UnderPolicy: [''],

      EnteredBy: [this.userName]

    });
  }

  get productForm() {
    return this.addEditAttachmentForm.controls;
  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  // FILE INPUT
  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.addSelectedFiles(Array.from(input.files));
    }

    // Allow selecting same file again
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

  // DROP FILES
  onFileDrop(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

    const droppedFiles = Array.from(
      event.dataTransfer?.files || []
    );

    this.addSelectedFiles(droppedFiles);
  }

  // ADD MULTIPLE FILES
 
addSelectedFiles(selectedFiles: File[]): void {

  const allowedExtensions = [
    // Excel
    'xlsx', 'xls', 'xlsm', 'xlsb', 'csv',

    // PDF
    'pdf',

    // Word
    'doc', 'docx', 'docm', 'rtf',

    // PowerPoint
    'ppt', 'pptx', 'pptm',

    // Email
    'eml', 'msg',

    // Images
    'jpg', 'jpeg', 'png', 'gif',
    'bmp', 'webp', 'svg', 'tif', 'tiff',

    // Text
    'txt', 'log', 'xml', 'json',

    // Audio
    'wav', 'mp3', 'aac', 'ogg', 'm4a',

    // Video
    'mp4', 'avi', 'mov', 'wmv', 'mkv',

    // Archives
    'zip', 'rar', '7z', 'tar', 'gz',

    // Other
    'odt', 'ods', 'odp'
  ];

  selectedFiles.forEach(file => {

    const extension = file.name
      .split('.')
      .pop()
      ?.toLowerCase();

    if (!extension || !allowedExtensions.includes(extension)) {
      this.toastr.warning(
        `File format not supported: ${file.name}`,
        'Invalid File'
      );
      return;
    }

    const alreadyExists = this.myFile.some(
      existing =>
        existing.name === file.name &&
        existing.size === file.size &&
        existing.lastModified === file.lastModified
    );

    if (!alreadyExists) {
      this.myFile.push(file);
    }
  });

  this.updateFileList();
}


  // UPDATE SELECTED FILE LIST AND FORM
  updateFileList(): void {

    this.files = [...this.myFile];

    this.fileNameLista = [...this.myFile];

    this.detail = this.myFile
      .map(file => file.name)
      .join(', ');

    this.addEditAttachmentForm
      .get('abc')
      ?.setValue(this.myFile.length ? this.myFile : null);

    this.addEditAttachmentForm
      .get('abc')
      ?.updateValueAndValidity();
  }

  // REMOVE SELECTED FILE
  removeFile(index: number): void {

    if (index < 0 || index >= this.myFile.length) {
      return;
    }

    this.myFile.splice(index, 1);

    this.updateFileList();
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
    this.displayErrorMessage = '';

    this.addEditAttachmentForm.markAllAsTouched();

    if (
      this.addEditAttachmentForm.invalid ||
      this.myFile.length === 0
    ) {

      this.showFiv = true;

      this.toastr.warning(
        'Please select file and fill required details',
        'Validation'
      );

      return;
    }

    const productFormData = new FormData();

    // Append all selected files with same API field name
    this.myFile.forEach(file => {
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
      'ChangeType',
      String(this.addEditAttachmentForm.get('ChangeType')?.value ?? '')
    );

    productFormData.append(
      'PolicyType',
      String(this.addEditAttachmentForm.get('PolicyType')?.value ?? '')
    );

    productFormData.append(
      'UnderPolicy',
      String(this.addEditAttachmentForm.get('UnderPolicy')?.value ?? '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addEditAttachmentForm.get('EnteredBy')?.value ?? '')
    );

    this.showFiv = false;

    this._addProduct(productFormData);
  }

  // API CALL
  private _addProduct(productData: FormData): void {

    this.http.addEditFormDataText(
      ApiUrl.uploadSubmissionFile,
      productData
    ).subscribe({

      next: (data: any) => {

        console.log('Attachment Upload Response:', data);

        let response = data;

        if (typeof response === 'string') {
          try {
            response = JSON.parse(response);
          } catch {
            // Keep plain text response
          }
        }

        // Check API response
        if (
          response === false ||
          response?.success === false ||
          response?.Success === false
        ) {

          this.showFiv = true;
          this.displayError = true;

          this.displayErrorMessage =
            response?.message ||
            response?.Message ||
            'File upload failed';

          this.toastr.error(
            this.displayErrorMessage,
            'Upload Error'
          );

          return;
        }

        this.showFiv = true;

        this.toastr.success(
          'Files uploaded successfully',
          'Success',
          { timeOut: 3000 }
        );

        // Close dialog and notify parent
        this.dialogRef.close(true);
      },

      error: (error: any) => {

        console.error('Attachment Upload Error:', error);

        this.showFiv = true;
        this.displayError = true;

        this.displayErrorMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message ||
              error.error?.title ||
              'Unable to upload files. Please try again.';

        this.toastr.error(
          this.displayErrorMessage,
          'Upload Error',
          { timeOut: 4000 }
        );
      }

    });
  }

  showSuccess(): void {

    this.toastr.success(
      'Files uploaded successfully',
      'Success',
      { timeOut: 3000 }
    );

    this.showFiv = true;
  }

  onNoClick1(): void {
    this.dialogRef.close();
  }

  // Use only if you need to refresh this component's route manually
  changeLocation(): void {

    const currentRoute = this.router.url;

    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {
      this.router.navigateByUrl(currentRoute);
    });
  }
}
