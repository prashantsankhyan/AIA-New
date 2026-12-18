
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MaterialModule } from '../../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../../spinner/spinner.component';

import { MatDialogRef } from '@angular/material/dialog';

import { AllApiService } from '../../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../../_core/apiUrl';

import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-add-edit-agency-document',
  standalone: true,

  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],

  templateUrl: './add-edit-agency-document.component.html',
  styleUrl: './add-edit-agency-document.component.scss'
})
export class AddEditAgencyDocumentComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  addEditAttachmentForm!: FormGroup;

  submit = false;
  showFiv = true;

  userName = '';
  accountName = '';
  teamName = '';

  myFile: File[] = [];
  files: File | null = null;

  isDragOver = false;

  agencyDocumentSearchCtrl = new FormControl('');

  selectedAgencyDocument = '';

  filteredAgencyDocuments: string[] = [];

  agencyDocuments: string[] = [
    'All Licenses-AIA',
    'Parmjit Dhami',
    'Farmers insurance',
    'Cyber Liability',
    'Surplus Lines Tax',
    'Agency Info',
    'Bhuta Dhami',
    'Kabir Sidhu',
    'Nation Producer Number (NPN)',
    'Passwords',
    'Cyber Insurancer',
    'Renewal Test Certificates-Parm Dhami & Sandy',
    'Bond',
    'Commercial Reqester-DMV-MVR(Related)',
    'E&O',
    'Miscellaneous Receipts',
    'Pardeep Sidhu',
    'Tax',
    'Two Bros-Invoices',
    'Rain sbd hill',
    'W9'
  ];

  constructor(
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<AddEditAgencyDocumentComponent>
  ) {}

  // INIT
  ngOnInit(): void {

    this.userName = sessionStorage.getItem('UserName') || '';
    this.teamName = localStorage.getItem('teamName') || '';
    this.accountName = localStorage.getItem('accountName') || '';

    this.agencyDocuments.sort((a, b) => a.localeCompare(b));

    this.filteredAgencyDocuments = [...this.agencyDocuments];

    this.makeForm();

    this.agencyDocumentSearchCtrl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(search => {

        const value = (search || '').toLowerCase().trim();

        this.filteredAgencyDocuments = value
          ? this.agencyDocuments.filter(doc =>
              doc.toLowerCase().includes(value)
            )
          : [...this.agencyDocuments];

      });

  }

  // FORM
  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: ['', Validators.required],

      Invoice: [''],

      AgencyDocument: ['', Validators.required],

      Description: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(500)
        ]
      ],

      EnteredBy: [this.userName]

    });

  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

  // SELECT AGENCY FOLDER
  selectAgencyDocument(folder: string): void {

    this.selectedAgencyDocument = folder;

    this.addEditAttachmentForm
      .get('AgencyDocument')
      ?.setValue(folder);

    this.addEditAttachmentForm
      .get('AgencyDocument')
      ?.markAsTouched();

  }

  // FILE INPUT
  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.addFiles(input.files);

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
  onFileDrop(event: DragEvent): void {

    event.preventDefault();
    event.stopPropagation();

    this.isDragOver = false;

    this.addFiles(event.dataTransfer?.files || null);

  }

  // ADD MULTIPLE FILES
  private addFiles(fileList: FileList | null): void {

    if (!fileList?.length) {
      return;
    }

    for (let i = 0; i < fileList.length; i++) {

      const newFile = fileList.item(i);

      if (!newFile) {
        continue;
      }

      const alreadyExists = this.myFile.some(file =>
        file.name === newFile.name &&
        file.size === newFile.size &&
        file.lastModified === newFile.lastModified
      );

      if (!alreadyExists) {
        this.myFile.push(newFile);
      }

    }

    this.updateFileControl();

  }

  // UPDATE FILE CONTROL
  private updateFileControl(): void {

    this.files = this.myFile[0] || null;

    const control = this.addEditAttachmentForm.get('abc');

    control?.setValue(this.myFile.length ? this.myFile : '');

    control?.markAsTouched();

    control?.updateValueAndValidity();

  }

  // REMOVE FILE
  removeFile(index: number): void {

    if (index < 0 || index >= this.myFile.length) {
      return;
    }

    this.myFile.splice(index, 1);

    this.updateFileControl();

  }

  // CLEAR ALL FILES
  clearAllFiles(): void {

    this.myFile = [];

    this.updateFileControl();

  }

  // TOTAL SIZE
  get totalFileSize(): number {

    return this.myFile.reduce(
      (total, file) => total + file.size,
      0
    );

  }

  // FORMAT SIZE
  formatFileSize(bytes: number): string {

    if (bytes < 1024) {
      return bytes + ' B';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';

  }

  // FILE ICON
  getFileIcon(file: File): string {

    const extension = file.name.split('.').pop()?.toLowerCase();

    const icons: Record<string, string> = {

      pdf: 'picture_as_pdf',

      doc: 'description',
      docx: 'description',

      xls: 'table_chart',
      xlsx: 'table_chart',
      csv: 'table_chart',

      ppt: 'slideshow',
      pptx: 'slideshow',

      jpg: 'image',
      jpeg: 'image',
      png: 'image',
      gif: 'image',

      eml: 'email',
      msg: 'email',

      wav: 'audio_file',
      txt: 'text_snippet',
      ico: 'image'

    };

    return icons[extension || ''] || 'insert_drive_file';

  }

  // SUBMIT
  onSubmit(): void {

    this.submit = true;

    if (
      this.addEditAttachmentForm.invalid ||
      this.myFile.length === 0
    ) {

      this.addEditAttachmentForm.markAllAsTouched();

      if (this.myFile.length === 0) {

        this.addEditAttachmentForm
          .get('abc')
          ?.setErrors({ required: true });

      }

      return;
    }

    this.showFiv = false;

    const formData = new FormData();

    // MULTIPLE FILES
    this.myFile.forEach(file => {

      formData.append('abc', file, file.name);

    });

    // NO ACCOUNT ID REQUIRED

    formData.append(
      'Invoice',
      this.addEditAttachmentForm.get('Invoice')?.value || ''
    );

    formData.append(
      'AgencyDocument',
      this.addEditAttachmentForm.get('AgencyDocument')?.value || ''
    );

    formData.append(
      'Description',
      (this.addEditAttachmentForm.get('Description')?.value || '').trim()
    );

    formData.append(
      'EnteredBy',
      this.addEditAttachmentForm.get('EnteredBy')?.value || ''
    );

    // DEBUG
    formData.forEach((value, key) => {
      console.log(key, value);
    });

    this.saveAttachment(formData);

  }

  // SAVE API
  private saveAttachment(formData: FormData): void {

    this.http
      .addEditFormDataText(
        ApiUrl.addAccountIngAttachement,
        formData
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({

        next: (data: any) => {

          console.log('Agency Document Upload Response:', data);

          this.toastr.success(
            'Agency documents uploaded successfully',
            'Success',
            { timeOut: 3000 }
          );

          this.dialogRef.close(true);

        },

        error: (error: any) => {

          console.error('Agency Document Upload Error:', error);

          this.showFiv = true;

          this.toastr.error(
            error?.error?.message || 'File upload failed',
            'Error',
            { timeOut: 3000 }
          );

        }

      });

  }

  // CLOSE
  onNoClick1(): void {

    this.dialogRef.close(false);

  }

  // DESTROY
  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();

  }

}
