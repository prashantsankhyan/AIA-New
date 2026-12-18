
import { Component, Inject, OnInit } from '@angular/core';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { ApiUrl } from '../../../_core/apiUrl';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-policy-attachement',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-edit-policy-attachement.component.html',
  styleUrl: './add-edit-policy-attachement.component.scss'
})
export class AddEditPolicyAttachementComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  accountId = '';
  accountName: any;
  userName: any;
  teamName: any;

  showFiv = true;
  isUploading = false;

  selectedFiles: File[] = [];
  listOfAllFolder: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private cRouter: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddEditPolicyAttachementComponent>
  ) {}

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '{}'
    );

    this.teamName = localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('accountName');

    this.makeForm();
    this.getAllFileDetail();
  }

  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [[], Validators.required],
      AccountID: [this.accountId, Validators.required],

      Binding: [''],
      Policies: [''],
      Proposal: [''],
      Bors: [''],
      Notice: [''],

      FolderID: [''],
      AttachedBy: ['1'],
      Description: [''],

      PolicyType: [''],
      TransactionType: [''],
      TeamName: ['Binding'],

      EnteredBy: [this.userName]

    });
  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({
      next: (data: any) => {
        this.listOfAllFolder = data?.Folders || data?.folders || [];
      },
      error: (error: any) => {
        console.error('Folder API Error:', error);
      }
    });
  }

  // =====================================
  // FILE SELECTION
  // =====================================

  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const newFiles = Array.from(input.files);

    newFiles.forEach(file => {

      const alreadyExists = this.selectedFiles.some(
        existing =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );

      if (!alreadyExists) {
        this.selectedFiles.push(file);
      }

    });

    this.addEditAttachmentForm.patchValue({
      abc: this.selectedFiles
    });

    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

    // Allows selecting the same file again after removal
    input.value = '';
  }

  // =====================================
  // REMOVE FILE
  // =====================================

  removeFile(index: number): void {

    this.selectedFiles.splice(index, 1);

    this.addEditAttachmentForm.patchValue({
      abc: this.selectedFiles
    });

    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();
  }

  // =====================================
  // FILE ICON
  // =====================================

  getFileIcon(file: File): string {

    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {

      case 'pdf':
        return 'fa-file-pdf-o';

      case 'xls':
      case 'xlsx':
        return 'fa-file-excel-o';

      case 'doc':
      case 'docx':
        return 'fa-file-word-o';

      case 'ppt':
      case 'pptx':
        return 'fa-file-powerpoint-o';

      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return 'fa-file-image-o';

      case 'txt':
        return 'fa-file-text-o';

      default:
        return 'fa-file-o';
    }
  }

  getFileSize(size: number): string {

    if (size < 1024) {
      return size + ' B';
    }

    if (size < 1024 * 1024) {
      return (size / 1024).toFixed(2) + ' KB';
    }

    return (size / (1024 * 1024)).toFixed(2) + ' MB';
  }

  get totalFileSize(): string {

    const total = this.selectedFiles.reduce(
      (sum, file) => sum + file.size, 0
    );

    return this.getFileSize(total);
  }

  // =====================================
  // SUBMIT
  // =====================================

  onSubmit(): void {

    this.submit = true;

    if (this.addEditAttachmentForm.invalid || this.selectedFiles.length === 0) {

      this.addEditAttachmentForm.markAllAsTouched();

      this.toastr.warning(
        'Please select at least one file.',
        'Required'
      );

      return;
    }

    if (this.isUploading) {
      return;
    }

    const formData = new FormData();

    // Multiple files with same field name
    this.selectedFiles.forEach(file => {
      formData.append('abc', file, file.name);
    });

    const fields = [
      'AccountID',
      'Policies',
      'Binding',
      'Proposal',
      'EnteredBy',
      'Bors',
      'Notice',
      'TeamName',
      'AttachedBy',
      'Description',
      'PolicyType',
      'TransactionType',
      'FolderID'
    ];

    fields.forEach(key => {

      const value = this.addEditAttachmentForm.get(key)?.value;

      if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }

    });

    this.uploadFiles(formData);
  }

  // =====================================
  // API UPLOAD
  // =====================================

  private uploadFiles(formData: FormData): void {

    this.isUploading = true;

    this.http.addEditFormDataText(
      ApiUrl.uploadPolicyAndEndrosementAttachement,
      formData
    ).subscribe({

      next: (data: any) => {

        console.log('Upload API Response:', data);

        this.isUploading = false;

        this.toastr.success(
          'Files uploaded successfully.',
          'Upload Complete'
        );

        this.dialogRef.close(true);

      },

      error: (error: any) => {

        this.isUploading = false;

        console.error('Upload Error Details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error,
          url: error.url
        });

        this.toastr.error(
          error.status === 200
            ? 'Server returned a response that Angular could not process. Check API response format.'
            : 'File upload failed. Please try again.',
          'Upload Error',
          { timeOut: 6000 }
        );

      }

    });
  }

  onNoClick1(): void {
    this.dialogRef.close();
  }

  get productForm() {
    return this.addEditAttachmentForm.controls;
  }

}
