
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-broker-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './add-broker-attachment.component.html',
  styleUrl: './add-broker-attachment.component.scss'
})
export class AddBrokerAttachmentComponent implements OnInit {

  addEditAttachmentForm!: FormGroup;

  submit = false;
  isSaving = false;

  id: any;
  files: File[] = [];
  myFile: File[] = [];

  listOfAllFolder: any[] = [];

  fileName = '';
  detail = '';

  showFiv = true;
  showSpiner = false;
  saveButtonShow = true;

  userPermission: any;
  name = '';

  userName: any;
  accountName: any;
  teamName: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<AddBrokerAttachmentComponent>
  ) {}

  ngOnInit(): void {

    this.id = this.data?.id ?? this.data?.Id;

    this.teamName = localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('brokerName');

    this.makeForm();
    this.getAllFileDetail();
  }

  makeForm(): void {

    this.addEditAttachmentForm = this.fb.group({

      abc: [[], Validators.required],

      Id: [this.id, Validators.required],

      AgencyEarned: [''],
      AgencyStatement: [''],
      HowToMakePayment: [''],
      Payments: [''],
      ParmjitDocuments: [''],
      SandyDocuments: [''],

      EnteredBy: [this.userName]

    });
  }

  getAllFileDetail(): void {

    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe({

      next: (data: any) => {

        this.listOfAllFolder =
          data?.Folders ??
          data?.folders ??
          [];

      },

      error: (error: any) => {

        console.error('Folder API Error:', error);

        this.toastr.error('Unable to load folders.');

      }

    });
  }

  get productForm() {
    return this.addEditAttachmentForm.controls;
  }

  onFileUpload(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const selectedFiles = Array.from(input.files);

    // Avoid duplicate files
    selectedFiles.forEach(file => {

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

    this.addEditAttachmentForm.get('abc')?.setValue(this.myFile);
    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

    this.detail = this.myFile.map(file => file.name).join(', ');

    // Allow selecting same file again after removing it
    input.value = '';
  }

  removeFile(index: number): void {

    this.myFile.splice(index, 1);

    this.addEditAttachmentForm.get('abc')?.setValue(this.myFile);
    this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();

    this.detail = this.myFile.map(file => file.name).join(', ');
  }

  onSubmit(): void {

    this.submit = true;

    if (this.addEditAttachmentForm.invalid || this.isSaving) {

      this.addEditAttachmentForm.markAllAsTouched();

      return;
    }

    if (this.myFile.length === 0) {

      this.toastr.warning('Please select at least one file.');

      return;
    }

    const productFormData = new FormData();

    this.myFile.forEach(file => {
      productFormData.append('abc', file, file.name);
    });

    productFormData.append(
      'Id',
      String(this.addEditAttachmentForm.get('Id')?.value ?? '')
    );

    productFormData.append(
      'AgencyEarned',
      this.addEditAttachmentForm.get('AgencyEarned')?.value ?? ''
    );

    productFormData.append(
      'AgencyStatement',
      this.addEditAttachmentForm.get('AgencyStatement')?.value ?? ''
    );

    productFormData.append(
      'HowToMakePayment',
      this.addEditAttachmentForm.get('HowToMakePayment')?.value ?? ''
    );

    productFormData.append(
      'Payments',
      this.addEditAttachmentForm.get('Payments')?.value ?? ''
    );

    productFormData.append(
      'ParmjitDocuments',
      this.addEditAttachmentForm.get('ParmjitDocuments')?.value ?? ''
    );

    productFormData.append(
      'SandyDocuments',
      this.addEditAttachmentForm.get('SandyDocuments')?.value ?? ''
    );

    productFormData.append(
      'EnteredBy',
      this.addEditAttachmentForm.get('EnteredBy')?.value ?? ''
    );

    this._addProduct(productFormData);
  }

  private _addProduct(productData: FormData): void {

    this.isSaving = true;
    this.showSpiner = true;

    this.http.addEditFormDataText(ApiUrl.brokerUpload, productData).subscribe({

      next: (data: any) => {

        console.log('Broker Attachment Response:', data);

        const result = data?.Data ?? data?.data ?? data;

        const status = result?.Response ?? result?.response;

        if (
          status === undefined ||
          String(status) === '1'
        ) {

          this.toastr.success('Attachments uploaded successfully.');

          this.dialogRef.close(true);

        } else {

          this.toastr.error(
            result?.ErrorMessage ??
            result?.errorMessage ??
            'Unable to upload attachments.'
          );

          this.isSaving = false;
          this.showSpiner = false;

        }

      },

      error: (error: any) => {

        console.error('Broker Attachment Upload Error:', error);

        this.toastr.error('Attachment upload failed.');

        this.isSaving = false;
        this.showSpiner = false;

      }

    });
  }

  closeDialog(): void {
    this.dialogRef.close(false);
  }

  get f() {
    return this.addEditAttachmentForm.controls;
  }

}
