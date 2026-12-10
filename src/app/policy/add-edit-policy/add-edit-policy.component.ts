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
  changeNextDate(){
    this.Effective
    
    let dte = new Date(this.Effective)
     var month = dte.getUTCMonth() + 1; //months from 1-12
     var day = dte.getUTCDate();
     var year = dte.getUTCFullYear() +1;
     let newdate  =month + "/" + day + "/" + year
     this.Expiration = newdate 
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

  load(){
    this.data
    this.ChildPolicyID = this.data.ChildPolicyID
    
    if(this.ChildPolicyID == '0') {
      

   }
   else {
    this.hideDrodownOfMarketed = false;

   
   
    this.http.getAllDataId(ApiUrl.getPolicyByChildPolcyId,this.ChildPolicyID).subscribe(data=>{
      let response  = JSON.stringify(data)
      let obj = JSON.parse(response);
      this.listOfMarkedPolicyById = obj.childPolicys;  
      this.PremiumPayableID = obj.childPolicys.premiumPayableID;
      this.addEditPolicyForm.controls['ChildPolicyID'].setValue(this.listOfMarkedPolicyById[0].childPolicyID);
      this.addEditPolicyForm.controls['AccountID'].setValue(this.listOfMarkedPolicyById[0].accountID)
      this.MarkedPolicyID =this.listOfMarkedPolicyById[0].markedPolicyID
     
     
      this.Effective =this.listOfMarkedPolicyById[0].effective;
      this.Effective = this.datepipe.transform(new Date(this.listOfMarkedPolicyById[0].effective), 'MM/dd/yyyy')
      this.addEditPolicyForm.controls['Effective'].patchValue(this.Effective);
      this.Expiration = this.datepipe.transform(new Date(this.listOfMarkedPolicyById[0].expiration), 'MM/dd/yyyy')
      
      this.addEditPolicyForm.controls['Expiration'].setValue(this.Expiration)

      
      
      this.addEditPolicyForm.controls['CarrierSubmissionID'].setValue(this.listOfMarkedPolicyById[0].carrierSubmissionID)
     
   
    
      this.addEditPolicyForm.controls['SubPolicy'].setValue(this.listOfMarkedPolicyById[0].subPolicy)
     
      this.addEditPolicyForm.controls['Type'].setValue(this.listOfMarkedPolicyById[0].type)
      this.addEditPolicyForm.controls['LineID'].setValue(this.listOfMarkedPolicyById[0].lineID)
     
      
      this.addEditPolicyForm.controls['Description'].setValue(this.listOfMarkedPolicyById[0].description)
      console.log('des',
  this.addEditPolicyForm.get('Description')?.value
);
      this.addEditPolicyForm.controls['ChildPolicyName'].setValue(this.listOfMarkedPolicyById[0].childPolicyName)
      // this.addEditPolicyForm.controls['Description'].setValue(this.listOfMarkedPolicyById[0].Description)
      this.addEditPolicyForm.controls['Source'].setValue(this.listOfMarkedPolicyById[0].source)
     this.PremiumPayableID= this.listOfMarkedPolicyById[0].premiumPayableID
      
      this.addEditPolicyForm.controls['PremiumPayableID'].setValue( this.PremiumPayableID)
      let SelectPayableID = this.listOfMarkedPolicyById[0].selectPayableID
      this.getAllDataByPremiumPayableId()

      
      this.addEditPolicyForm.controls['BrokerID'].setValue(this.listOfMarkedPolicyById[0].brokerID)
      
      this.addEditPolicyForm.controls['SelectPayableID'].setValue(SelectPayableID)
      
      let IsDeleted = false;
      this.addEditPolicyForm.controls['IsDeleted'].setValue(IsDeleted)
      
     let IssuingCompany = this.listOfMarkedPolicyById[0].issuingCompany
     this.addEditPolicyForm.controls['IssuingCompany'].setValue(IssuingCompany)
     this.addEditPolicyForm.controls['Policy_Status'].setValue(this.listOfMarkedPolicyById[0].policy_Status)
     this.addEditPolicyForm.controls['BillType'].setValue(this.listOfMarkedPolicyById[0].billType)
    //  this.addEditPolicyForm.controls['StageType'].setValue(this.listOfMarkedPolicyById[0].StageType)
     this.addEditPolicyForm.controls['UpdatedBy'].setValue(this.LoginUserName)
     
    //  this.addEditPolicyForm.controls['UpdatedBy'].setValue(this.LoginUserName)

    })

  
  
  
   }
   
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
      Expiration:['',{ value: '', disabled: true }],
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

  if (!this.addEditPolicyForm.valid) {
    this.messageSuccess = true;
    return;
  }

  let obj = this.addEditPolicyForm.getRawValue();

  if (this.ChildPolicyID) {
    obj['ChildPolicyID'] = this.ChildPolicyID;
  }

  obj['Effective'] = this.formatDateForApi(obj['Effective']);
  obj['Expiration'] = this.formatDateForApi(obj['Expiration']);

  obj['IsDeleted'] = obj['IsDeleted'] === true;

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

  if (!date) return null;

  const d = new Date(date);

  if (isNaN(d.getTime())) return null;

  return d.toISOString();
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
