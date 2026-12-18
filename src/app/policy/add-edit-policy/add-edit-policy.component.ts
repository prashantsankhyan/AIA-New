import { CommonModule, DatePipe } from '@angular/common';
import { Component,Inject } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AllApiService } from '../../_service/all-api.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-add-edit-policy',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule ,NgbDatepickerModule,NgbAlertModule,],
  templateUrl: './add-edit-policy.component.html',
  styleUrl: './add-edit-policy.component.scss',
  providers: [DatePipe]
})
export class AddEditPolicyComponent {
  showSpiner = true;
  submit = false ;
  ChildPolicyID ='';
  alertMessage =''
  addEditPolicyForm!:FormGroup;
  AccountID:any;
  MarkedPolicyID ='';
  listOfMarkedPolicy:any =[];
  listOfMarkedPolicyById:any =[];
  getAllPremiumPaybale:any =[];
  PremiumPayableID ='';
  selectDetailOfData:any =[];
  listOfAllCarrier:any  =[];
  messageSuccess = true;
  setEffective = new Date(); 
  Effective:any;
  Expiration:any;
  hideHiddenData: boolean = true;
  hideDrodownOfMarketed = true;
  listOfBroker:any =[];
  LoginUserName:any;

  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService,private datepipe: DatePipe  ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<AddEditPolicyComponent>){}
  ngOnInit(): void {
    this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
   

    this.LoginUserName = sessionStorage.getItem('UserName');
    this.getAllMarkedPolicy();
    this.getPremiumPayable();
    this.getAllCarrier();
    this.makeForm();
    this.load()
    this.getAllBrker()
    this.currentDate()
   
   
   }
   toggleHiddenData(): void {
    this.hideHiddenData = !this.hideHiddenData;
  }

  currentDate(){
    let dte = new Date(this.setEffective)
    var month = dte.getUTCMonth() + 1; //months from 1-12
     var day = dte.getUTCDate();
     var year = dte.getUTCFullYear() ;
    
     this.Effective  =month + "/" + day + "/" + year
  }
  // changeNextDate(){
  //   this.Effective
    
  //   let dte = new Date(this.Effective)
  //    var month = dte.getUTCMonth() + 1; //months from 1-12
  //    var day = dte.getUTCDate();
  //    var year = dte.getUTCFullYear() +1;
  //    let newdate  =month + "/" + day + "/" + year
  //    this.Expiration = newdate 
  // }
changeNextDate() {

  if (!this.Effective) {
    return;
  }

  const parts = this.Effective.split('/');

  if (parts.length !== 3) {
    return;
  }

  const month = Number(parts[0]);
  const day = Number(parts[1]);
  const year = Number(parts[2]);

  const effectiveDate = new Date(year, month - 1, day);

  if (
    isNaN(effectiveDate.getTime()) ||
    effectiveDate.getMonth() !== month - 1 ||
    effectiveDate.getDate() !== day
  ) {
    return;
  }

  const expirationDate = new Date(year + 1, month - 1, day);

  const newExpiration =
    `${String(expirationDate.getMonth() + 1).padStart(2, '0')}/` +
    `${String(expirationDate.getDate()).padStart(2, '0')}/` +
    `${expirationDate.getFullYear()}`;

  this.Expiration = newExpiration;

  this.addEditPolicyForm.patchValue({
    Expiration: newExpiration
  });
}
   getAllMarkedPolicy(){
    this.http.getAllDataId(ApiUrl.getMarkedPolicy,this.AccountID).subscribe(
      data=>{
        this.showSpiner = false
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.listOfMarkedPolicy = obj.markedPolicy ;
      
      }
    )   
  }
  getAllBrker(){
    this.http.getAllData(ApiUrl.getAllBroker).subscribe(
      data=>{
        this.showSpiner = false
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.listOfBroker = obj.brokers ;
      
      }
    )   
  }



  getEffectiveDateAndExpireDateOfMarkedPolicyId(){
    this.MarkedPolicyID
     this.http.getAllDataId(ApiUrl.getMarkedPolicyById,this.MarkedPolicyID).subscribe(data=>{
      let response  = JSON.stringify(data)
      let obj = JSON.parse(response);
     
      this.listOfMarkedPolicyById = obj.markedPolicy; 
       this.Effective =this.listOfMarkedPolicyById[0].effective;
      // this.Effective = this.datepipe.transform(new Date(this.listOfMarkedPolicyById[0].effective), 'MM/dd/yyyy')
      this.Effective = this.datepipe.transform(
  new Date(this.listOfMarkedPolicyById[0].effective),
  'MM/dd/yyyy'
);
      this.addEditPolicyForm.controls['Effective'].patchValue(this.Effective);
      this.Expiration = this.datepipe.transform(new Date(this.listOfMarkedPolicyById[0].expiration), 'MM/dd/yyyy')
      
      this.addEditPolicyForm.controls['Expiration'].setValue(this.Expiration)

    
     
      
    })
  }


load() {

  this.ChildPolicyID = this.data.ChildPolicyID;

  if (this.ChildPolicyID === '0') {
    return;
  }

  this.hideDrodownOfMarketed = false;

  this.http.getAllDataId(
    ApiUrl.getPolicyByChildPolcyId,
    this.ChildPolicyID
  ).subscribe({

    next: (data: any) => {

      this.listOfMarkedPolicyById = data.childPolicys;

      const policy = this.listOfMarkedPolicyById[0];

      if (!policy) {
        return;
      }

      this.PremiumPayableID = policy.premiumPayableID;

      this.addEditPolicyForm.patchValue({

        ChildPolicyID: policy.childPolicyID,
        AccountID: policy.accountID,

        // Effective Date
        Effective: this.datepipe.transform(
          new Date(policy.effective),
          'MM/dd/yyyy'
        ),

        // Expiration Date from API (editable)
        Expiration: this.datepipe.transform(
          new Date(policy.expiration),
          'MM/dd/yyyy'
        ),

        CarrierSubmissionID: policy.carrierSubmissionID,
        SubPolicy: policy.subPolicy,
        Type: policy.type,
        LineID: policy.lineID,
        Description: policy.description,
        ChildPolicyName: policy.childPolicyName,
        Source: policy.source,

        PremiumPayableID: policy.premiumPayableID,
        BrokerID: policy.brokerID,
        SelectPayableID: policy.selectPayableID,
        StageType:policy.stageType,

        IsDeleted: false,
        IssuingCompany: policy.issuingCompany,
        Policy_Status: policy.policy_Status,
        BillType: policy.billType,

        UpdatedBy: this.LoginUserName

      });

      // Keep component variables updated
      this.Effective = this.addEditPolicyForm.get('Effective')?.value;
      this.Expiration = this.addEditPolicyForm.get('Expiration')?.value;

      this.MarkedPolicyID = policy.markedPolicyID;

      this.getAllDataByPremiumPayableId();

      console.log('Loaded Effective Date:', this.Effective);
      console.log('Loaded Expiration Date:', this.Expiration);

    },

    error: (error) => {
      console.log('Policy Load Error:', error);
      this.toastr.error('Unable to load policy details');
    }

  });

}

  makeForm(){
   
    this.addEditPolicyForm = this.fb.group({
      ChildPolicyID:['0'],
      AccountID:[this.AccountID],
      CarrierSubmissionID:['0'],
      MarkedPolicyID:['',[Validators.required,]],
      PremiumPayableID:['4'],
      SelectPayableID:['4',],
      ChildPolicyName:['',[Validators.required,]],
      Description:['',[Validators.required,]],
      Effective:['',{ value: '', disabled: true }],
      Expiration:[''],
      IssuingCompany:[''],
      Source:[''],
      SubmitType:['Pro'],
      Policy_Status:['New'],
      Type:[''],
      LineID:['0'],
      SubPolicy:['CA'],
      BrokerID:[''],

      BillType:['',[Validators.required]],
      StageType:['In-Process',],
      EnteredBy:[this.LoginUserName],
      IsDeleted:[false],
      UpdatedBy:[''],
      
      
    });
  }

  getPremiumPayable(){
    this.http.getAllData(ApiUrl.getAllPremiumPayable).subscribe(
      data=>{
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.getAllPremiumPaybale = obj.premiumPaybles ;
       
      }
    )
  }
  getAllDataByPremiumPayableId(){
    
    
    this.http.getAllDataId(ApiUrl.getAllDetailByPremiumPayable,this.PremiumPayableID).subscribe(
      data=>{
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.selectDetailOfData = obj.selectedPayable ;
       
      }
    )

  }

  getAllCarrier(){
    this.http.getAllData(ApiUrl.getAllCarrier).subscribe(
      data=>{
        let respone  = JSON.stringify(data)
        let obj  = JSON.parse(respone);
        this.listOfAllCarrier = obj.carrier

      }
    )
  }



 

onSubmit() {

  this.submit = true;
  this.messageSuccess = false;

  if (this.addEditPolicyForm.invalid) {
    this.messageSuccess = true;
    this.toastr.warning('Please fill all required fields');
    return;
  }

  // Get complete form values
  const obj = this.addEditPolicyForm.getRawValue();

  if (this.ChildPolicyID && this.ChildPolicyID !== '0') {
    obj.ChildPolicyID = this.ChildPolicyID;
  }

  // Convert dates for API
  const effectiveDate = this.formatDateForApi(obj.Effective);
  const expirationDate = this.formatDateForApi(obj.Expiration);

  if (!effectiveDate || !expirationDate) {
    this.toastr.error('Please enter valid Effective and Expiration dates');
    return;
  }

  // Send dates to API
  obj.Effective = effectiveDate;
  obj.Expiration = expirationDate;

  obj.IsDeleted = obj.IsDeleted === true;

  console.log('API Request Payload:', obj);

  this.http.addEditData(ApiUrl.addEditPolicy, obj).subscribe({

    next: (data: any) => {

      console.log('API Response:', data);

      if (data.response === 1) {

        this.alertMessage = data.errorMessage;
        this.showSuccess();

      } else {

        this.toastr.error(data.errorMessage || 'Something went wrong');

      }

    },

    error: (error) => {

      console.log('API Error:', error);
      console.log('Validation Errors:', error.error?.errors);

      this.toastr.error('Unable to save policy');

    }

  });

}


formatDateForApi(date: any): string | null {

  if (!date) {
    return null;
  }

  const parts = date.split('/');

  if (parts.length !== 3) {
    return null;
  }

  const month = Number(parts[0]);
  const day = Number(parts[1]);
  const year = Number(parts[2]);

  const d = new Date(year, month - 1, day);

  if (
    isNaN(d.getTime()) ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00`;
}


  showSuccess() {
    this.toastr.success(this.alertMessage, '' ,{
      timeOut: 3000,
    });
    this.changeLocation()
    this.closeModel()
  }

  changeLocation() {

    // save current route first
    let currentRoute = this.router.url;
    console.log("rute" , currentRoute)
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
    this.router.navigate([currentRoute]); // navigate to same route
    }); 
  }

  get f() {
    return this.addEditPolicyForm.controls;
    
  }

  closeModel(): void {
    this.dialogRef.close();
   
  }




}
