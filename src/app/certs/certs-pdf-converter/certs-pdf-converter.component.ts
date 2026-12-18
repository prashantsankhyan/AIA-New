import { Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { NgxPrintModule } from 'ngx-print';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { AllApiService } from '../../_service/all-api.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';
import { catchError, throwError, timeout } from 'rxjs';
import { NumberFormatPipe } from '../number-format.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { HttpClient } from '@angular/common/http';
import { json } from 'express';

import { of, forkJoin } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { NgZone } from '@angular/core'; // 👈 Add import
@Component({
  selector: 'app-certs-pdf-converter',
  standalone: true,

  imports: [CommonModule,NgxPrintModule,MaterialModule,NumberFormatPipe,FormsModule, ReactiveFormsModule],
  templateUrl: './certs-pdf-converter.component.html',
  styleUrl: './certs-pdf-converter.component.scss'
})
export class CertsPdfConverterComponent {


   AccountID:any;
   showSpiner:any;
   ListOfChildPolicy:any=[];
   ListOfaccountDetails:any=[];
   formattedProducer: string = '';
   pdPolicies:any =[];
   alPolicies:any =[];
   mtcPolicies:any =[];
   glPolicy:any=[];
   contCargo:any=[];
   contLIABILITY:any=[];
   XS:any=[];
   contingentXS:any=[];
   nonTruckLiabilty:any=[];
   Umbrella:any=[];
   holderId:any;
   holderDetails:any;
    issueDetails: any[] = [];
  sevenRows: number[] = [];
currentDate = new Date();
showVehicleValue = false; // true = show value, false = hide value
// manualPolicy = {
//   issuingCompanyName: '',
//   naic: ''
// };

  producer ='Amerigo Insurance Agency 1110 Civic Center Ste 202D Yuba City CA 95993';
  topLabeledPolicies: { label: string; name: string; type: string }[] = [];
bottomLabeledPolicies: { label: string, name: string, type: string }[] = [];
allLabeledPolicies: any[] = [];

fixedRows:any[]= [];

  listOfPolicy: any[] = []; // assume this is loaded somewhere
  trucks: any[] = [];
   hideTrailers = false; // ✅ checkbox bound to this
  idPairs: { markedPolicyID: number, childPolicyID: number }[] = [];
  pagedTrucks: any[][] = [];
showPageMode: 'all' | 'one' = 'all';
selectedPage = 1;
manualPolicies = {
  mtc: '',
  pd: '',
  contCargo: '',
  contLiability: '',
  contXS: '',
  ntl: ''
};
displayedPolicies: { label: string }[] = [];
displayedEffectiveDates: (string | null)[] = [];
displayedPolicyNames: (string | null)[] = [];
displayedExpirationDates: (Date | null)[] = [];
displayedLimitDeductibles: { limit: string; deductible: string }[] = [];
manualPages: string[] = ['']; // default to one empty page
manualPageCount = 0; // default manual pages
listOFHolderDetails:any =[];
apiTrucks: any[] = [];          // From getAllTrucksParallel()
holderTrucks: any[] = [];       // From getHolderDetails()
clickedAfterSelection = false;

showEndrosement = false;
selectedPolicy: any = null;
accountNotes:any[]=[];
 constructor(@Inject(MAT_DIALOG_DATA) public data:any,private http:AllApiService,private ngZone: NgZone,private router:Router,private toastr: ToastrService,private cdr: ChangeDetectorRef  ,private httpClient: HttpClient ,public dialog: MatDialog,){}


ngOnInit(): void {
     let data = this.data ;
    
     this.AccountID = data.AccountId;
     this.holderId = data.holderId;
    
     this.holderDetails = data.holderDetails


     this.formattedProducer = this.formatProducerAddress(this.producer);
     this.getAllPolciyBaseOfAccountId();
     this.changePolicyType();
 
     this.getRemakrsOfHolder();
    
     

   
 
  }
     getRemakrsOfHolder(){
      this.http.getAllDataId(ApiUrl.getHlderReamkrs,this.AccountID).subscribe(
        data=>{
          let respone = JSON.stringify(data)
          let obj  = JSON.parse(respone)
          this.accountNotes= obj.accountNotes ;
        }
      )

  }
    



 formatProducerAddress(producer: string): string {
  const regex = /^(.*?)(\d{1,5}\s.+?\s)([A-Za-z\s]+ [A-Z]{2} \d{5})$/;

  const match = producer.match(regex);

  if (match) {
    const [, name, street, cityStateZip] = match;
    return `${name.trim()}\n${street.trim()}\n${cityStateZip.trim()}`;
  }

  return producer; // fallback if pattern doesn't match
}




showHideIndrosement(){
  this.showEndrosement = true
  
   this.resetVehicleSelection()
    
}
showPoclicy(){
  this.showEndrosement = false

   this.resetVehicleSelection()
     
}

policyDisplayList: any[] = [];

changePolicyType() {
  this.http.getAllDataId(
    ApiUrl.getAllPolicyByAccountId,
    this.AccountID
  ).subscribe({
    next: (response: any) => {

      console.log('API RESPONSE:', response);

      this.listOfPolicy = response?.childPolicys || [];

      console.log('POLICY LIST:', this.listOfPolicy);
      console.log('FIRST POLICY:', this.listOfPolicy[0]?.lineName);

    },
    error: (error: any) => {
      console.error('Policy API Error:', error);
    }
  });
}







getInsurerLabel(index: number): string {
  return String.fromCharCode(65 + index); // A = 65
}


 getAllPolciyBaseOfAccountId(){
   
    this.http.getPolicyDetailsByAccountIdId(ApiUrl.getPolicyDetailsBaseOfAccountId,this.AccountID).pipe( timeout(35000), // Set the timeout to 45 seconds
        catchError(error => {
          if (error.name === 'TimeoutError') {
            alert('Internet is slow, please wait or check your connection.');
          } else {
            this.toastr.error('Something went wrong, please try again.', '', { timeOut: 3000 });
          }
          return throwError(() => error); // Ensure further error handling if necessary
        })).subscribe(
      data=>{
        this.showSpiner = false
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.ListOfChildPolicy = obj.accounts;
        this.ListOfaccountDetails = obj.childPolicy;
        this.trailerInterChange = obj.trailerInterChange || [];

console.log('ListOfaccountDetails InterChange:', this.ListOfaccountDetails);
        this.issueDetails = this.ListOfaccountDetails.map((p: any) => p.issueDetail);

      // Ensure exactly 7 rows always — fill missing with nulls
      this.sevenRows = Array.from({ length: 7 }, (_, i) => i);
      while (this.issueDetails.length < 7) {
        this.issueDetails.push(null); // pad with nulls
      }
this.alPolicies = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'AL'
);

this.pdPolicies = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'APD'
);

this.mtcPolicies = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'MTC'
);
this.glPolicy = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'GL'
);
this.contCargo = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'CONT.CARGO'
);
this.contLIABILITY = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'CONT.LIABILITY'
);
this.XS = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'XS'
);
this.contingentXS = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'CONT.XS'
);
this.nonTruckLiabilty = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'NTL'
);
this.Umbrella = this.ListOfaccountDetails.filter(
  (item: any) => item.child_Policy?.description === 'UMBRELLA'
);



console.log('GL POLICY FULL:', this.glPolicy);

console.log(
  'CHILD POLICIES:',
  this.glPolicy?.[0]?.child_Policy
);

console.log(
  'CHILD POLICY NAME:',
  this.glPolicy?.[0]?.child_Policy?.childPolicyName
);

console.log('AL Policies:', this.alPolicies);
console.log('PD Policies:', this.pdPolicies);
console.log('MTC Policies:', this.mtcPolicies);

// Example: To access ClientSummData for AL policies only
 this.assignLabels();
this.initFixedRows(); // 👈 Add this
this.buildDisplayedPolicies();
this.buildDisplayedEffectiveDates();
this.buildDisplayedPolicyNames();
this.buildDisplayedExpirationDates()
this.buildDisplayedLimitDeductibles();
console.log('GL POLICY DATA:', this.glPolicy);
console.log('GL POLICY LENGTH:', this.glPolicy.length);
console.log('TOP LABELS:', this.topLabeledPolicies);
console.log('GL LABEL:', this.getLabelByType('glPolicy'));
      }

    )   
  }
  buildDisplayedPolicies(): void {
  const allPolicies = [
    { key: 'Motor Truck Cargo', data: this.mtcPolicies, match: (p:any )=> p?.child_Policy?.description === 'MTC' },
    { key: 'Physical Damage', data: this.pdPolicies, match: (p:any ) => p?.child_Policy?.description === 'APD' || p?.child_Policy?.childPolicyName === 'PD' },
    { key: 'Contingent Cargo', data: this.contCargo, match: (p:any ) => p?.child_Policy?.description === 'CONT.CARGO' },
    { key: 'Contingent Liability', data: this.contLIABILITY, match:(p:any ) => p?.child_Policy?.description === 'CONT.LIABILITY' },
    { key: 'Contingent Excess Liability', data: this.contingentXS, match: (p:any ) => p?.child_Policy?.description === 'CONT.XS' },
    { key: 'Non Trucking Liability', data: this.nonTruckLiabilty, match: (p:any ) => p?.child_Policy?.description === 'NTL' }
  ];

  const filled = allPolicies.filter(p => p.data?.length > 0 && p.match(p.data[0]));
  const empty = allPolicies.filter(p => !(p.data?.length > 0 && p.match(p.data[0])));

  // Merge: filled first, then empty
  this.displayedPolicies = [...filled.map(p => ({ label: p.key })), ...empty.map(p => ({ label: '' }))];
  console.log('DISPLAYED POLICIES:', this.displayedPolicies);
}

  buildDisplayedEffectiveDates(): void {
  const policies = [
    ...this.mtcPolicies,
    ...this.pdPolicies,
    ...this.contCargo,
    ...this.contLIABILITY,
    ...this.contingentXS,
    ...this.nonTruckLiabilty
  ];

  // Extract up to 6 formatted dates
  const dates: (string | null)[] = policies
    .map(p => {
      const eff = p?.child_Policy?.effective;
      if (eff) {
        const d = new Date(eff);
        // Format manually as MM/dd/yyyy
        const formatted = `${('0' + (d.getMonth() + 1)).slice(-2)}/${('0' + d.getDate()).slice(-2)}/${d.getFullYear()}`;
        return formatted;
      }
      return null;
    })
    .filter(d => d !== null)
    .slice(0, 6);

  // Ensure 6 rows by padding with null
  while (dates.length < 6) {
    dates.push(null);
  }

  this.displayedEffectiveDates = dates;
}
buildDisplayedPolicyNames(): void {
  const policies = [
    ...this.mtcPolicies,
    ...this.pdPolicies,
    ...this.contCargo,
    ...this.contLIABILITY,
    ...this.contingentXS,
    ...this.nonTruckLiabilty
  ];

  const names: (string | null)[] = policies
    .map(p => p?.child_Policy?.childPolicyName || null)
    .filter(name => name !== null)
    .slice(0, 6);

  while (names.length < 6) {
    names.push(null); // pad to ensure 6 rows
  }

  this.displayedPolicyNames = names;
}
buildDisplayedExpirationDates(): void {
  const policies = [
    ...this.mtcPolicies,
    ...this.pdPolicies,
    ...this.contCargo,
    ...this.contLIABILITY,
    ...this.contingentXS,
    ...this.nonTruckLiabilty
  ];

  const dates: (Date | null)[] = policies
    .map(p => p?.child_Policy?.expiration ?? null)
    .filter(d => d !== null)
    .slice(0, 6);

  while (dates.length < 6) {
    dates.push(null); // pad with empty
  }

  this.displayedExpirationDates = dates;
}

buildDisplayedLimitDeductibles(): void {
  const rows: { limit: string; deductible: string }[] = [];

  // MTC
  this.mtcPolicies.forEach((p:any) => {
    if (p?.child_Policy?.description === 'MTC') {
      rows.push({
        limit: p?.clientSummData?.[0]?.mtc || '',
        deductible: p?.clientSummData?.[0]?.mtC_Deductible || ''
      });
    }
  });

  // PD
  this.pdPolicies.forEach((p:any) => {
    if (p?.child_Policy?.description === 'APD' || p?.child_Policy?.childPolicyName === 'PD') {
      rows.push({
        limit: p?.clientSummData?.[0]?.physicalDamage || '',
        deductible: p?.clientSummData?.[0]?.phyDamage_Deductible || ''
      });
    }
  });

  // CONT.CARGO
  this.contCargo.forEach((p:any) => {
    if (p?.child_Policy?.description === 'CONT.CARGO') {
      rows.push({
        limit: p?.clientSummData?.[0]?.contingent_CargoLimit || '',
        deductible: p?.clientSummData?.[0]?.contingent_Deductible || ''
      });
    }
  });

  // CONT.LIABILITY
  this.contLIABILITY.forEach((p:any) => {
    if (p?.child_Policy?.description === 'CONT.LIABILITY') {
      rows.push({
        limit: p?.clientSummData?.[0]?.contingentLiability_Limit || '',
        deductible: p?.clientSummData?.[0]?.contingentLiability_Deductible || ''
      });
    }
  });

  // CONT.XS
  this.contingentXS.forEach((p:any) => {
    if (p?.child_Policy?.Description === 'CONT.XS') {
      rows.push({
        limit: p?.clientSummData?.[0]?.contingent_XS_Limit || '',
        deductible: p?.clientSummData?.[0]?.contingent_XS_Deductible || ''
      });
    }
  });

  // NTL
  this.nonTruckLiabilty.forEach((p:any) => {
    if (p?.child_Policy?.description === 'NTL') {
      rows.push({
        limit: p?.clientSummData?.[0]?.nonTrucking_Limit || '',
        deductible: p?.clientSummData?.[0]?.nonTrucking_Deductible || ''
      });
    }
  });

  // Ensure always 6 rows
  while (rows.length < 6) {
    rows.push({ limit: '', deductible: '' });
  }

  this.displayedLimitDeductibles = rows.slice(0, 6);
}


  getFixedPolicies(policies: any[], size = 4): any[] {
  const fixed = [...policies];
  while (fixed.length < size) {
    fixed.push({}); // push empty objects to fill space
  }
  return fixed;
}

assignLabels() {
  
  const topPolicies = [
    {
      exists: this.glPolicy.length > 0,
      name: 'General Liability',
      type: 'glPolicy',
      data: this.glPolicy
    },
    {
      exists: this.alPolicies.length > 0,
      name: 'Auto Liability',
      type: 'alPolicies',
      data: this.alPolicies
    },
    {
      exists: this.Umbrella.length > 0 || this.XS.length > 0,
      name: 'Umbrella / XS',
      type: 'umbrellaXS',
      data: [...this.Umbrella, ...this.XS]
    }
  ];

  const bottomPolicies = [
    {
      exists: this.mtcPolicies.length > 0,
      name: 'Motor Truck Cargo',
      type: 'mtcPolicies',
      data: this.mtcPolicies
    },
    {
      exists: this.pdPolicies.length > 0,
      name: 'Physical Damage',
      type: 'pdPolicies',
      data: this.pdPolicies
    },
    {
      exists: this.contCargo.length > 0,
      name: 'Contingent Cargo',
      type: 'contCargo',
      data: this.contCargo
    },
    {
      exists: this.contLIABILITY.length > 0,
      name: 'Contingent Liability',
      type: 'contLIABILITY',
      data: this.contLIABILITY
    },
    {
      exists: this.contingentXS.length > 0,
      name: 'Contingent Excess Liability',
      type: 'contingentXS',
      data: this.contingentXS
    },
    {
      exists: this.nonTruckLiabilty.length > 0,
      name: 'Non Trucking Liability',
      type: 'nonTruckLiabilty',
      data: this.nonTruckLiabilty
    }
  ];

  const topAvailable = topPolicies.filter(p => p.exists);
  const bottomAvailable = bottomPolicies.filter(p => p.exists);

  this.topLabeledPolicies = topAvailable.map((policy, index) => ({
    label: String.fromCharCode(65 + index),
    name: policy.name,
    type: policy.type
  }));

  this.bottomLabeledPolicies = bottomAvailable.map((policy, index) => ({
    label: String.fromCharCode(65 + index + this.topLabeledPolicies.length),
    name: policy.name,
    type: policy.type
  }));

  const allAvailable = [...topAvailable, ...bottomAvailable];

  this.allLabeledPolicies = allAvailable.map((policy, index) => ({
    label: String.fromCharCode(65 + index),
    name: policy.name,
    type: policy.type,
    issuingCompanyName: policy.data[0]?.issueDetail?.issuingCompanyName || '',
    naic: policy.data[0]?.issueDetail?.naic || ''
  }));
  
   console.log('FINAL TOP LABELS:', this.topLabeledPolicies);
  console.log('FINAL BOTTOM LABELS:', this.bottomLabeledPolicies);
}

getLabelByType(type: string): string {
 
  const foundTop = this.topLabeledPolicies.find(p => p.type === type);
  if (foundTop) return foundTop.label;

  const foundBottom = this.bottomLabeledPolicies.find(p => p.type === type);
  return foundBottom ? foundBottom.label : '';
  
}

onPolicyLabelChange(event: Event, policy: { label: string; name: string; type: string }) {
  const input = event.target as HTMLInputElement;
  // take first character, uppercase it
  policy.label = input.value.toUpperCase().slice(0, 1);
}

get paddedBottomLabeledPolicies() {
  const padded = [...this.bottomLabeledPolicies];
  while (padded.length < 6) {
    padded.push({ label: '', name: '', type: '' }); // ✅ provide all required properties
  }
  return padded.slice(0, 6);
}

originalLabel(policy: { label: string; name: string; type: string }): string {
  return policy.label;
}

trackByIndex(index: number, item: any): number {
    return index;
  }

  /** Capture the user’s keystroke, uppercase it, and write it into bottomLabeledPolicies */
  onPolicyLabelChanges(event: Event, idx: number) {
    const raw = (event.target as HTMLInputElement).value
                    .toUpperCase()
                    .slice(0, 1);
    // If this slot already existed, update it…
    if (idx < this.bottomLabeledPolicies.length) {
      this.bottomLabeledPolicies[idx].label = raw;
    } else {
      // …otherwise insert a new one at that position
      this.bottomLabeledPolicies.splice(idx, 0, {
        label: raw,
        name: '',
        type: ''
      });
    }
  }

  //old  Ammy///
// get mtcPoliciesText(): string {
//   if (!this.mtcPolicies) return '';

//   // Filter policies with Description 'MTC'
//   const filtered = this.mtcPolicies.filter(
//     (p:any) => p?.ChildPolicies?.Description === 'MTC'
//   );

//   // Map to string lines: MTC and MTC_Deductible fields
//   return filtered.map((p:any) => {
//     const mtc = p?.ClientSummData?.[0]?.MTC || '';
//     const deductible = p?.ClientSummData?.[0]?.MTC_Refer_Breakdown || '';
//     return ` Refer Breakdown: ${deductible}`;
//   }).join('\n'); // Join with new lines for textarea
// }
formatCurrency(value: any): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const str = String(value).trim();

  // Already has $ → just return it
  if (str.includes('$')) {
    return str;
  }

  // Remove existing commas before converting
  const numberValue = Number(str.replace(/,/g, ''));

  if (isNaN(numberValue)) {
    return str;
  }

  return `$${numberValue.toLocaleString('en-US')}`;
}
trailerInterChange: any[] = [];
get mtcPoliciesText(): string {
  const lines: string[] = [];

  const filtered = this.mtcPolicies.filter(
    (p: any) => p?.child_Policy?.description === 'MTC'
  );

  filtered.forEach((p: any) => {
    const mtcLimit = p?.clientSummData?.[0]?.mtc || '';
    const deductible = p?.clientSummData?.[0]?.mtC_Deductible || '';
    const referBreakdown = p?.clientSummData?.[0]?.mtC_Refer_Breakdown || '';

    // if (mtcLimit) {
    //   lines.push(`Cargo Limit: ${mtcLimit}`);
    // }

    // if (deductible) {
    //   lines.push(`Deductible: ${deductible}`);
    // }

    if (referBreakdown) {
      lines.push(`Refer Breakdown: ${referBreakdown}`);
    }
  });

  
this.trailerInterChange.forEach((t: any) => {

  const trailerLimit = this.formatCurrency(t.trailer_limit);
  const trailerDeductible = this.formatCurrency(
    t.trailer_Interchange_Deductible
  );

 if (trailerLimit || trailerDeductible) {
  lines.push(
    `Trailer Interchange: ${trailerLimit}` +
    (trailerDeductible
      ? ` with Deductible: ${trailerDeductible}`
      : '')
  );
}

});
  return lines.join('\n');
}

// get fixedRows() {
//    const rowsCount = 7;
//   const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
//   return Array.from({ length: rowsCount }, (_, i) => {
//     const policy = this.allLabeledPolicies[i] || { issuingCompanyName: '', naic: '' };
//     return {
//       label: alphabet[i],  // A, B, C, ...
//       issuingCompanyName: policy.issuingCompanyName,
//       naic: policy.naic
//     };
//   });
// }
 
// initFixedRows() {
//   const rowsCount = 7;
//   const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
//   this.fixedRows = Array.from({ length: rowsCount }, (_, i) => {
//     const policy = this.allLabeledPolicies[i] || { issuingCompanyName: '', naic: '' };
//     console.log('asd',policy)
//     return {
//       label: alphabet[i],
//       issuingCompanyName: policy.issuingCompanyName,
//       naic: policy.naic
//     };
//   });
// }


initFixedRows(): void {
  const alphabet = 'ABCDEFG';

  this.fixedRows = Array.from({ length: 7 }, (_, i) => {
    const policy = this.allLabeledPolicies?.[i] || {};

    return {
      label: alphabet[i],
      issuingCompanyName: policy.issuingCompanyName || '',
      naic: policy.naic || ''
    };
  });

  console.log('FINAL DATA:', this.fixedRows);
}

getInsurer(index: number): any {
  return this.fixedRows?.[index] || {
    label: String.fromCharCode(65 + index),
    issuingCompanyName: '',
    naic: ''
  };
}

///Vehicle ///
 togglePolicySelection(data: any): void {
   
    const { markedPolicyID, childPolicyID } = data;
    
    const index = this.idPairs.findIndex(pair =>
      pair.markedPolicyID === markedPolicyID && pair.childPolicyID === childPolicyID
    );

    if (index > -1) {
      this.idPairs.splice(index, 1); // Deselect
    } else {
      this.idPairs.push({ markedPolicyID, childPolicyID }); // Select

     
    }
  }


  isSelected(data: any): boolean {
    return this.idPairs.some(
      pair => pair.markedPolicyID === data.markedPolicyID && pair.childPolicyID === data.childPolicyID
    );
  }



resetEndorsementVehicles(): void {
  this.useEndorsementVehicles = false;
  this.listOfAllVehicle = [];
  this.apiTrucks = [];
  this.trucks = [];
}

listOfEndorsements: any[] = [];
loadedPolicies = new Set<string>();

getAllEndroesemnt(data: any): void {

  const key = `${data.markedPolicyID}_${data.childPolicyID}`;

  // Skip if this policy has already been loaded
  if (this.loadedPolicies.has(key)) {
    return;
  }

  this.loadedPolicies.add(key);

  this.http.getAllDataByTwoId(
    ApiUrl.getAllEndrosementByPolicyId,
    data.markedPolicyID,
    data.childPolicyID
  ).subscribe((res: any) => {

    const endorsements = (res?.endorsements || []).map((e: any) => ({
      ...e,
      MarkedPolicyID: data.markedPolicyID,
      ChildPolicyID: data.childPolicyID
    }));

    this.listOfEndorsements.push(...endorsements);

    console.log(this.listOfEndorsements);
  });
}



listOfAllVehicle: any[] = [];
useEndorsementVehicles = false;
vehicleMap: { [key: string]: any[] } = {};
getVehicle(data: any) {

  const key = `${data.markedPolicyID}_${data.childPolicyID}_${data.endorsementID}`;

  this.http.getAllDataByTwoId(
    ApiUrl.submitChangeRequestForDriverAndVehicle,
    data.accountID,
    data.endorsementID
  ).subscribe((res: any) => {

    // Store vehicles for this endorsement
    this.vehicleMap[key] = res?.vehicles || [];

    // Merge all selected endorsement vehicles
    this.listOfAllVehicle = Object.values(this.vehicleMap).flat();

    this.apiTrucks = this.hideTrailers
      ? this.listOfAllVehicle.filter(v => (v?.BodyType || '').toLowerCase() !== 'trailer')
      : [...this.listOfAllVehicle];

    this.mergeAndDisplayTrucks();

    console.log(this.listOfAllVehicle);
  });
}


// getAllTrucksParallel(): void {
//    this.clickedAfterSelection = true;
//   if (this.idPairs.length === 0) {
//     alert('Please select at least one policy.');
//     return;
//   }

//   this.showSpiner = true;
//   this.trucks = [];

//   const requests = this.idPairs.map(pair => {
//     const url = `https://aiainfo.in/api/Vehicle/GetVehicleByChildandMarkedPolicyID/${pair.MarkedPolicyID}/${pair.ChildPolicyID}`;
//     return this.httpClient.get<any>(url).pipe(
//       catchError(error => {
//         console.error(`Error for policy ${pair.MarkedPolicyID}/${pair.ChildPolicyID}:`, error);
//         return of({ Vehicles: [] });
//       })
//     );
//   });

//   forkJoin(requests).subscribe((responses: any[]) => {
//     const allVehicles = responses.flatMap(res =>
//       Array.isArray(res.Vehicles) ? res.Vehicles : []
//     );

//     this.apiTrucks = this.hideTrailers
//       ? allVehicles.filter(v => (v?.BodyType || '').toLowerCase() !== 'trailer')
//       : allVehicles;

//     console.log('Fetched trucks (from API):', this.apiTrucks.length);

//     this.mergeAndDisplayTrucks(); 
//     this.showSpiner = false;

//     if (this.apiTrucks.length === 0) {
//       alert('No vehicles found.');
//     }
//   });


// }

getAllTrucksParallel(): void {
  this.clickedAfterSelection = true;

  if (this.idPairs.length === 0) {
    alert('Please select at least one policy.');
    return;
  }

  this.showSpiner = true;
  this.trucks = [];

  // If endorsement vehicles are already loaded
  if (this.useEndorsementVehicles && this.listOfAllVehicle.length > 0) {

    this.apiTrucks = this.hideTrailers
      ? this.listOfAllVehicle.filter(
          v => (v?.bodyType || v?.BodyType || '').toLowerCase() !== 'trailer'
        )
      : [...this.listOfAllVehicle];

    this.mergeAndDisplayTrucks();
    this.showSpiner = false;
    return;
  }

  const requests = this.idPairs.map(pair => {
    const url = `https://aiainfo.in/api/Vehicle/GetVehicleByChildandMarkedPolicyID/${pair.markedPolicyID}/${pair.childPolicyID}`;

    return this.httpClient.get<any>(url).pipe(
      catchError(error => {
        console.error(
          `Error for policy ${pair.markedPolicyID}/${pair.childPolicyID}:`,
          error
        );

        return of({ vehicles: [] });
      })
    );
  });

  forkJoin(requests).subscribe({
    next: (responses: any[]) => {

      // API response property is lowercase: vehicles
      const allVehicles = responses.flatMap(res =>
        Array.isArray(res?.vehicles) ? res.vehicles : []
      );

      this.apiTrucks = this.hideTrailers
        ? allVehicles.filter(
            v => (v?.bodyType || v?.BodyType || '').toLowerCase() !== 'trailer'
          )
        : allVehicles;

      console.log('Fetched trucks:', this.apiTrucks.length);
      console.log('Vehicle data:', this.apiTrucks);

      this.mergeAndDisplayTrucks();
      this.showSpiner = false;

      if (this.apiTrucks.length === 0) {
        alert('No vehicles found.');
      }
    },
    error: error => {
      console.error('Vehicle API error:', error);
      this.apiTrucks = [];
      this.showSpiner = false;
    }
  });
}
getHolderDetails() {
  this.http.getAllDataId(ApiUrl.getFakeVehicleByHolderId, this.holderId).pipe(
    timeout(35000),
    catchError(error => {
      if (error.name === 'TimeoutError') {
        alert('Internet is slow, please wait or check your connection.');
      } else {
        this.toastr.error('Something went wrong, please try again.', '', { timeOut: 3000 });
      }
      return throwError(() => error);
    })
  ).subscribe(data => {
    this.showSpiner = false;
    const obj = JSON.parse(JSON.stringify(data));
    this.holderTrucks = obj.holding_Vehicles || [];

    console.log('Fetched trucks (from Holder):', this.holderTrucks.length);

    this.mergeAndDisplayTrucks(); // ✅ Final merge here
  });
}

mergeAndDisplayTrucks(): void {
  console.log('API Trucks:', this.apiTrucks.length);
  console.log('Holder Trucks:', this.holderTrucks.length);

  const combined = [...this.apiTrucks, ...this.holderTrucks];

  const uniqueTrucks = Array.from(
    new Map(
      combined.map(t => {
        // Normalize VIN + fallback
        const cleanVin = (t.vin || '').trim().toUpperCase() || 'NOVIN';
        const cleanType = (t.type || t.bodyType || '').trim().toUpperCase() || 'NOTYPE';
        const cleanId = t.id || t.vehicleID || 'NOID';
        const key = `${cleanVin}_${cleanType}_${cleanId}`;

        console.log('Vehicle Key:', key);
        return [key, t];
      })
    ).values()
  );

 

  this.trucks = uniqueTrucks.map(v => ({
  ...v,
  selected: true // default show all
  
}));

  console.log(`✅ Final truck count after deduplication: ${this.trucks.length}`);

  this.applyTruckFilter(); // Optional trailer filter
}

getSelectedVehicles(page: any[]) {
  return page.filter(v => v.selected);
}

applyTruckFilter(): void {
  const filtered = this.hideTrailers
    ? this.trucks.filter(t => (t?.BodyType || t?.Type || '').toLowerCase() !== 'trailer')
    : this.trucks;

  this.trucks = filtered;
  this.splitTrucksIntoPages(); 
  this.cdr.detectChanges(); 
}

toggleVehicle(vehicle: any) {
  vehicle.selected = !vehicle.selected;

  // Refresh pages if needed
  this.splitTrucksIntoPages();
}

onHideTrailerToggle(): void {
  this.applyTruckFilter(); // Just re-filter for display
}




// splitTrucksIntoPages(): void {
//   const chunkSize = 50;
//   this.pagedTrucks = [];

//   for (let i = 0; i < this.trucks.length; i += chunkSize) {
//     const chunk = this.trucks.slice(i, i + chunkSize);
//     console.log(`Page ${this.pagedTrucks.length + 1} chunk:`, chunk);
//     this.pagedTrucks.push(chunk);
//       // ✅ Filter out empty pages (to avoid blank PDF pages)
//   this.pagedTrucks = this.pagedTrucks.filter(page => page.length > 0);

//   // ✅ Force Angular to update the view
//   this.cdr.detectChanges();
//   console.log('Final pagedTrucks count:', this.pagedTrucks.length);
//   }
// }

splitTrucksIntoPages(): void {
  const chunkSize = 50;

  // Click karke hataye gaye vehicles ko page count mein na lein
  const selectedTrucks = this.trucks.filter(
    truck => truck.selected
  );

  this.pagedTrucks = [];

  for (let i = 0; i < selectedTrucks.length; i += chunkSize) {
    this.pagedTrucks.push(
      selectedTrucks.slice(i, i + chunkSize)
    );
  }

  this.cdr.detectChanges();

  console.log(
    'Selected vehicles:',
    selectedTrucks.length,
    'Pages:',
    this.pagedTrucks.length
  );
}





get emptyManualPages(): any[] {
    return Array(this.manualPageCount).fill(0);
  }


  manualText: string = '';


onManualInput(event: Event): void {
  const inputElement = event.target as HTMLElement;
  const fullText = inputElement.innerText || '';

  const linesPerPage = 50;

  // Create a hidden mirror for visual line calculation
  const mirror = document.createElement('div');
  mirror.style.position = 'absolute';
  mirror.style.visibility = 'hidden';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.wordBreak = 'break-word';
  mirror.style.font = '16px monospace';
  mirror.style.lineHeight = '20px';
  mirror.style.width = '800px'; // match the width of .manual-note-box
  mirror.style.padding = '10px';
  mirror.style.boxSizing = 'border-box';
  document.body.appendChild(mirror);

  const words = fullText.trim().split(/\s+/);
  let currentPage = '';
  let buffer = '';
  const pages: string[] = [];

  for (let word of words) {
    const test = buffer + word + ' ';
    mirror.innerText = test;

    const lineHeight = 20;
    const lines = Math.floor(mirror.offsetHeight / lineHeight);

    if (lines > linesPerPage) {
      pages.push(currentPage.trim());
      buffer = word + ' ';
    } else {
      buffer = test;
    }

    currentPage = buffer;
  }

  if (currentPage.trim()) {
    pages.push(currentPage.trim());
  }

  document.body.removeChild(mirror);
  this.manualPages = pages;
}



  resetVehicleSelection(): void {
 this.clickedAfterSelection = false;
  this.idPairs = [];               // ⛔️ Unselect all policies
  this.trucks = [];                // ⛔️ Clear trucks data
  this.pagedTrucks = [];           // ⛔️ Also clear paginated trucks
  this.hideTrailers = false;       // ⛔️ Uncheck the checkbox
  this.manualText = '';            // ⛔️ Clear manual entry (if any)
  this.manualPages = [];
  this.holderTrucks = []; 

  // ✅ Optional: force UI update
  this.cdr.detectChanges();
}


}
