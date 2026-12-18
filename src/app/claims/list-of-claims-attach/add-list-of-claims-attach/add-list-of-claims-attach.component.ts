
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterModule } from '@angular/router';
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
  selector: 'app-add-list-of-claims-attach',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-list-of-claims-attach.component.html',
  styleUrl: './add-list-of-claims-attach.component.scss'
})
export class AddListOfClaimsAttachComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  accountId = '';
  userName: any;
  accountName: any;
  teamName: any;

  myFile: File[] = [];
  listOfAllFolder: any[] = [];

  showFiv = true;
  isDragOver = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AddListOfClaimsAttachComponent>
  ) {}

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

  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [[], Validators.required],

      AccountID: [this.accountId, Validators.required],

      AttachedBy: ['1'],

      Description: [''],

      PolicyType: [''],

      TeamName: ['Claim'],

      TransactionType: ['0'],

      EnteredBy: [this.userName]

    });

  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder)
      .subscribe({

        next: (data: any) => {

          const obj =
            typeof data === 'string'
              ? JSON.parse(data)
              : data;

          this.listOfAllFolder = obj?.Folders || [];

        },

        error: (error: any) => {
          console.error('Folder API Error:', error);
        }

      });

  }

  // FILE INPUT
  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
      this.addFiles(Array.from(input.files));
    }

    // Same file can be selected again
    input.value = '';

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

      this.addFiles(
        Array.from(event.dataTransfer.files)
      );

    }

  }

  // ADD MULTIPLE FILES
  addFiles(selectedFiles: File[]): void {

    selectedFiles.forEach((file: File) => {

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

    this.updateFileControl();

  }

  // REMOVE SELECTED FILE
  removeFile(index: number): void {

    this.myFile.splice(index, 1);

    this.updateFileControl();

  }

  // CLEAR ALL FILES
  clearFiles(): void {

    this.myFile = [];

    this.updateFileControl();

  }

  updateFileControl(): void {

    const control = this.addEditAttachmentForm.get('abc');

    control?.setValue(this.myFile);
    control?.markAsTouched();
    control?.updateValueAndValidity();

  }

  // FILE SIZE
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

    if (this.addEditAttachmentForm.invalid || this.myFile.length === 0) {

      this.toastr.warning('Please select at least one file.');
      return;

    }

    const productFormData = new FormData();

    // IMPORTANT: Append every file using same key
    this.myFile.forEach((file: File) => {

      productFormData.append('abc', file, file.name);

    });

    productFormData.append(
      'AccountID',
      String(this.addEditAttachmentForm.get('AccountID')?.value || '')
    );

    productFormData.append(
      'EnteredBy',
      String(this.addEditAttachmentForm.get('EnteredBy')?.value || '')
    );

    productFormData.append(
      'TeamName',
      String(this.addEditAttachmentForm.get('TeamName')?.value || '')
    );

    productFormData.append(
      'AttachedBy',
      String(this.addEditAttachmentForm.get('AttachedBy')?.value || '')
    );

    productFormData.append(
      'Description',
      String(this.addEditAttachmentForm.get('Description')?.value || '')
    );

    productFormData.append(
      'PolicyType',
      String(this.addEditAttachmentForm.get('PolicyType')?.value || '')
    );

    productFormData.append(
      'TransactionType',
      String(this.addEditAttachmentForm.get('TransactionType')?.value || '')
    );

    this.uploadFiles(productFormData);

  }

  // API UPLOAD
  private uploadFiles(productData: FormData): void {

    this.showFiv = false;

    this.http.addEditFormDataText(
      ApiUrl.uploadAttachementClaim,
      productData
    ).subscribe({

      next: (response: any) => {

        console.log('Upload Response:', response);

        this.showFiv = true;

        this.toastr.success(
          'All files uploaded successfully.',
          'Success'
        );

        this.dialogRef.close(true);

      },

      error: (error: any) => {

        console.error('Upload API Error:', error);

        this.showFiv = true;

        this.toastr.error(
          error?.error?.errorMessage ||
          error?.error?.message ||
          'Unable to upload files. Please try again.',
          'Upload Failed'
        );

      }

    });

  }

  closeModel(): void {

    this.dialogRef.close();

  }

}
