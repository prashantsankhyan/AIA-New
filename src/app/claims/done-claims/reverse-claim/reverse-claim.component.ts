import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ClaimsPipe } from '../../add-edit-claims/_searchPipeForClaims/claims.pipe';
import { CommonModule } from '@angular/common';
import { AllApiService } from '../../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiUrl } from '../../../_core/apiUrl';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reverse-claim',
  standalone: true,
   imports: [CommonModule,MaterialModule,ReactiveFormsModule ],
  templateUrl: './reverse-claim.component.html',
  styleUrl: './reverse-claim.component.scss'
})
export class ReverseClaimComponent {
  addEditNoteForm!:FormGroup ;
  submit = false ;
  alertMessage =''
  listOfCombineMoveResSub:any =[];
 showButton =  true;

  errorMessage ='';


  messageSuccess = true;

  AccountID=''
  ClaimID:any;

  LoginUserName:any;
 constructor(@Inject(MAT_DIALOG_DATA) public data:any ,private fb: FormBuilder,private http:AllApiService,private cRouter:ActivatedRoute,private router:Router,private toastr: ToastrService, public dialog: MatDialog,public dialogRef: MatDialogRef<ReverseClaimComponent>) { }
 
   ngOnInit(): void {
    
     this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
     this.LoginUserName = sessionStorage.getItem('UserName');
     this.ClaimID = this.data.ClaimID;
     
     this.makeForm();
    
   }
 
 
 
 
 
 
 
   
   
 
   
 
 
 
 
 
 
 
 
 
 
 
 
 makeForm(){
  
   this.addEditNoteForm = this.fb.group({
     claimID:[this.ClaimID],
     reason:['',[Validators.required,]],
     userName:[this.LoginUserName],  
   });
 }
 

onSubmit() {
  this.submit = true;
  this.showButton = false;
  this.messageSuccess = false;

  if (this.addEditNoteForm.invalid) {
    this.messageSuccess = true;
    this.showButton = true;
    return;
  }

  const payload: any = {
    ...this.addEditNoteForm.getRawValue()
  };

  if (this.ClaimID) {
    payload.ClaimID = this.ClaimID;
  }

  this.http.addEditData(ApiUrl.reverseClaim, payload).subscribe({
    next: (data: any) => {
      console.log('REVERSE CLAIM API RESPONSE:', data);

      if (Number(data.response) === 1) {
        this.alertMessage = data.errorMessage;
        this.showSuccess();
        this.onNoClick1();
      } else {
        this.errorMessage =
          data.errorMessage || 'Unable to reverse claim.';
        this.showSuccess();
        this.showButton = true;
      }
    },

    error: (err: any) => {
      console.error('REVERSE CLAIM API ERROR:', err);

      this.errorMessage =
        err?.error?.errorMessage ||
        'Something went wrong while reversing the claim.';

      this.showSuccess();
      this.showButton = true;
    }
  });
}
 
 
 
 showSuccess() {
   this.toastr.success(this.alertMessage, '' ,{
     timeOut: 3000,
   });
   this.changeLocation()
 } 
 
 error() {
   this.toastr.error(this.errorMessage, '' ,{
     timeOut: 3000,
   });
   this.changeLocation()
 }
 get f() {
   return this.addEditNoteForm.controls;
   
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
