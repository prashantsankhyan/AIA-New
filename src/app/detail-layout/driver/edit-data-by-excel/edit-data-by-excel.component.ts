import { Component,  Inject, OnInit  } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MaterialModule } from '../../../sharingModule/material/material.module';


import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AddEditMarketdComponent } from '../../../marketed/add-edit-marketd/add-edit-marketd.component';
import {FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';

import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';


@Component({
  selector: 'app-edit-data-by-excel',
  standalone: true,
 imports: [
  CommonModule,
  MaterialModule,
  ReactiveFormsModule,
  SpinnerComponent
],
  templateUrl: './edit-data-by-excel.component.html',
  styleUrl: './edit-data-by-excel.component.scss'
})
export class EditDataByExcelComponent {
  showSpiner = true
  addExcelForm!:FormGroup ;
  submit = false ;
  accountId =''
  VehicleID =''
  MarkedPolicyId:any;
  EndorsementID:any;
  ChildPolicyID:any;
  IsChildPolicyExist:any;
  alertMessage =''
  FileDisplay!: string | ArrayBuffer;
  files: any;
  file:any
  listOfAllFolder:any =[];
  fileName ='';
   showFiv = true;
   userPermission:any;
   name =''
   detail =''
   myFile: File[] = [];
isDragging = false;
   fileNameLista:any;
   userName:any;
   displayError = false;
   displayExcellError ='';
  constructor(@Inject(MAT_DIALOG_DATA) public data:any ,private fb: FormBuilder,private http:AllApiService ,private cRouter:ActivatedRoute, private router:Router,private toastr: ToastrService,public dialogRef: MatDialogRef<EditDataByExcelComponent>) { }

  ngOnInit(): void {
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
   
    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID')
    this.userName = sessionStorage.getItem('UserName')
    if(this.userName == null){
      this.router.navigate(['/login'])
      this.dialogRef.close();
  }
  
   
    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');
   
    this.EndorsementID = localStorage.getItem('EndorsementID')
  
  
    if(this.EndorsementID == null){
      this.EndorsementID = '0'
    }
    else{
      this.EndorsementID = localStorage.getItem('EndorsementID')
    }
    this.IsChildPolicyExist = localStorage.getItem('IsChildPolicyExist')

    this.makeForm()
   

  }
  makeForm(){
   
    this.addExcelForm = this.fb.group({
      ExcelFile:['',[Validators.required,]],
      AccountID:[this.accountId ,[Validators.required,]],
      MarkedPolicyID:[this.MarkedPolicyId,[Validators.required,]],
      ChildPolicyID:[this.ChildPolicyID,[Validators.required,]],
      EndorsementID:[this.EndorsementID,[Validators.required]],
      EnteredBy:[this.userName],
      
    });
  }

  
  
  get productForm() {
    return this.addExcelForm.controls;
  }


onSubmit(): void {

  this.submit = true;

  if (this.addExcelForm.invalid || this.myFile.length === 0) {
    this.showFiv = true;
    return;
  }

  this.showFiv = false;

  const productFormData = new FormData();

  this.myFile.forEach(file => {
    productFormData.append('ExcelFile', file);
  });

  productFormData.append('AccountID', this.addExcelForm.get('AccountID')?.value);
  productFormData.append('MarkedPolicyID', this.addExcelForm.get('MarkedPolicyID')?.value);
  productFormData.append('ChildPolicyID', this.addExcelForm.get('ChildPolicyID')?.value);
  productFormData.append('EndorsementID', this.addExcelForm.get('EndorsementID')?.value);
  productFormData.append('EnteredBy', this.addExcelForm.get('EnteredBy')?.value);

  this._addProduct(productFormData);
}



private _addProduct(productData: FormData): void {

  this.http.addEditFormDataText(ApiUrl.addDriverExcel, productData)
    .subscribe({

      next: (response: string) => {

        console.log('Driver Excel API Response:', response);

        this.showFiv = true;

        const message = response?.trim();

        if (message === 'The Excel file has been successfully uploaded.') {

          this.toastr.success('Driver Excel uploaded successfully', 'Success', {
            timeOut: 3000
          });

          this.dialogRef.close(true);
          this.changeLocation();

        } else {

          this.displayError = true;
          this.displayExcellError = message || 'Excel upload failed';

          this.toastr.error(this.displayExcellError, 'Upload Error', {
            timeOut: 4000
          });
        }
      },

      error: (error: any) => {

        console.error('Driver Excel API Error:', error);

        this.showFiv = true;

        const errorMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Excel upload failed';

        this.displayError = true;
        this.displayExcellError = errorMessage;

        this.toastr.error(errorMessage, 'Upload Error', {
          timeOut: 4000
        });
      }
    });
}

onFileUpload(event: Event): void {

  const input = event.target as HTMLInputElement;

  if (input.files) {
    this.addSelectedFiles(Array.from(input.files));
  }

  input.value = '';
}


  removeFile(index: number): void {

  this.myFile.splice(index, 1);

  this.addExcelForm.get('ExcelFile')?.setValue(this.myFile);

  this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

  this.detail = this.myFile.map(file => file.name).join(', ');
}


onDragOver(event: DragEvent): void {
  event.preventDefault();
  this.isDragging = true;
}


onDragLeave(event: DragEvent): void {
  event.preventDefault();
  this.isDragging = false;
}


onFileDrop(event: DragEvent): void {
  event.preventDefault();
  this.isDragging = false;

  const files = Array.from(event.dataTransfer?.files || []);

  this.addSelectedFiles(files);
}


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

  this.addExcelForm.get('ExcelFile')?.setValue(this.myFile);
  this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

  this.detail = this.myFile.map(file => file.name).join(', ');
}


formatFileSize(bytes: number): string {

  if (bytes < 1024) {
    return bytes + ' Bytes';
  }

  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(2) + ' KB';
  }

  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

  showSuccess() {
    this.toastr.success('Save', 'Data Save' ,{
      timeOut: 3000,
    });
  
   
    
  } 




  get f() {
    return this.addExcelForm.controls; }
  
    onNoClick1(): void {
      this.dialogRef.close();
     
    }
  
  
  
    changeLocation() {
     let currentRoute = this.router.url;
      console.log("rute" , currentRoute)
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentRoute]); // navigate to same route
      }); 
    }
}
