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
  selector: 'app-add-edit-account',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule, SpinnerComponent],
  templateUrl: './add-edit-account.component.html',
  styleUrl: './add-edit-account.component.scss'
})
export class AddEditAccountComponent {
  showSpiner = true;
  submit = false ;
  messageSuccess = true;
  accountDetailForm!:FormGroup ;
  AccountID ='';
  accountName ='';
  alertMessage:any;
  listOfAccount:any =[];
  listOfDataById:any =[];
  userName:any;
  EffectiveDate ='';
  AccountType ='Prospective';
  Radius ='';
  currentDate = new Date();
  contactData:any =[];
  LookUpCode='';
  patchValueFormLookCode={}
  parsedData:any;
 Name ='';
 PhoneNo ='';
showSpinerDataUpload = true


constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<AddEditAccountComponent>){
 
}
ngOnInit(): void { 
 this.AccountID = this.data.AccountId;
 
 this.userName = sessionStorage.getItem('UserName')

 
   
 if(this.userName == null){
   this.router.navigate(['/login'])
   this.dialogRef.close();
}
  this.getAllData()
  this.makeForm();
  this.getDataByAccountId()
  this.clearLocalStorageValue()
  
  

 
}

changeEffectiveDate(selectedValue: string) {
  console.log(selectedValue); // Use the value as needed
  // If you need to do something based on the selected value, you can use it here.
  if(selectedValue === "New Vature") {
    this.EffectiveDate ='New Vature'
    
      // Handle the "Enter Date" selection
  } else  {
    this.EffectiveDate =selectedValue
   
      // Handle the "New Vature" selection
  }
}

changeAccountype(){
  this.AccountType = 'Client'
}





loadContactInfo(): void {

  this.showSpinerDataUpload = false;

  const lookUpCodeValue = this.accountDetailForm.get('LookUpCode')?.value;

  if (!lookUpCodeValue) {
    console.error('LookUpCode is not set');
    this.showSpinerDataUpload = true;
    return;
  }

  this.LookUpCode = lookUpCodeValue;

  this.http.getAllDataId(ApiUrl.getDataByDot, this.LookUpCode)
    .subscribe({

      next: (data: any) => {

        try {

          // API already returns object
          this.parsedData = typeof data === 'string'
            ? JSON.parse(data)
            : data;

          if (!this.parsedData) {
            console.error('No data received from API');
            return;
          }

          this.Name = this.parsedData.CompanyRep1 || '';
          this.PhoneNo = this.parsedData.CellPhone || '';

          this.accountDetailForm.patchValue({

            AccountName: this.parsedData.LegalName || '',

            MC: this.parsedData.DocketNo1?.replace(/^MC/i, '') || '',

            EmailID: this.parsedData.EmailAddress || '',

            PhoneNumber: this.parsedData.Phone || '',

            BDA: this.parsedData.DbaName || '',

            FaxNo: this.parsedData.Fax || '',

            Description: this.parsedData.MailAddress || '',

            State: this.parsedData.MailState || '',

            City: this.parsedData.MailCity || '',

            ZIP: this.parsedData.MailZip || '',

            GaragingAddress: this.parsedData.PhyAddress || '',

            GaragingState: this.parsedData.PhyState || '',

            GaragingCity: this.parsedData.PhyCity || '',

            GaragingPinCode: this.parsedData.PhyZip || ''

          });

        } catch (error) {

          console.error('Error parsing API response:', error);

        } finally {

          this.showSpinerDataUpload = true;

        }

      },

      error: (error) => {

        console.error('API Error:', error);

        this.showSpinerDataUpload = true;

      }

    });

}








getDataByAccountId() {

  if (this.AccountID == '0') {
    this.showSpiner = false;
    console.log('No data found');
    return;
  }

  this.showSpiner = true;

  this.http.getAllDataId(ApiUrl.getAllAccountById, this.AccountID)
    .subscribe({

      next: (data: any) => {

        try {

          const obj = typeof data === 'string' ? JSON.parse(data) : data;

          console.log('Account API Response:', obj);

          // Account details
          this.listOfDataById = obj.accounts || [];

          if (!this.listOfDataById.length) {
            console.log('No account found');
            return;
          }

          const account = this.listOfDataById[0];

          this.AccountID = account.accountID;

          // Basic account fields
          this.accountDetailForm.patchValue({

            AccountID: account.accountID,
            AccountName: account.accountName,
            AccountType: account.accountType,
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
            ZIP: account.zip,

            Yard_Address: account.yard_Address,
            CA: account.ca,

            EffectiveDate: account.effectiveDate,
            YearInBusiness: account.yearInBusiness,

            Radius: account.radius,
            No_of_Unit: account.no_of_Unit,
            No_of_Driver: account.no_of_Driver,

            MC: account.mc,
            PolicyType: account.policyType,
            LastPremium: account.lastPremium,

            GaragingAddress: account.garagingAddress,
            GaragingCity: account.garagingCity,
            GaragingState: account.garagingState,
            GaragingPinCode: account.garagingPinCode,

            OperationType: account.operationType,
            EnteredBy: account.enteredBy,
            UpdatedBy: this.userName

          });

          this.AccountType = account.accountType || 'Prospective';
          this.LookUpCode = account.lookUpCode || '';
          this.EffectiveDate = account.effectiveDate || '';
          this.Radius = account.radius || '';

          // Relationship Details
          this.AccountRelationShipDetail =
            obj.accountRelationShipDetail || [];

          this.loadRelationShipDetail();

          // Identification Details
          this.AccountIdentificationDetail =
            obj.accountIdentificationDetail || [];

          this.loadIdentificationDetail();

          // Primary / Employee Details
        this.AccountPrimaryDetail = obj.accountPrimaryDetail || [];

      this.Name = this.AccountPrimaryDetail[0]?.name || '';
           this.PhoneNo = this.AccountPrimaryDetail[0]?.phoneNo || '';

          this.loadEmployeeDetails();

        } catch (error) {

          console.error('Account data parsing error:', error);

        } finally {

          this.showSpiner = false;

        }

      },

      error: (error) => {

        console.error('Get Account API Error:', error);

        this.showSpiner = false;

      }

    });

}


getAllData(){
  this.http.getAllData(ApiUrl.getAllAccountDetail).subscribe(
    data=>{
      this.showSpiner = false
      let response = JSON.stringify(data)
      var obj  = JSON.parse(response)
      this.listOfAccount = obj.accounts
     
   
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
    EffectiveDate: ['',[Validators.required,]],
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
AccountPrimaryDetail: any[] = [];
employeeList:any =[]
loadEmployeeDetails() {

  const control = this.accountDetailForm.get(
    'AccountPrimaryDetail'
  ) as FormArray;

  // Remove existing empty/default rows
  control.clear();

  if (this.AccountPrimaryDetail && this.AccountPrimaryDetail.length > 0) {

    this.AccountPrimaryDetail.forEach((item: any) => {

      control.push(this.fb.group({

        Name: [item.name || item.Name || ''],

        Designation: [item.designation || item.Designation || ''],

        PhoneNo: [item.phoneNo || item.PhoneNo || ''],

        EmailID: [item.emailID || item.EmailID || '']

      }));

    });

  } else {

    control.push(this.moreEmployeeDetails());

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
    RelatedAccountID: [null],
    RelationshipType: [''],
    Role: ['']
  });
}
AccountRelationShipDetail: any[] = [];
item:any =[]
loadRelationShipDetail() {

  const control = this.accountDetailForm.get('AccountRelationShipDetail') as FormArray;

  control.clear();

  if (this.AccountRelationShipDetail && this.AccountRelationShipDetail.length > 0) {

    this.AccountRelationShipDetail.forEach((item: any) => {

      control.push(this.fb.group({

        RelatedAccountID: [
          item.RelatedAccountID != null
            ? Number(item.RelatedAccountID)
            : null
        ],

        RelationshipType: [item.RelationshipType || ''],

        Role: [item.Role || '']

      }));

    });

  } else {

    control.push(this.moreRelationships());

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
AccountIdentificationDetail: any[] = [];
moreIdentification(){
  return this.fb.group({
    IdentificationType:[''],
    Description:[''],
    IdentificationNumber:['']
  })

}

IdentificationDetail:any =[]
loadIdentificationDetail() {

  const control = this.accountDetailForm.get(
    'AccountIdentificationDetail'
  ) as FormArray;

  control.clear();

  if (this.AccountIdentificationDetail?.length) {

    this.AccountIdentificationDetail.forEach((item: any) => {

      control.push(this.fb.group({

        IdentificationType: [item.identificationType ?? item.IdentificationType ?? ''],

        Description: [item.description ?? item.Description ?? ''],

        IdentificationNumber: [item.identificationNumber ?? item.IdentificationNumber ?? '']

      }));

    });

  } else {

    control.push(this.moreIdentification());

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


onSubmit() {

  this.submit = true;
  this.messageSuccess = false;

  if (this.accountDetailForm.invalid) {
    this.messageSuccess = true;
    this.accountDetailForm.markAllAsTouched();
    return;
  }

  const obj: any = this.accountDetailForm.getRawValue();

  if (this.AccountID) {
    obj.AccountID = Number(this.AccountID);
  }

  obj.AccountRelationShipDetail =
    (obj.AccountRelationShipDetail || []).map((item: any) => ({
      ...item,
      RelatedAccountID:
        item.RelatedAccountID === '' ||
        item.RelatedAccountID === null ||
        item.RelatedAccountID === undefined
          ? null
          : Number(item.RelatedAccountID)
    }));

  console.log('Final Payload:', obj);

  this.http.addEditData(ApiUrl.addAccountdetail, obj)
    .subscribe({

      next: (data: any) => {

        // Handle both response formats
        const response = data.Data || data;

        this.alertMessage =
          response.ErrorMessage || response.errorMessage || '';

        const result =
          response.Response ?? response.response;

        if (result == 0) {

          this.showError();

        } else {

          this.showSuccess();

          const accountId =
            response.AccountID ?? response.accountID;

          const accountName =
            response.AccountName ?? response.accountName;

          if (accountId) {

            this.AccountID = accountId;
            this.accountName = accountName;

            localStorage.setItem('accountId', String(accountId));
            localStorage.setItem('accountName', accountName || '');

            this.pageNavigate();

          }

        }

        this.messageSuccess = true;

        console.log('API Response:', response);

      },

      error: (error) => {

        console.error('API Error:', error);

        this.alertMessage =
          error.error?.errorMessage ||
          error.error?.title ||
          'Something went wrong. Please try again.';

        this.showError();

        this.messageSuccess = true;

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
  // localStorage.removeItem('accountId')
  // localStorage.removeItem('accountName')
  // localStorage.removeItem('AccountID')
}


  


  closeModel(): void {
    

    this.dialogRef.close();
    this.http.filter('Register click') 
  }


  pageNavigate(){
    // this.router.navigateByUrl('/marketed',);
    // this.openMarketd()
   
  }



  openMarketd() {
    this.closeModel()
    let MarkedPolicyID ='0'
    const dialogRef = this.dialog.open(AddEditMarketdComponent, {
      width: '1400px',
      height: '400px',
      data: {MarkedPolicyID:MarkedPolicyID},
      
    });
  }
 
}
