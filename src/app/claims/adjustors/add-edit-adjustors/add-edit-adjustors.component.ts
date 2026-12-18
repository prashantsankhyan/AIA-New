import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-edit-adjustors',
  standalone: true,
   imports: [CommonModule,MaterialModule,ReactiveFormsModule,FormsModule ,NgbDatepickerModule,NgbAlertModule,],
  templateUrl: './add-edit-adjustors.component.html',
  styleUrl: './add-edit-adjustors.component.scss'
})
export class AddEditAdjustorsComponent {
showSpiner = true
  addEditAdjusterdForm!:FormGroup ;
  submit = false ;
  AccountID =''
  ClaimId ='';
  AdjustID =''
  alertMessage =''
  listOfCombineMoveResSub:any =[];
  dataResponse:any;
  errorMessage ='';
  messageSuccess = true;
  userPermission:any ;
  userPermissionList:any =[];
  MarkedPolicyId:any;
  EndorsementID:any;
  LoginUserName:any;
  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private http:AllApiService ,private cRouter:ActivatedRoute, private router:Router,private toastr: ToastrService,public dialogRef: MatDialogRef<AddEditAdjustorsComponent>) { }

  ngOnInit(): void {
    this.data ;
    this.ClaimId = this.data.ClaimId
    
   
    this.LoginUserName = sessionStorage.getItem('UserName');
    this.makeForm()
    this.load()

  }

  load(){
    let data = this.data ;
    
    
    this.AdjustID = data.AdjustID ;
  
    
  
    if(this.AdjustID == undefined) {

    }
   else {
    let data  = this.data
    let response  = JSON.stringify(data)
    let obj  = JSON.parse(response)
 

    this.addEditAdjusterdForm.controls['AdjustID'].setValue(obj.AdjustID)
    this.addEditAdjusterdForm.controls['ClaimId'].setValue(obj.ClaimId)
    this.addEditAdjusterdForm.controls['AdjustName'].setValue(obj.AdjustName)
   
   
    this.addEditAdjusterdForm.controls['Business'].setValue(obj.Business)
    
    this.addEditAdjusterdForm.controls['City'].setValue(obj.City)
    this.addEditAdjusterdForm.controls['State'].setValue(obj.State)
   
   
    this.addEditAdjusterdForm.controls['Country'].setValue(obj.Country)
    
    this.addEditAdjusterdForm.controls['Phone'].setValue(obj.Phone)
    this.addEditAdjusterdForm.controls['Email'].setValue(obj.Email)
    
    this.addEditAdjusterdForm.controls['Fax'].setValue(obj.Fax)
    this.addEditAdjusterdForm.controls['Comments'].setValue(obj.Comments)
   
   
    
   
    this.addEditAdjusterdForm.controls['EnteredBy'].setValue(obj.EnteredBy)
   }
   
  }


  makeForm(){
    this.addEditAdjusterdForm = this.fb.group({
      AdjustID:['0'],
      ClaimId:[this.ClaimId ,[Validators.required,]],
      AdjustName:['',[Validators.required,]],
      Business:[''],
      City:['',],
      State:['',],
      Country:['',],
      Phone:['',[Validators.required]],
      Email:[''],
      Fax:[''],
      Comments:[''],
      
      EnteredBy:[this.LoginUserName],
      UpdatedBy:[''],
    });
  }


  clickTimer(){
    this.messageSuccess = true;
    this.messageSuccess = true
  }

 onSubmit(): void {
  this.submit = true;

  if (this.addEditAdjusterdForm.invalid) {
    this.addEditAdjusterdForm.markAllAsTouched();
    return;
  }

  const obj = {
    ...this.addEditAdjusterdForm.value,
    AdjustID: this.AdjustID || '0',
    EnteredBy: this.LoginUserName
  };

  this.http.addEditData(ApiUrl.addEditAdjuster, obj).subscribe({
    next: (data: any) => {

      // API response string या object दोनों handle होंगे
      const result = typeof data === 'string'
        ? JSON.parse(data)
        : data;

      console.log('Adjuster API Response:', result);

      // Actual API fields: response, errorMessage
      if (Number(result?.response) === 1) {
        this.alertMessage = result.errorMessage || 'Adjuster saved successfully';
        this.showSuccess();
      } else {
        this.errorMessage = result?.errorMessage || 'Unable to save adjuster';
        this.error();
      }
    },

    error: (err: any) => {
      console.error('Adjuster API Error:', err);

      this.errorMessage =
        err?.error?.errorMessage ||
        err?.message ||
        'Something went wrong while saving adjuster';

      this.error();
    }
  });
}
  


  
showSuccess(): void {
  this.toastr.success(this.alertMessage, '', {
    timeOut: 3000
  });

  // Dialog close होने पर parent component refresh कर सकता है
  this.dialogRef.close(true);
}

error(): void {
  this.toastr.error(this.errorMessage, '', {
    timeOut: 3000
  });
}
  get f() {
    return this.addEditAdjusterdForm.controls;
    
  }

  onNoClick1(): void {
    this.dialogRef.close();
   
  }



  changeLocation() {

    // save current route first
    let currentRoute = this.router.url;
    console.log("rute" , currentRoute)
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
    this.router.navigate([currentRoute]); // navigate to same route
    }); 
  }
}
