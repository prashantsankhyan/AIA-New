import { Component,  Inject, OnInit  } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AddEditMarketdComponent } from '../../../marketed/add-edit-marketd/add-edit-marketd.component';
import {FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { SpinnerComponent } from '../../../spinner/spinner.component';

@Component({
  selector: 'app-update-accout-type',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule],
  templateUrl: './update-accout-type.component.html',
  styleUrl: './update-accout-type.component.scss'
})
export class UpdateAccoutTypeComponent {
  showSpiner = true;
  submit = false ;
  messageSuccess = true;
  accountDetailForm!:FormGroup ;
  AccountID:any;
  accountName ='';
  alertMessage:any;
  listOfAccount:any =[];
  listOfDataById:any =[];
  userName:any;
  EffectiveDate:any;
  AccountType ='Client';
  Radius ='';
  

constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<UpdateAccoutTypeComponent>){
 
}
ngOnInit(): void { 
 this.AccountID = this.data.AccountId;

 localStorage.setItem('AccountID', this.AccountID);
localStorage.setItem('accountId', this.AccountID);
 
 this.userName = sessionStorage.getItem('UserName')

 
  this.getAllData()
  this.makeForm();
  this.getDataByAccountId()
  this.clearLocalStorageValue()

 
}

changeEffectiveDate(selectedValue: string) {
  console.log(selectedValue); // Use the value as needed
  // If you need to do something based on the selected value, you can use it here.
  if(selectedValue === "Enter Date") {
     this .EffectiveDate =''
      // Handle the "Enter Date" selection
  } else if (selectedValue === "New Vature") {
    this .EffectiveDate ='New Vature'
      // Handle the "New Vature" selection
  }
}

changeAccountype(){
  this.AccountType = 'Client'
}


getDataByAccountId(): void {

  if (!this.AccountID || this.AccountID === '0') {
    this.showSpiner = false;
    console.log('No Account ID found');
    return;
  }

  this.showSpiner = true;

  this.http.getAllDataId(
    ApiUrl.getAllAccountById,
    this.AccountID
  ).subscribe({

    next: (data: any) => {

      console.log('Account API Response:', data);

      // API response property is lowercase
      this.listOfDataById =
        data?.accounts || data?.Accounts || [];

      if (!this.listOfDataById.length) {
        this.showSpiner = false;
        this.toastr.error('Account details not found');
        return;
      }

      const account = this.listOfDataById[0];

      this.AccountID = String(account.accountID);

      localStorage.setItem('AccountID', this.AccountID);
      localStorage.setItem('accountId', this.AccountID);

      this.accountDetailForm.patchValue({

        AccountID: account.accountID,
        AccountName: account.accountName,
        AccountType: this.AccountType,
        LookUpCode: account.lookUpCode,
        BDA: account.bda,
        AccountSource: account.accountSource,
        BusinessType: account.businessType,
        PhoneNumber: account.phoneNumber,
        EmailID: account.emailID,
        Description: account.description,
        FaxNo: account.faxNo,
        Country: account.country,
        State: account.state,
        City: account.city,
        EffectiveDate: account.effectiveDate,
        YearInBusiness: account.yearInBusiness,
        ZIP: account.zip,
        Radius: account.radius,

        No_of_Unit: account.no_of_Unit,
        No_of_Driver: account.no_of_Driver,
        PolicyType: account.policyType,
        LastPremium: account.lastPremium,
        CA: account.ca,
        MC: account.mc,

        GaragingAddress: account.garagingAddress,
        GaragingCity: account.garagingCity,
        GaragingState: account.garagingState,
        GaragingPinCode: account.garagingPinCode,

        OperationType: account.operationType,
        EnteredBy: account.enteredBy,
        UpdatedBy: this.userName

      });

      this.accountName = account.accountName;

      // Relationship Details
      this.AccountRelationShipDetail =
        data?.accountRelationShipDetail || [];

      const relationArray =
        this.accountDetailForm.get('AccountRelationShipDetail') as FormArray;

      relationArray.clear();

      this.loadRelationShipDetail();

      // Identification Details
      this.AccountIdentificationDetail =
        data?.accountIdentificationDetail || [];

      const identificationArray =
        this.accountDetailForm.get('AccountIdentificationDetail') as FormArray;

      identificationArray.clear();

      this.loadIdentificationDetail();

      // Primary Details
      this.AccountPrimaryDetail =
        data?.accountPrimaryDetail || [];

      const employeeArray =
        this.accountDetailForm.get('AccountPrimaryDetail') as FormArray;

      employeeArray.clear();

      this.loadEmployeeDetails();

      console.log('Account ID:', this.AccountID);
      console.log('Account Name:', this.accountName);

      // Note: This API currently returns childPolicyID as null.
      console.log('Child Policy ID:', data?.childPolicyID);

      this.showSpiner = false;

    },

    error: (err: any) => {

      console.error('Account API Error:', err);

      this.showSpiner = false;

      this.toastr.error('Failed to load account details');

    }

  });

}


getAllData(){
  this.http.getAllData(ApiUrl.getAllAccountDetail).subscribe(
    data=>{
      this.showSpiner = false
      let response = JSON.stringify(data)
      var obj  = JSON.parse(response)
      this.listOfAccount = obj.Accounts
     
   
    }
  )
}
makeForm(){
  this.accountDetailForm = this.fb.group({
    AccountID:['0'],
    AccountName: ['',[Validators.required,]],
    AccountSource: [''],
    AccountType: ['Prospective'],
   
    BusinessType: [''],
  
    Description: [''],
    Yard_Address:[''],
    EmailID: [''],
    LookUpCode: [''],
    PhoneNumber: [''],
    No_of_Unit: [''],
    No_of_Driver: [''],
    PolicyType: [''],
    LastPremium: [''],
    CA:[''],
    MC:[''],
    BDA: [''],
    Radius: ['',],
    OperationType: ['',],
    City: ['',],
    State: ['',],
    Country: ['',],
    FaxNo: [''],
    ZIP: ['',],
    GaragingAddress:[''],
    GaragingCity:[''],
    GaragingState:[''],
    GaragingPinCode:[''],
    EffectiveDate: ['',],
    YearInBusiness: ['',],
    EnteredBy: [this.userName],
    UpdatedBy: [''],
  
    AccountRelationShipDetail:this.fb.array([this.moreRelationships()]),
    AccountIdentificationDetail:this.fb.array([this.moreIdentification()]),
    AccountPrimaryDetail:this.fb.array([this.moreEmployeeDetails()])
  });


}   

 //Employee //
 moreEmployeeDetails() {
  return this.fb.group({
    Name:[''],
    Designation:[''],
    PhoneNo:[''],
    EmailID:['']
  })

}
AccountPrimaryDetail =[];
employeeList:any =[]
loadEmployeeDetails() {
  const control = <FormArray>this.accountDetailForm.get('AccountPrimaryDetail');
  for ( this.employeeList of this.AccountPrimaryDetail) {
    const grp = this.fb.group({
      Name: [this.employeeList.Name],
      Designation: [this.employeeList.Designation],
      PhoneNo: [this.employeeList.PhoneNo ],
      EmailID: [this.employeeList.EmailID ],
    });
    control.push(grp);
  }
}



get employeeFormArr() {
  return this.accountDetailForm.get('AccountPrimaryDetail') as FormArray;
 }

addEmployeeDetailsRow(): void {
 const array =  (this.accountDetailForm.get('AccountPrimaryDetail') as FormArray);
 array.push(this.moreEmployeeDetails());
   console.log(this.accountDetailForm.get('AccountPrimaryDetail'));
 }

 removeEmployee(index:any){
  if(index >=1){
    const control = <FormArray>this.accountDetailForm.controls['AccountPrimaryDetail'];
   control.removeAt(index)
  }
  else{
    
  }
   
}



// RelationShip //

moreRelationships() {
  return this.fb.group({
    RelatedAccountID:['',],
    RelationshipType:['',],
    Role:['',]
  })

}
AccountRelationShipDetail =[];
item:any =[]
loadRelationShipDetail() {
  const control = <FormArray>this.accountDetailForm.get('AccountRelationShipDetail');
  for ( this.item of this.AccountRelationShipDetail) {
    const grp = this.fb.group({
      RelatedAccountID: [this.item.RelatedAccountID],
      RelationshipType: [this.item.RelationshipType],
      Role: [this.item.Role],
    
    });
    control.push(grp);
  }
}



get formArr() {
  return this.accountDetailForm.get('AccountRelationShipDetail') as FormArray;
 }

addRelationshipRow(): void {
 const array =  (this.accountDetailForm.get('AccountRelationShipDetail') as FormArray);
 array.push(this.moreRelationships());
   console.log(this.accountDetailForm.get('AccountRelationShipDetail'));
 }

 remove(index:any){
  if(index >=1){
    const control = <FormArray>this.accountDetailForm.controls['AccountRelationShipDetail'];
   control.removeAt(index)
  }
  else{
    
  }
   
}


// Identification //
AccountIdentificationDetail =[]
moreIdentification(){
  return this.fb.group({
    IdentificationType:[''],
    Description:[''],
    IdentificationNumber:['']
  })

}

IdentificationDetail:any =[]
loadIdentificationDetail() {
  const control = <FormArray>this.accountDetailForm.get('AccountIdentificationDetail');
  for ( this.IdentificationDetail of this.AccountIdentificationDetail) {
    const grp = this.fb.group({
      IdentificationType: [this.IdentificationDetail.IdentificationType],
      Description: [this.IdentificationDetail.Description],
      IdentificationNumber: [this.IdentificationDetail.IdentificationNumber],
    
    });
    control.push(grp);
  }
}


get formArrIdentification() {
  return this.accountDetailForm.get('AccountIdentificationDetail') as FormArray;
 }

addIdentification(): void {
 const array =  (this.accountDetailForm.get('AccountIdentificationDetail') as FormArray);
 array.push(this.moreIdentification());
   console.log(this.accountDetailForm.get('AccountIdentificationDetail'));
 }

 removeIdentification(index:any){
  if(index >=1){
    const control = <FormArray>this.accountDetailForm.controls['AccountIdentificationDetail'];
   control.removeAt(index)
  }
  else{
    
  }
   
}


onSubmit(): void {

  this.submit = true;
  this.messageSuccess = false;

  if (this.accountDetailForm.invalid) {
    this.messageSuccess = true;
    return;
  }

  const formData = this.accountDetailForm.getRawValue();

  if (this.AccountID) {
    formData.AccountID = Number(this.AccountID);
  }

  console.log('Account Save Payload:', formData);

  this.showSpiner = true;

  this.http.addEditData(
    ApiUrl.addAccountdetail,
    formData
  ).subscribe({

    next: (res: any) => {

      console.log('Account Save Response:', res);

      this.showSpiner = false;

      // API directly returns response, not Data
      this.alertMessage = res?.errorMessage || 'Something went wrong';

      if (Number(res?.response) !== 1) {
        this.showError();
        return;
      }

      // Get Account details
      this.AccountID = String(
        res?.accountID || this.AccountID || 0
      );

      this.accountName = res?.accountName || this.accountName;

      // Save Account ID
      localStorage.setItem('AccountID', this.AccountID);
      localStorage.setItem('accountId', this.AccountID);
      localStorage.setItem('accountName', this.accountName);

      // ChildPolicyID may be null from Account API
      if (res?.childPolicyID != null) {
        localStorage.setItem(
          'ChildPolicyID',
          String(res.childPolicyID)
        );
      }

      this.showSuccess();

      console.log('Saved AccountID:', this.AccountID);
      console.log('Saved ChildPolicyID:', res?.childPolicyID);

      this.pageNavigate();

    },

    error: (err: any) => {

      this.showSpiner = false;

      console.error('Account Save Error:', err);

      this.alertMessage =
        err?.error?.errorMessage ||
        err?.message ||
        'Error saving account';

      this.showError();

    }

  });

}

get f() {
  return this.accountDetailForm.controls;
  
}


showError(){
  this.toastr.error(this.alertMessage, ' ', {
 timeOut: 3000,
});
}

showSuccess() {
  this.closeModel()
  this.toastr.success(this.alertMessage, '' ,{
    timeOut: 3000,
  });   
}

clearLocalStorageValue(){
  localStorage.removeItem('accountId')
  localStorage.removeItem('accountName')
  localStorage.removeItem('AccountID')
}


  


  closeModel(): void {
    this.dialogRef.close();
      // save current route first
      let currentRoute = this.router.url;
      console.log("rute" , currentRoute)
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentRoute]); // navigate to same route
      }); 
  }
  closeComponent(): void {
    this.dialogRef.close();
  }


 



  pageNavigate(){
    // this.router.navigateByUrl('/marketed',);
    // this.openMarketd()
   
  }


 
 
}
