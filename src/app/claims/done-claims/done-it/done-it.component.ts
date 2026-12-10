import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-done-it',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule],
  templateUrl: './done-it.component.html',
  styleUrl: './done-it.component.scss'
})
export class DoneItComponent {
deleteForm!:FormGroup ;
  submit = false ;
  alertMessage ='';
  errorMessage ='';
  messageSuccess = true;
  dataResponse:any;
  ClaimID ='';
  driverName ='';
  userPermission:any;
  LoginUserName :any
    selectedOption: any;
options = [
  { label: 'Claim Confirm ', value: 'Claim Confirm' },
  // { label: 'Option 2', value: 'option2' },
  // { label: 'Option 3', value: 'option3' }
];


  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private http:AllApiService,public dialogRef: MatDialogRef<DoneItComponent>,private router:Router,private toastr: ToastrService) { }

  ngOnInit(): void {
  
    this.LoginUserName = sessionStorage.getItem('UserName');
   
    this.makeForm()
  }
  loadData(){
   
  }


  makeForm(){
    this.data;
    this.ClaimID = this.data.ClaimID;
    
    this.deleteForm = this.fb.group({
      claimID:[this.ClaimID],
      userName:[this.LoginUserName],
      reason:['',[Validators.required,]],
     
    });
  }


onSubmit() {
  this.submit = true;
  this.messageSuccess = false;

  if (this.deleteForm.invalid) {
    this.messageSuccess = true;
    return;
  }

  const payload: any = {
    ...this.deleteForm.getRawValue()
  };

  if (this.ClaimID) {
    payload.ClaimID = this.ClaimID;
  }

  this.http.deleteAddQuery(ApiUrl.moveToConfirem, payload).subscribe({
    next: (data: any) => {
      console.log('API RESPONSE:', data);

      this.dataResponse = data.response;

      if (Number(this.dataResponse) === 0) {
        this.errorMessage = data.errorMessage;
        this.error();
      } else if (Number(this.dataResponse) === 1) {
        this.alertMessage = data.errorMessage;
        this.showSuccess();
        this.changeLocation();
        this.closeComponent();
      } else {
        this.errorMessage = data.errorMessage || 'Something went wrong.';
        this.error();
      }
    },
    error: (err: any) => {
      console.error('API ERROR:', err);
      this.errorMessage = 'Unable to process your request.';
      this.error();
    }
  });
}
error() {
  this.toastr.error(this.errorMessage, '' ,{
    timeOut: 3000,
  });
  this.changeLocation()
}
  




  deleteRecord(){
    this.closeComponent()
    this.http.delete(ApiUrl.moveToConfirem,this.ClaimID,this.LoginUserName).subscribe(
      data=> {
       
        this.changeLocation()
        let response = JSON.stringify(data)
        this.showSuccess()
        
      }
    )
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
    this.toastr.success('Claim Confirm By You ', '' ,{
      timeOut: 3000,
    });
  }
}
