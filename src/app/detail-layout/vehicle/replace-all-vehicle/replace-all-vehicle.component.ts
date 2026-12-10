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
import { Observable } from 'rxjs';

@Component({
  selector: 'app-replace-all-vehicle',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,],
  templateUrl: './replace-all-vehicle.component.html',
  styleUrl: './replace-all-vehicle.component.scss'
})
export class ReplaceAllVehicleComponent {
  showSpiner = true
  addExcelForm!:FormGroup ;
  submit = false ;
  accountId =''
  VehicleID =''
  MarkedPolicyId:any;
  EndorsementID:any;
  ChildPolicyID:any;
  IsChildPolicyExist:any;
myFile: File[] = [];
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
   
   userName:any;
  constructor(@Inject(MAT_DIALOG_DATA) public data:any ,private fb: FormBuilder,private http:AllApiService ,private cRouter:ActivatedRoute, private router:Router,private toastr: ToastrService,public dialogRef: MatDialogRef<ReplaceAllVehicleComponent>) { }

  ngOnInit(): void {
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
    console.log('this.accountId',this.accountId)
    this.userName = sessionStorage.getItem('UserName')
    if(this.userName == null){
      this.router.navigate(['/login'])
      this.dialogRef.close();
  }
  
    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID')
    console.log('this.MarkedPolicyId',this.MarkedPolicyId)
    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');
    console.log('this.ChildPolicyID',this.ChildPolicyID)
    this.EndorsementID = localStorage.getItem('EndorsementID')
    console.log('this.EndorsementID',this.EndorsementID)
  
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
    this.submit  = true ;
    this.showFiv = false
    
   
    if(this.addExcelForm.invalid){
      
     this.showFiv = true
      return ;
    }
    const productFormData = new FormData();

    for(let i=0 ; i< this.myFile.length; i++){
      productFormData.append('ExcelFile',this.myFile[i])
      
    }
   
    productFormData.append('AccountID',this.addExcelForm.get('AccountID')?.value);
    productFormData.append('MarkedPolicyID',this.addExcelForm.get('MarkedPolicyID')?.value);
    productFormData.append('ChildPolicyID',this.addExcelForm.get('ChildPolicyID')?.value);
    productFormData.append('EndorsementID',this.addExcelForm.get('EndorsementID')?.value);
    productFormData.append('EnteredBy',this.addExcelForm.get('EnteredBy')?.value);
    
  

    
    this._addProduct(productFormData);
  
  }



 private _addProduct(productData: FormData): void {

  this.http
    .addEditFormDataTextNew(ApiUrl.addVechileReplace, productData)
    .subscribe({
      next: (data: string) => {

        console.log('Replace Vehicle API Response:', data);

        this.showFiv = false;

        this.showSuccess();

        this.onNoClick1();

        this.changeLocation();
      },

      error: (error: any) =>  {

        console.error('Replace Vehicle API Error:', error);

        this.showFiv = true;

        this.toastr.error(
          error?.error || 'Excel upload failed',
          'Upload Error',
          {
            timeOut: 4000
          }
        );
      }
    });
}

  
 onFileUpload(event: any): void {

  this.showFiv = true;

  const selectedFiles = Array.from(event.target.files) as File[];

  selectedFiles.forEach(file => {

    const exists = this.myFile.some(
      existingFile => existingFile.name === file.name &&
      existingFile.size === file.size
    );

    if (!exists) {
      this.myFile.push(file);
    }

  });

  this.addExcelForm.get('ExcelFile')?.setValue(this.myFile);

  this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

  this.detail = this.myFile.map(file => file.name).join(', ');

  console.log('Selected Files:', this.myFile);

  event.target.value = '';
}


  

  showSuccess() {
    this.toastr.success('Save', 'Data Save' ,{
      timeOut: 3000,
    });
  
   
    
  } 


removeFile(index: number): void {

  this.myFile.splice(index, 1);

  this.addExcelForm.get('ExcelFile')?.setValue(this.myFile);

  this.addExcelForm.get('ExcelFile')?.updateValueAndValidity();

  this.detail = this.myFile.map(file => file.name).join(', ');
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
