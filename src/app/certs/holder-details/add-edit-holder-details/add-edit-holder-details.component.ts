import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../../_core/apiUrl';
import { formatDate } from '@angular/common'; // ✅ import this at the top

@Component({
  selector: 'app-add-edit-holder-details',
  standalone: true,
   imports: [CommonModule,MaterialModule,ReactiveFormsModule,FormsModule ,NgbAlertModule,],
  templateUrl: './add-edit-holder-details.component.html',
  styleUrl: './add-edit-holder-details.component.scss'
})
export class AddEditHolderDetailsComponent {
 addEditHolderForm!:FormGroup ;
  submit = false ;
 
  alertMessage =''

  dataResponse:any;
  errorMessage ='';
  listOfCarrier:any =[];
 
  messageSuccess = true;
  showSpiner = true;
 
  AccountID:any;
  LoginUserName:any;
  HoldingID:any;
  EnteredDateTime:any;
  EnteredBy:any;
  HoldingDetails:any;
  showButton = true
 
   

  constructor(@Inject(MAT_DIALOG_DATA) public data:any ,private fb: FormBuilder,private http:AllApiService,private cRouter:ActivatedRoute,private router:Router,private toastr: ToastrService, public dialog: MatDialog,public dialogRef: MatDialogRef<AddEditHolderDetailsComponent>) { }

  ngOnInit(): void {
    // this.userPermission = localStorage.getItem('userPermissiondetail')
    this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.LoginUserName = sessionStorage.getItem('UserName');
    // this.HoldingID = this.data.HoldingID
    this.makeForm();
    this.load()
   
    
   
   
  }
 





// load(){
//   let data = this.data ;
//   this.HoldingID = data.HoldingID ;
//   this.AccountID = data.AccountID;
//   this.EnteredBy = data.EnteredBy;
//   this.HoldingDetails = data.HoldingDetails;
//   this.EnteredDateTime = data.EnteredDateTime;
 

  

  

//   if(this.HoldingID === undefined) {

//   }
//  else {
//   this.showSpiner = false
  
//     this.addEditHolderForm.controls['HoldingID'].setValue(this.HoldingID)
//     this.addEditHolderForm.controls['AccountID'].setValue(this.AccountID)
//     this.addEditHolderForm.controls['HoldingDetails'].setValue(this.HoldingDetails)
//     this.addEditHolderForm.controls['EnteredDateTime'].setValue(this.EnteredDateTime)
//     this.addEditHolderForm.controls['EnteredBy'].setValue(this.EnteredBy)
    
 
//  }
 
// }

load() {
  let data = this.data;

  this.HoldingID = data.HoldingID;
  this.AccountID = data.AccountID;
  this.EnteredBy = data.EnteredBy;
  this.HoldingDetails = data.HoldingDetails;
  this.EnteredDateTime = data.EnteredDateTime;

  if (this.HoldingID !== undefined) {
    this.showSpiner = false;

    this.addEditHolderForm.controls['holdingID'].setValue(this.HoldingID);
    this.addEditHolderForm.controls['accountID'].setValue(this.AccountID);
    this.addEditHolderForm.controls['holdingDetails'].setValue(this.HoldingDetails);
    this.addEditHolderForm.controls['enteredDateTime'].setValue(
      this.formatDateTimeForInput(this.EnteredDateTime)
    );
    this.addEditHolderForm.controls['enteredBy'].setValue(this.EnteredBy);
  }
}
formatDateTimeForInput(value: any): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  return date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0') + 'T' +
    String(date.getHours()).padStart(2, '0') + ':' +
    String(date.getMinutes()).padStart(2, '0') + ':' +
    String(date.getSeconds()).padStart(2, '0');
}
getUSACurrentDateTime(): string {
  const now = new Date();

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(now);

  const get = (type: string) =>
    parts.find(p => p.type === type)?.value || '';

  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}`;
}
makeForm(){
const currentDateTime = this.getUSACurrentDateTime();

  this.addEditHolderForm = this.fb.group({
    holdingID:['0'],
    accountID:[this.AccountID ,[Validators.required,]],
    holdingDetails:['',[Validators.required,]],
    enteredDateTime:[currentDateTime], 
    enteredBy:[this.LoginUserName],  
  });
}

// onSubmit() {
//   this.submit = true;
//   this.showButton = false;
//   this.messageSuccess = false;

//   if (!this.addEditHolderForm.valid) {
//     this.showButton = true;
//     this.messageSuccess = true;
//     return;
//   }

//   const obj: any = { ...this.addEditHolderForm.value };

//   if (this.HoldingID) {
//     obj.HoldingID = this.HoldingID;
//   }

//   console.log('Request:', obj);

//   this.http.addEditData(ApiUrl.addEditHolder, obj).subscribe({
//     next: (res: any) => {

//       console.log('API Response:', res);

//       // If API response is directly:
//       // { response: 1, errorMessage: "New Record Added Successfully" }

//       const responseData = res?.Data ?? res;

//       this.dataResponse = responseData?.response;
//       this.alertMessage = responseData?.errorMessage || '';
//       this.errorMessage = responseData?.errorMessage || '';

//       if (this.dataResponse == 1) {
//         this.showSuccess();
//       } else {
//         this.error();
//       }

//       this.onNoClick1();
//     },

//     error: (err: any) => {
//       console.error('API Error:', err);

//       this.showButton = true;
//       this.messageSuccess = true;

//       this.errorMessage =
//         err?.error?.errorMessage ||
//         err?.error?.message ||
//         'Something went wrong';

//       this.toastr.error(this.errorMessage, '', {
//         timeOut: 3000
//       });
//     }
//   });
// }
isSaving = false;
onSubmit() {
  // Prevent multiple API requests
  if (this.isSaving) {
    return;
  }

  this.submit = true;

  if (this.addEditHolderForm.invalid) {
    this.addEditHolderForm.markAllAsTouched();
    return;
  }

  this.isSaving = true;
  this.showButton = false;
  this.messageSuccess = false;

  const requestData: any = {
    ...this.addEditHolderForm.getRawValue()
  };

  if (this.HoldingID) {
    requestData.holdingID = this.HoldingID;
  }

  console.log('Request:', requestData);

  this.http.addEditData(ApiUrl.addEditHolder, requestData).subscribe({
    next: (res: any) => {
      console.log('API Response:', res);

      const result = res?.Data ?? res;

      if (result?.response == 1) {
        this.toastr.success(
          result.errorMessage || 'Record saved successfully',
          '',
          { timeOut: 3000 }
        );

        // Close dialog and inform parent component to refresh
        this.dialogRef.close(true);
      } else {
        this.isSaving = false;
        this.showButton = true;
        this.messageSuccess = true;

        this.toastr.error(
          result?.errorMessage || 'Unable to save record',
          '',
          { timeOut: 3000 }
        );
      }
    },

    error: (err: any) => {
      console.error('API Error:', err);

      this.isSaving = false;
      this.showButton = true;
      this.messageSuccess = true;

      const message =
        err?.error?.errorMessage ||
        err?.error?.message ||
        'Something went wrong while saving record';

      this.toastr.error(message, '', {
        timeOut: 3000
      });
    }
  });
}

rowClicked:any
changeTableRowColor(idx: any) { 
  if(this.rowClicked === idx) this.rowClicked = -1;
  else this.rowClicked = idx;
}

showSuccess() {
  this.toastr.success(
    this.alertMessage || 'Record saved successfully',
    '',
    {
      timeOut: 3000
    }
  );

  this.changeLocation();
}

error() {
  this.toastr.error(this.errorMessage, '' ,{
    timeOut: 3000,
  });
  this.changeLocation()
}
get f() {
  return this.addEditHolderForm.controls;
  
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
