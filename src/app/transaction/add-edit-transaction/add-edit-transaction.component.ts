import { CommonModule, DatePipe } from '@angular/common';
import { Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { ApiUrl } from '../../_core/apiUrl';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ViewSubmitChangeRequsestDriverAndVehicleComponent } from '../view-submit-change-requsest-driver-and-vehicle/view-submit-change-requsest-driver-and-vehicle.component';

@Component({
  selector: 'app-add-edit-transaction',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule ,NgbDatepickerModule,NgbAlertModule,SpinnerComponent],
  templateUrl: './add-edit-transaction.component.html',
  styleUrl: './add-edit-transaction.component.scss',
  providers: [DatePipe]
})
export class AddEditTransactionComponent {
  @ViewChild('descInput') descInput!: ElementRef;

 
  @ViewChild('firstRow') firstRow!: ElementRef;

  ngAfterViewInit(): void {
    setTimeout(() => {
      // Ensure input doesn't auto-focus
      this.descInput?.nativeElement?.blur();
      
      // Focus first table row (or any other element)
      this.firstRow?.nativeElement?.focus();
    }, 0);
  }
  showSpiner = true;
  
  addEditTransactionForm!:FormGroup ;
  submit = false ;
  AccountID=''
  listOfCombineMoveResSubPolicy:any =[];
  listOfPolicyLine:any =[];
  listOfServicePolicy:any =[];

  // markedPolicyID ='';
 
  TransactionID ='';
  HideShowButtoon:any
  Flag='';
  Id =''

  showPolicyAndService = false;
  toggle = true;
  status = 'Enable';
  userPermission:any ;
  userPermissionList:any =[];
  IsSaveAllowed= true;
  alertMessage =''
 
  dataResponse:any;
  errorMessage ='';
  DateofBirth = new Date()
  DateofHired = new Date();

  messageSuccess = true;
  listTransationCode:any =[]
  pipe = new DatePipe('en-US');
  Description:any;
  description2:any;
  
  setEffective= new Date(); 
  EffectiveDate:any ;
  Date2:any
  Date1 =new Date()
  setGenerateInvoice= new Date();
  GenerateInvoice:any;
  ARDue:any;
  BillingEffective:any;
  CompFin_EffectiveDate:any;
  CompFin_Description:any;

  AccountMonth  =  new Date();  
  ProductionMonth = new Date()
  listOfPolicy:any =[]
  listForUpdateData:any =[];
  Policy:any;
  Service:any;
  ServiceMultiple: number[] = [];
  MarkedPolicyID:any
  selectionModel:any;
  EndorsementID:any;
  listOfEndorsements:any =[];
  LoginUserName:any;
  CompanyFinanced =0;
  PolicyFee =0;
  StamingFee =0;
  SurpluxTax =0;
  Amount =0;
  Total =0;
  AgencyDiscount =0;
  AgencyFees =0;
  OpeningBalance =0;
  arDueDate: Date | null = null;
  
  constructor( @Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private http:AllApiService ,private cRouter:ActivatedRoute, private datepipe: DatePipe,
  private router:Router,private toastr: ToastrService ,
  public dialog: MatDialog,
  
  public dialogRef: MatDialogRef<AddEditTransactionComponent>,) {
  
   }

  ngOnInit(): void {
    this.data
    this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.LoginUserName = sessionStorage.getItem('UserName');
    this.getAllCode()
    this.makeForm()
    this.getAllPolicyListByAccontId()
    this.currentDate()
    this.genrateInvoiceDate()
    this.HideShowButtoon = this.data.HideShowButtoon
  
    
    this.TransactionID = this.data.TransactionID
    
   if (this.TransactionID && this.TransactionID !== '0') {
  this.getDataToUdateById();

}
this.addEditTransactionForm.get('GenerateInvoice')?.valueChanges.subscribe(value => {
  this.setArDate(value);
});
 this.addEditTransactionForm.valueChanges.subscribe(() => {
    this.getTotal();
    this.getOpeningBalance();
  });
  }


  
    viewSubmitChangeRequest(data:any){
      this.dialog.open(ViewSubmitChangeRequsestDriverAndVehicleComponent ,{
        width: '1800px',
        height:'900px',
       data: {ChildPolicyID:data.childPolicyID,EndorsementID:data.endorsementID,AccountID:data.accountID,EffectiveDateChange:data.effectiveDateChange,
        IDBasedOnAMC:data.idBasedOnAMC,LineShortName:data.lineShortName,LineName:data.lineName,EnteredBy:data.enteredBy
  
        }
      });
    }


  currentDate(){
    let dte = new Date(this.setEffective)
    var month = dte.getUTCMonth() + 1; //months from 1-12
     var day = dte.getUTCDate() + 1;
     var year = dte.getUTCFullYear() ;
    
     this.EffectiveDate  =month + "/" + day + "/" + year
  
  }
  genrateInvoiceDate(){
    let dte = new Date(this.setGenerateInvoice)
    var month = dte.getUTCMonth() + 1; //months from 1-12
     var day = dte.getUTCDate() + 1;
     var year = dte.getUTCFullYear() ;
    
     this.GenerateInvoice  =month + "/" + day + "/" + year
  
  }


  subtractOrAddSimbe(){
    if (this.Amount  <0) {
  this.CompanyFinanced = Math.abs(this.Amount); // Use the absolute value of amount1
} else if (this.Amount >0) {
  this.CompanyFinanced = -Math.abs(this.Amount); // Use the negative absolute value of amount1
} else {
  // Set the agencyDiscount value for other cases
  // For example:
  this.CompanyFinanced = 0; // Set to some other value
}
}

addAmount(){
  this.CompanyFinanced = 0;
  this.PolicyFee =0;
  this.SurpluxTax =0 ;
  this.AgencyFees =0
  this.AgencyDiscount =0
  this.StamingFee =0

}



  // getTotal(){
  //   const taxAmount = (this.Amount * this.StamingFee) / 100;
  // this.Total =this.Amount  + taxAmount +this.PolicyFee +this.SurpluxTax -this.AgencyDiscount +this.AgencyFees
  
  
  // }
//   getTotal() {

//   const amount = Number(this.addEditTransactionForm.value.Amount) || 0;
//   const policyFee = Number(this.addEditTransactionForm.value.PolicyFee) || 0;
//   const surpluxTax = Number(this.addEditTransactionForm.value.SurpluxTax) || 0;
//   const agencyDiscount = Number(this.addEditTransactionForm.value.AgencyDiscount) || 0;
//   const agencyFees = Number(this.addEditTransactionForm.value.AgencyFees) || 0;
//   const taxRate = Number(this.addEditTransactionForm.value.StamingFee) || 0;

//   const taxAmount = (amount * taxRate) / 100;
 

//   this.Total =
//       amount
//     + taxAmount
//     + policyFee
//     + surpluxTax
//     - agencyDiscount
//     + agencyFees;
// }

// getTotal() {

//   const amount = Number(this.addEditTransactionForm.value.Amount) || 0;
//   const policyFee = Number(this.addEditTransactionForm.value.PolicyFee) || 0;
//   const surpluxTaxRate = Number(this.addEditTransactionForm.value.SurpluxTax) || 0; // %
//   const agencyDiscount = Number(this.addEditTransactionForm.value.AgencyDiscount) || 0;
//   const agencyFees = Number(this.addEditTransactionForm.value.AgencyFees) || 0;
//   const stampingRate = Number(this.addEditTransactionForm.value.StamingFee) || 0; // %

//   // ✅ Convert percentage properly
//   const surplusTaxAmount = amount * (surpluxTaxRate / 100);
//   const stampingAmount = amount * (stampingRate / 100);

//   console.log("Surplus Tax Amount:", surplusTaxAmount);
//   console.log("Stamping Amount:", stampingAmount);

//   this.Total =
//       amount
//     + surplusTaxAmount
//     + stampingAmount
//     + policyFee
//     - agencyDiscount
//     + agencyFees;

// }

getTotal(): void {

  const amount = Number(this.addEditTransactionForm.get('Amount')?.value) || 0;
  const policyFee = Number(this.addEditTransactionForm.get('PolicyFee')?.value) || 0;
  const surplusTax = Number(this.addEditTransactionForm.get('SurpluxTax')?.value) || 0;
  const stampingFee = Number(this.addEditTransactionForm.get('StamingFee')?.value) || 0;
  const agencyDiscount = Number(this.addEditTransactionForm.get('AgencyDiscount')?.value) || 0;
  const agencyFees = Number(this.addEditTransactionForm.get('AgencyFees')?.value) || 0;

  this.Total =
    amount +
    surplusTax +
    stampingFee +
    policyFee -
    agencyDiscount +
    agencyFees;

  this.addEditTransactionForm.patchValue(
    { Total: Number(this.Total.toFixed(2)) },
    { emitEvent: false }
  );
}



//   getOpeningBalance() {
  
//    if (this.Amount < 0) {
     
      
//         this.OpeningBalance = this.Total+this.CompanyFinanced
        

//     } else if (this.Amount > 0) {
//         this.addEditTransactionForm.patchValue({ CompanyFinanced: '-' + Math.abs(this.CompanyFinanced) });
//         this.OpeningBalance = this.Total - Math.abs(this.CompanyFinanced);
//     } else {
//          this.CompanyFinanced =0
//         // this.OpeningBalance = this.Total; 
//     }
// }


// getOpeningBalance() {

//   const amount = Number(this.addEditTransactionForm.get('Amount')?.value) || 0;
//   const total = Number(this.Total) || 0;
//   let companyFinanced = Number(this.addEditTransactionForm.get('CompanyFinanced')?.value) || 0;

//   if (amount < 0) {

//     this.OpeningBalance = total + companyFinanced;

//   } 
//   else if (amount > 0) {

//     const negativeValue = -Math.abs(companyFinanced);

//     // 🔥 Patch ONLY if value different
//     if (companyFinanced !== negativeValue) {
//       this.addEditTransactionForm.patchValue(
//         { CompanyFinanced: negativeValue },
//         { emitEvent: false }   // 🚀 prevents infinite loop
//       );
//       companyFinanced = negativeValue; // update local variable
//     }

//     this.OpeningBalance = total - Math.abs(companyFinanced);
   

//   } 
//   else {

//     this.OpeningBalance = total;

//   }
// }

getOpeningBalance(): void {

  const total = Number(this.Total) || 0;

  let companyFinanced =
    Number(this.addEditTransactionForm.get('CompanyFinanced')?.value) || 0;

  // Company financed amount remains negative
  const negativeValue = -Math.abs(companyFinanced);

  if (companyFinanced !== negativeValue) {
    this.addEditTransactionForm.patchValue(
      { CompanyFinanced: negativeValue },
      { emitEvent: false }
    );

    companyFinanced = negativeValue;
  }

  this.OpeningBalance = total + companyFinanced;

  this.addEditTransactionForm.patchValue(
    { OpeningBalance: Number(this.OpeningBalance.toFixed(2)) },
    { emitEvent: false }
  );
}


// getOpeningBalance() {

//   const total = Number(this.Total) || 0;

//   let companyFinanced = Number(
//     this.addEditTransactionForm.get('CompanyFinanced')?.value
//   ) || 0;

//   // Always keep negative
//   const negativeValue = -Math.abs(companyFinanced);

//   if (companyFinanced !== negativeValue) {
//     this.addEditTransactionForm.patchValue(
//       { CompanyFinanced: negativeValue },
//       { emitEvent: false }
//     );
//     companyFinanced = negativeValue;
//   }

//   const openingBalance = total + companyFinanced;

//   // ✅ Update FORM CONTROL (not variable)
//   this.addEditTransactionForm
//       .get('OpeningBalance')
//       ?.setValue(openingBalance, { emitEvent: false });
// }

  // getOpeningBalance(){
    
  //   this.OpeningBalance = this.Total+this.CompanyFinanced
  // }
  

 

  getAllPolicyListByAccontId(){
   
    this.http.getAllDataId(ApiUrl.getAllPolicyByAccountId,this.AccountID).subscribe(
      data=>{
        this.showSpiner = false
        let respone = JSON.stringify(data)
        let obj  = JSON.parse(respone)
        this.listOfPolicy= obj.childPolicys ;
        console.log('policy',this.listOfPolicy)
        
      }
    )
  }
// API date ko local Date object mein convert karega
convertToLocalDate(value: any): Date | null {

  if (!value) {
    return null;
  }

  // Already Date object
  if (value instanceof Date) {

    if (isNaN(value.getTime())) {
      return null;
    }

    return new Date(
      value.getFullYear(),
      value.getMonth(),
      value.getDate()
    );
  }

  const dateString = String(value).trim();

  // API format: yyyy-MM-dd or yyyy-MM-ddTHH:mm:ss
  if (/^\d{4}-\d{2}-\d{2}/.test(dateString)) {

    const parts = dateString.substring(0, 10).split('-').map(Number);

    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    const date = new Date(year, month - 1, day);

    return isNaN(date.getTime()) ? null : date;
  }

  // Slash format: MM/dd/yyyy
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString)) {

    const parts = dateString.split('/').map(Number);

    const month = parts[0];
    const day = parts[1];
    const year = parts[2];

    const date = new Date(year, month - 1, day);

    return isNaN(date.getTime()) ? null : date;
  }

  const parsedDate = new Date(dateString);

  if (isNaN(parsedDate.getTime())) {
    return null;
  }

  return new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate()
  );
}


// Date ko dd/MM/yyyy format mein convert karega
formatDisplayDate(date: Date | null): string {

  if (!date || isNaN(date.getTime())) {
    return '';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}
  

getDataToUdateById(): void {

  this.TransactionID = this.data.TransactionID;

  this.http.getAllDataId(
    ApiUrl.getTracnsagionByUpdate,
    this.TransactionID
  ).subscribe({

    next: (data: any) => {

      this.showSpiner = false;

      const obj = typeof data === 'string' ? JSON.parse(data) : data;

      this.listForUpdateData = obj.transactionNews || [];

      if (!this.listForUpdateData.length) {
        return;
      }

      const item = this.listForUpdateData[0];

      console.log('listForUpdateData', this.listForUpdateData);

      this.MarkedPolicyID = item.markedPolicyID;

      // Generate Invoice in MM/dd/yyyy format
      this.GenerateInvoice = this.formatDateMMDDYYYY(item.generateInvoice);

      this.ARDue = item.arDue;

      this.Policy = item.policy;
      this.Service = item.service;
      this.EndorsementID = this.Service;

      this.addEditTransactionForm.patchValue({

        TransactionID: item.transactionID,
        AccountID: item.accountID,
        InvoiceID: item.invoiceID,
        MarkedPolicyID: item.markedPolicyID,

        // MM/dd/yyyy
        GenerateInvoice: this.GenerateInvoice,

        // dd/MM/yyyy
        ARDue: this.formatDateDDMMYYYY(item.arDue),
        AccountMonth: this.formatDateDDMMYYYY(item.accountMonth),
        ProductionMonth: this.formatDateDDMMYYYY(item.productionMonth),
        Policy: item.policy,
        Service: item.service,
        UpdatedBy: this.LoginUserName,
        Department: item.department,

        Amount: item.amount,
        TransCode: item.transCode,
        PolicyFee: item.policyFee,
        SurpluxTax: item.surpluxTax,
        AgencyDiscount: item.agencyDiscount,
        AgencyFees: item.agencyFees,
        PaymentMode: item.paymentMode,
        State: item.state,
        StamingFee: item.stamingFee,
        Notes: item.notes,

        CompanyFinanced: item.companyFinanced,
        Total: item.total,
        OpeningBalance: item.openingBalance

      }, { emitEvent: false });


      // Get endorsements
      this.http.getAllDataByTwoId(
        ApiUrl.getAllEndrosementByPolicyId,
        this.MarkedPolicyID,
        this.Policy
      ).subscribe({

        next: (endorsementData: any) => {

          const endorsementObj =
            typeof endorsementData === 'string'
              ? JSON.parse(endorsementData)
              : endorsementData;

          this.listOfEndorsements = endorsementObj.endorsements || [];

        },

        error: (error: any) => {
          console.error('Error loading endorsements:', error);
        }

      });

    },

    error: (error: any) => {

      this.showSpiner = false;
      console.error('Error loading transaction:', error);

    }

  });

}

 

 showSpinnerOnLoadEndroesement  = false
getServiceId(data: any): void {

  this.MarkedPolicyID = data.markedPolicyID;
  this.Policy = data.childPolicyID;

  this.addEditTransactionForm.patchValue({
    MarkedPolicyID: this.MarkedPolicyID,
    Policy: this.Policy,
    Service: null
  });

  this.Service = null;
  this.EndorsementID = null;

  this.showSpinnerOnLoadEndroesement = true;

  this.getAllEndrosementByMarkedPolicyById();
}
  getIdFromData(data:any){
    this.EndorsementID = data.endorsementID
    this.Service = data.endorsementID;

     this.addEditTransactionForm.patchValue({
    Service: this.Service
  });

  //  const id = data.EndorsementID;

  // if (!this.ServiceMultiple.includes(id)) {
  //   this.ServiceMultiple.push(id);
  // } else {
  //   this.ServiceMultiple =
  //     this.ServiceMultiple.filter(x => x !== id);
  // }

  // this.addEditTransactionForm
  //     .get('Policy')
  //     ?.setValue(this.ServiceMultiple.join(','));
    

  }
  
  rowClicked:any
  changeTableRowColor(idx: any) { 
    if(this.rowClicked === idx) this.rowClicked = -1;
    else this.rowClicked = idx;
  }
 
  getAllEndrosementByMarkedPolicyById(){
    
    this.http.getAllDataByTwoId(ApiUrl.getAllEndrosementByPolicyId,this.MarkedPolicyID,this.Policy).subscribe(
      data=>{
        this.showSpinnerOnLoadEndroesement = false
        let respone  = JSON.stringify(data)
        let obj = JSON.parse(respone)
        this.listOfEndorsements = obj.endorsements
        // alert(JSON.stringify(this.listOfEndorsements))
      }
    )
  }
 


setArDate(value: any): void {

  if (!value) {
    this.addEditTransactionForm.patchValue(
      { ARDue: '' },
      { emitEvent: false }
    );
    return;
  }

  const date = this.convertToLocalDate(value);

  if (!date) return;

  date.setDate(date.getDate() + 7);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  const formattedDate = `${day}/${month}/${year}`;

  this.addEditTransactionForm.patchValue(
    { ARDue: formattedDate },
    { emitEvent: false }
  );
}
  formatDate(date: Date): string {
    const month = date.getMonth() + 1; // Months are zero-indexed
    const day = date.getDate();
    const year = date.getFullYear();

    // Pad single digits with leading zeros
    const formattedMonth = month < 10 ? '0' + month : month;
    const formattedDay = day < 10 ? '0' + day : day;

    return `${formattedMonth}/${formattedDay}/${year}`;
  }
 

formatDateDDMMYYYY(value: any): string {

  if (!value) return '';

  const date = this.convertToLocalDate(value);

  if (!date) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}


  // rowClicked:any
  // changeTableRowColor(id: any) { 
   
  //   if(this.rowClicked === id) {
     
  //     this.rowClicked = 1;
     
  //   }
  //   else this.rowClicked = id;
  //   this.markedPolicyID = id.MarkedPolicyID
  
  //   this.showPolicyAndService = true
   
    
  // }

  stateData: any = {
  Null: { taxRate: 0.000, stampingFee: 0.000 },
  AK: { taxRate: 2.700, stampingFee: 1.000 },
  AL: { taxRate: 6.000, stampingFee: 0.175 },
  AR: { taxRate: 4.000, stampingFee: 0.000 },
  AZ: { taxRate: 3.000, stampingFee: 0.200 },
  CA: { taxRate: 3.000, stampingFee: 0.180 },
  CO: { taxRate: 3.000, stampingFee: 0.175 },
  CT: { taxRate: 4.000, stampingFee: 0.000 },
  DC: { taxRate: 2.000, stampingFee: 0.000 },
  DE: { taxRate: 3.000, stampingFee: 0.000 },
  FL: { taxRate: 4.940, stampingFee: 0.060 },
  GA: { taxRate: 4.000, stampingFee: 0.000 },
  HI: { taxRate: 4.680, stampingFee: 0.000 },
  IA: { taxRate: 0.925, stampingFee: 0.000 },
  ID: { taxRate: 1.500, stampingFee: 0.500 },
  IL: { taxRate: 3.500, stampingFee: 0.040 },
  IN: { taxRate: 2.500, stampingFee: 0.000 },
  KS: { taxRate: 3.000, stampingFee: 0.000 },
  KY: { taxRate: 3.000, stampingFee: 0.000 },
  LA: { taxRate: 4.850, stampingFee: 0.000 },
  MA: { taxRate: 4.000, stampingFee: 0.000 },
  MD: { taxRate: 3.000, stampingFee: 0.000 },
  ME: { taxRate: 3.000, stampingFee: 0.000 },
  MI: { taxRate: 2.500, stampingFee: 0.000 },
  MN: { taxRate: 3.000, stampingFee: 0.040 },
  MO: { taxRate: 5.000, stampingFee: 0.000 },
  MS: { taxRate: 4.000, stampingFee: 0.250 },
  MT: { taxRate: 2.750, stampingFee: 0.175 },
  NC: { taxRate: 5.000, stampingFee: 0.300 },
  ND: { taxRate: 1.750, stampingFee: 0.000 },
  NE: { taxRate: 3.000, stampingFee: 0.000 },
  NH: { taxRate: 3.000, stampingFee: 0.000 },
  NJ: { taxRate: 5.000, stampingFee: 0.000 },
  NM: { taxRate: 3.003, stampingFee: 0.000 },
  NV: { taxRate: 3.500, stampingFee: 0.400 },
  NY: { taxRate: 3.600, stampingFee: 0.150 },
  OH: { taxRate: 5.000, stampingFee: 0.000 },
  OK: { taxRate: 6.000, stampingFee: 0.175 },
  OR: { taxRate: 2.000, stampingFee: 10 },   // Flat fee
  PA: { taxRate: 3.000, stampingFee: 20 },   // Flat fee
  PR: { taxRate: 9.000, stampingFee: 0.000 },
  RI: { taxRate: 4.000, stampingFee: 0.000 },
  SC: { taxRate: 6.000, stampingFee: 0.000 },
  SD: { taxRate: 2.500, stampingFee: 0.175 },
  TN: { taxRate: 5.000, stampingFee: 0.175 },
  TX: { taxRate: 4.850, stampingFee: 0.040 },
  UT: { taxRate: 4.250, stampingFee: 0.180 },
  VA: { taxRate: 2.250, stampingFee: 0.035 },
  VI: { taxRate: 5.000, stampingFee: 0.000 },
  VT: { taxRate: 3.000, stampingFee: 0.000 },
  WA: { taxRate: 2.000, stampingFee: 0.300 },
  WI: { taxRate: 3.000, stampingFee: 0.000 },
  WV: { taxRate: 4.550, stampingFee: 0.000 },
  WY: { taxRate: 3.000, stampingFee: 0.175 }
};

// onStateChange(state: string) {

//   const selected = this.stateData[state];

//   if (selected) {
//     this.addEditTransactionForm.patchValue({
//       SurpluxTax: selected.taxRate,
//       StamingFee: selected.stampingFee
//     });
//   }
// }

onStateChange(state: string) {

  const selected = this.stateData[state];

  if (!selected) {
    return;
  }

  const amount =
    Number(this.addEditTransactionForm.get('Amount')?.value) || 0;

  // Calculate tax amount from percentage
  const surplusTaxAmount =
    amount * (Number(selected.taxRate) / 100);

  // Stamping fee
  let stampingAmount = 0;

  if (state === 'OR' || state === 'PA') {
    // Flat fee
    stampingAmount = Number(selected.stampingFee) || 0;
  } else {
    // Percentage
    stampingAmount =
      amount * (Number(selected.stampingFee) / 100);
  }

  this.addEditTransactionForm.patchValue({
    SurpluxTax: Number(surplusTaxAmount.toFixed(2)),
    StamingFee: Number(stampingAmount.toFixed(2))
  });

  this.getTotal();
}


  getAllCode(){
    this.http.getAllData(ApiUrl.getAllTransationCode).subscribe(data=>{
      this.showSpiner = false
      let response = JSON.stringify(data);
      let obj  = JSON.parse(response);
      this.listTransationCode = obj.transaction_Codes
    })
  }

  
  
  
 
  clickOnCommodity(data?:any){

   this.Flag = data.description ;
   this.Id = data.commodityID;
   let date =this.datepipe.transform(data.effective, 'yyy-MM-dd')
   this.Description = data.action + data.description + data.stage + date;
   this.CompFin_Description = data.description
   
   this.Date1 = new Date(data.effective)  
   let latest_date =this.datepipe.transform(this.Date1,'yyy-MM-dd')
   this.Date2 = latest_date;
   this.BillingEffective = latest_date;
   this.CompFin_EffectiveDate = latest_date

   
   console.log('Description',this.Description)
   

  }
  clickOnVehicle(data?:any){
    this.Flag = data.description
    
    this.Id = data.vehicleID;
    let date =this.datepipe.transform(data.effective, 'yyyy-MM-dd')
   this.Description = data.action + data.description + data.stage + date;
   this.CompFin_Description = data.description
   this.Date1 = new Date(data.effective)  ;
   
   let latest_date =this.datepipe.transform(this.Date1,'yyyy-MM-dd')
   this.Date2 = latest_date;
   this.BillingEffective = latest_date;
   this.CompFin_EffectiveDate =latest_date
   }
   clickOnDriver(data?:any){
    this.Flag = data.description
    this.Id = data.driverID;
    let date =this.datepipe.transform(data.effective, 'yyy-MM-dd')
   this.Description = data.action+data.description + data.stage + date;
   this.CompFin_Description = data.sescription
   this.Date1 = new Date(data.effective)  
   let latest_date =this.datepipe.transform(this.Date1,'yyyy-MM-dd')
   this.Date2 = latest_date;
   this.BillingEffective = latest_date;
   this.CompFin_EffectiveDate = latest_date

   }




  makeForm(){
   
    this.addEditTransactionForm = this.fb.group({
      TransactionID:['0'],
      MarkedPolicyID:[this.MarkedPolicyID],
      AccountID:[this.AccountID],
      InvoiceID:['0'],
      GenerateInvoice: [this.formatDate(new Date())],
      AccountMonth:[this.AccountMonth],
      ARDue:[''],
      BillingEffective:[''],
      Department:['COMMERCIAL Line'],
      ProductionMonth:[this.ProductionMonth],
      EnteredBy:[this.LoginUserName],
      UpdatedBy:[''],
      Amount:[''],
      Policy:[''],
      Service:[''],
      TransCode:[''],
      PaymentMode:[''],
      State:[''],
      StamingFee:[''],
      Notes:[''],
      PolicyFee:[''],
      SurpluxTax:[''],
      AgencyFees:[''],
      CompanyFinanced:[''],
      AgencyDiscount:[''],
      EffectiveDate:[''],
      Total:[''],
      OpeningBalance:[''],
    });
  }

private toApiNumber(value: any): number | null {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const numberValue = Number(String(value).trim().replace(/,/g, ''));

  return Number.isFinite(numberValue) ? numberValue : null;
}

private toApiInteger(value: any): number | null {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const numberValue = Number(value);

  return Number.isInteger(numberValue) ? numberValue : null;
}

private toApiDate(value: any): string | null {
  if (!value) {
    return null;
  }

  let year: number;
  let month: number;
  let day: number;

  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;

    year = value.getFullYear();
    month = value.getMonth() + 1;
    day = value.getDate();
  }
  else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    // Avoid timezone shifting for API ISO dates
    const parts = value.substring(0, 10).split('-').map(Number);
    [year, month, day] = parts;
  }
  else if (typeof value === 'string' && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)) {
    const parts = value.split('/').map(Number);
    [month, day, year] = parts;
  }
  else {
    return null;
  }

  const date = new Date(year, month - 1, day);

  if (
    isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00`;
}
toApiDateDMY(value: any): string | null {

  if (!value) {
    return null;
  }

  const parts = String(value).split('/');

  if (parts.length === 3) {

    const day = Number(parts[0]);
    const month = Number(parts[1]);
    const year = Number(parts[2]);

    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00`;
  }

  return this.toApiDate(value);
}
formatDateMMDDYYYY(value: any): string {

  if (!value) return '';

  const date = this.convertToLocalDate(value);

  if (!date) return '';

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();

  return `${month}/${day}/${year}`;
}
onSubmit(): void {

  this.submit = true;
  this.messageSuccess = false;

  // 1. Form validation
  if (this.addEditTransactionForm.invalid) {
    this.messageSuccess = true;
    this.addEditTransactionForm.markAllAsTouched();
    return;
  }

  const formValue = this.addEditTransactionForm.getRawValue();

  // 2. Helper: Get valid ChildPolicyID
  let childPolicyId = this.toApiInteger(formValue.Policy);

  if (childPolicyId === null || childPolicyId <= 0) {
    childPolicyId = this.toApiInteger(this.Policy);
  }

  if (childPolicyId === null || childPolicyId <= 0) {
    this.toastr.error('Please select a valid Policy first.');
    this.messageSuccess = true;
    return;
  }

  // 3. Convert Transaction ID
  const transactionId =
    this.toApiInteger(formValue.TransactionID) ??
    this.toApiInteger(this.TransactionID) ??
    0;

  // 4. Prepare payload
  const obj: any = {
    ...formValue,

    TransactionID: transactionId,

    // Child policy mapping
    ChildPolicyID: childPolicyId,

    // Date fields
    GenerateInvoice: this.toApiDate(formValue.GenerateInvoice),
    ARDue: this.toApiDateDMY(formValue.ARDue),
    EffectiveDate: this.toApiDate(formValue.EffectiveDate),
    BillingEffective: this.toApiDate(formValue.BillingEffective),
    AccountMonth: this.toApiDate(formValue.AccountMonth),
    ProductionMonth: this.toApiDate(formValue.ProductionMonth)
  };

  // 5. Decimal fields
  const decimalFields = [
    'Amount',
    'PolicyFee',
    'SurpluxTax',
    'StamingFee',
    'AgencyFees',
    'AgencyDiscount',
    'OpeningBalance'
  ];

  decimalFields.forEach(field => {
    obj[field] = this.toApiNumber(formValue[field]);
  });

  // 6. Integer fields
  const integerFields = [
    'Service',
    'Policy',
    'MarkedPolicyID',
    'AccountID',
    'InvoiceID'
  ];

  integerFields.forEach(field => {

    if (field === 'Policy') {
      obj[field] = childPolicyId;
    } else {
      obj[field] = this.toApiInteger(formValue[field]);
    }

  });

  // 7. Total: API expects Nullable<Int32>
  const totalValue = this.toApiNumber(formValue.Total);

  obj.Total = totalValue === null
    ? null
    : Math.round(totalValue);

  // 8. CompanyFinanced
  // Keep string only if your .NET model defines it as string.
  obj.CompanyFinanced =
    formValue.CompanyFinanced === null ||
    formValue.CompanyFinanced === undefined ||
    String(formValue.CompanyFinanced).trim() === '' ||
    String(formValue.CompanyFinanced).trim().toLowerCase() === 'null'
      ? null
      : String(formValue.CompanyFinanced).trim();

  // 9. String fields
  const stringFields = [
    'Department',
    'EnteredBy',
    'UpdatedBy',
    'TransCode',
    'PaymentMode',
    'State',
    'Notes'
  ];

  stringFields.forEach(field => {

    const value = formValue[field];

    obj[field] =
      value === null ||
      value === undefined ||
      String(value).trim().toLowerCase() === 'null'
        ? null
        : String(value);

  });

  // 10. Final validation
  if (
    obj.ChildPolicyID === null ||
    !Number.isInteger(obj.ChildPolicyID) ||
    obj.ChildPolicyID <= 0
  ) {
    this.toastr.error('ChildPolicyID is missing or invalid.');
    this.messageSuccess = true;
    return;
  }

  if (
    obj.Total !== null &&
    !Number.isInteger(obj.Total)
  ) {
    this.toastr.error('Total must be a valid integer.');
    this.messageSuccess = true;
    return;
  }

  // 11. Debug payload
  console.log('Final API Payload:', obj);
  console.log('Total:', obj.Total, typeof obj.Total);
  console.log('ChildPolicyID:', obj.ChildPolicyID, typeof obj.ChildPolicyID);

  // 12. API call
  this.http.addEditData(
    ApiUrl.addEditNewTransaction,
    obj
  ).subscribe({

    next: (data: any) => {

      console.log('API Response:', data);

      const response = data?.Data ?? data?.data ?? data;

      if (
        response?.Response == 0 ||
        response?.response == 0
      ) {

        this.errorMessage =
          response?.ErrorMessage ||
          response?.errorMessage ||
          'Unable to save transaction.';

        this.toastr.error(this.errorMessage);
        this.messageSuccess = true;

      } else {

        this.alertMessage =
          response?.ErrorMessage ||
          response?.errorMessage ||
          'Transaction saved successfully.';

        this.showSuccess();
        this.onNoClick1();

      }

    },

    error: (error: any) => {

      console.error('Transaction API Error:', error);

      const validationErrors = error?.error?.errors;

      if (validationErrors) {

        const messages = Object.keys(validationErrors).map(key => {

          const message = validationErrors[key];

          return `${key}: ${
            Array.isArray(message)
              ? message.join(', ')
              : message
          }`;

        });

        this.toastr.error(messages.join(' | '));

        console.error('Validation Details:', validationErrors);

      } else {

        this.toastr.error(
          error?.error?.title ||
          error?.message ||
          'Unable to save transaction.'
        );

      }

      this.messageSuccess = true;

    }

  });

}







  showSuccess() {
    this.toastr.success(this.alertMessage, '' ,{
      timeOut: 3000,
    });
    this.changeLocation()
  
  } 
  getService(data:any){

  }

  error() {
    this.toastr.error(this.errorMessage, '' ,{
      timeOut: 3000,
    });
    this.changeLocation()
  }
  get f() {
    return this.addEditTransactionForm.controls;
    
  }


  onNoClick1(): void {
    this.dialogRef.close();
   
  }

//  addCompanyFinanced() {
  
  
//     this.dialog.open(CompanyFinancedComponent ,{
//       width: '1400px',
//       height:'800px',
    
//     });
  
   
//   }

 

  scrollToTop(el:any) {
    el.scrollTop = 0;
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
