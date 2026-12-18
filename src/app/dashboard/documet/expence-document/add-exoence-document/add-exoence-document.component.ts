
import { CommonModule } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';

import { MaterialModule } from '../../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../../spinner/spinner.component';
import { AllApiService } from '../../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../../_core/apiUrl';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';

@Component({
  selector: 'app-add-exoence-document',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SpinnerComponent,
    NgxMatSelectSearchModule
  ],
  templateUrl: './add-exoence-document.component.html',
  styleUrl: './add-exoence-document.component.scss'
})
export class AddExoenceDocumentComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  addEditAttachmentForm!: FormGroup;

  submit = false;
  showFiv = true;
  isDragOver = false;

  myFile: File[] = [];
  files: File | null = null;

  userName = '';

  documentTypeSearchCtrl = new FormControl('');

  documentTypes: string[] = [
    'Resource Pro-Invoice',
    'Surplus Lines-Invoice',
    'Applied Invoice',
    'Cab & Carrier Software-Invoice',
    'Computer Devices & Related-Invoice',
    'Docu Sign',
    'DYL',
    'E&O',
    'Electricity',
    'Gifts',
    'Internet',
    'Miscellaneous',
    'MVRs',
    'Phone Devices & Related',
    'Producer-Commissions',
    'Team-Viewer',
    'Excel Sheet-Expenses'
  ];

  filteredDocumentTypes: string[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<AddExoenceDocumentComponent>
  ) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('UserName') || '';

    this.documentTypes.sort((a, b) => a.localeCompare(b));
    this.filteredDocumentTypes = [...this.documentTypes];

    this.makeForm();

    this.documentTypeSearchCtrl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(search => {
        const value = (search || '').toLowerCase().trim();

        this.filteredDocumentTypes = value
          ? this.documentTypes.filter(item =>
              item.toLowerCase().includes(value)
            )
          : [...this.documentTypes];
      });
  }

  // FORM
  makeForm(): void {
    this.addEditAttachmentForm = this.fb.group({
      abc: ['', Validators.required],
      AgencyDocument: [''],
      Invoice: [''],
      DocumentType: ['', Validators.required],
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

  // SELECT EXPENSE FOLDER
  selectDocumentType(type: string): void {
    this.addEditAttachmentForm.get('DocumentType')?.setValue(type);
    this.addEditAttachmentForm.get('DocumentType')?.markAsTouched();
  }

  // FILE INPUT
  onFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);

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

  // REMOVE SELECTED FILE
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

  // UPDATE FILE CONTROL
  private updateFileControl(): void {
    this.files = this.myFile[0] || null;

    const control = this.addEditAttachmentForm.get('abc');

    control?.setValue(this.myFile.length ? this.myFile : '');
    control?.markAsTouched();
    control?.updateValueAndValidity();
  }

  // FILE SIZE
  get totalFileSize(): number {
    return this.myFile.reduce((total, file) => total + file.size, 0);
  }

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
      txt: 'text_snippet'
    };

    return icons[extension || ''] || 'insert_drive_file';
  }

  // SUBMIT
  onSubmit(): void {
    this.submit = true;

    if (this.addEditAttachmentForm.invalid || this.myFile.length === 0) {
      this.addEditAttachmentForm.markAllAsTouched();

      if (this.myFile.length === 0) {
        this.addEditAttachmentForm.get('abc')?.setErrors({ required: true });
      }

      return;
    }

    this.showFiv = false;

    const formData = new FormData();

    // Keep existing API file key
    this.myFile.forEach(file => {
      formData.append('abc', file, file.name);
    });

    formData.append(
      'Invoice',
      this.addEditAttachmentForm.get('Invoice')?.value || ''
    );

    formData.append(
      'AgencyDocument',
      this.addEditAttachmentForm.get('AgencyDocument')?.value || ''
    );

    formData.append(
      'DocumentType',
      this.addEditAttachmentForm.get('DocumentType')?.value || ''
    );

    formData.append(
      'Description',
      (this.addEditAttachmentForm.get('Description')?.value || '').trim()
    );

    formData.append(
      'EnteredBy',
      this.addEditAttachmentForm.get('EnteredBy')?.value || ''
    );

    this.saveAttachment(formData);
  }

  // SAVE API
  private saveAttachment(formData: FormData): void {
    this.http
      .addEditFormDataText(ApiUrl.addAccountIngAttachement, formData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          console.log('Upload Response:', data);

          this.toastr.success(
            'Expense documents uploaded successfully',
            'Success',
            { timeOut: 3000 }
          );

          this.dialogRef.close(true);
        },
        error: (error: any) => {
          console.error('Upload Error:', error);

          this.showFiv = true;

          this.toastr.error(
            'File upload failed',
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
