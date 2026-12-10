import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-confirm-claim',
  standalone: true,
   imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule ,NgbDatepickerModule,NgbAlertModule,],
  templateUrl: './confirm-claim.component.html',
  styleUrl: './confirm-claim.component.scss'
})
export class ConfirmClaimComponent {
 confirmForm!:FormGroup ;
  submit = false ;
  alertMessage ='';
  errorMessage ='';
  messageSuccess = true;
  dataResponse:any;
  userPermission:any;
  ClaimID ='';
  LoginUserName:any;


  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private http:AllApiService,public dialogRef: MatDialogRef<ConfirmClaimComponent>,private router:Router,private toastr: ToastrService) { }

  

  ngOnInit(): void {
    this.LoginUserName = sessionStorage.getItem('UserName')
   
    this.makeForm()
  }
  makeForm(){
    this.data;
    this.data;
    this.ClaimID = this.data.ClaimID;
    this.confirmForm = this.fb.group({
      claimID:[this.ClaimID],
      userName:[this.userPermission],
     
     
    });
  }

  onSubmit() {
  this.submit = true;
  this.messageSuccess = false;

  if (this.confirmForm.invalid) {
    this.messageSuccess = true;
    return;
  }

  const payload: any = {
    ...this.confirmForm.getRawValue()
  };

  if (this.ClaimID) {
    payload.ClaimID = this.ClaimID;
  }

  this.http.addEditData(ApiUrl.confirmClaim, payload).subscribe({
    next: (data: any) => {
      console.log('CONFIRM CLAIM API RESPONSE:', data);

      this.dataResponse = data.response;

      if (Number(this.dataResponse) === 0) {
        this.errorMessage = data.errorMessage;
        this.showSuccess();
        return;
      }

      if (Number(this.dataResponse) === 1) {
        this.alertMessage = data.errorMessage;
        this.showSuccess();
        this.changeLocation();
        this.closeComponent();
        return;
      }

      this.errorMessage = data.errorMessage || 'Something went wrong.';
      this.showSuccess();
    },

    error: (err: any) => {
      console.error('CONFIRM CLAIM API ERROR:', err);

      this.errorMessage =
        err?.error?.errorMessage ||
        'Unable to confirm claim.';

      this.showSuccess();
    }
  });
}

 

  
  closeComponent(): void {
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


  showSuccess() {
   
    this.toastr.success(this.alertMessage, '' ,{
      timeOut: 3000,
    });
  }
}
