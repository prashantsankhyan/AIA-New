import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NgxPrintModule } from 'ngx-print';
import { AllApiService } from '../../../_service/all-api.service';
import { Router } from '@angular/router';
import { ApiUrl } from '../../../_core/apiUrl';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-cab-card',
  standalone: true,
  imports: [NgxPrintModule,CommonModule],
  templateUrl: './cab-card.component.html',
  styleUrl: './cab-card.component.scss'
})
export class CabCardComponent {

  MarkedPolicyID: any;
  ChildPolicyID: any;
  AccountID:any;
  LookUpCode:any;

  listOfData: any[] = [];
  carrierData: any = {};
  listOfAccount:any ={};
  vehicleDetail:any[]=[];
  cabCard='Cab Card';
  LoginUserName:any;

  policyData: any = {
    BrokerID: null,
    BrokerName: '',
    ChildPolicyName: '',
    Effective: '',
    Expiration: '',
    IssuingCompany: '',
    IssuingCompanyName: '',
    AccountID: null
  };

  constructor(
    private dialogRef: MatDialogRef<CabCardComponent>,

    @Inject(MAT_DIALOG_DATA)
    public data: any,

    private http: AllApiService,
    private router: Router,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {

    this.MarkedPolicyID = this.data?.MarkedPolicyID;
    this.ChildPolicyID = this.data?.ChildPolicyID;
    this.LoginUserName = sessionStorage.getItem('UserName');

    console.log('MarkedPolicyID:', this.MarkedPolicyID);
    console.log('ChildPolicyID:', this.ChildPolicyID);

    this.getPolicy();
    this.getAllVehicle();
  }

  getPolicy() {

  this.http.getAllDataId(
    ApiUrl.getPolicyByChildPolcyId,
    this.ChildPolicyID
  ).subscribe((data: any) => {

    console.log('Policy API Response:', data);

    if (data?.childPolicys?.length > 0) {

      const policy = data.childPolicys[0];
      this.cabCard = `Cab Card - ${policy.childPolicyName || ''}`;

      this.policyData = {
        BrokerID: policy.brokerID,
        BrokerName: policy.brokerName,

        ChildPolicyName: policy.childPolicyName,
        Effective: policy.effective,
        Expiration: policy.expiration,

        IssuingCompany: policy.issuingCompany,
        IssuingCompanyName: policy.issuingCompanyName,

        AccountID: policy.accountID
      };

      console.log('Policy Data:', policy.accountID);
     console.log('Policy Data:', this.policyData);
      console.log('Child Policy:', this.policyData.ChildPolicyName);
      console.log('Effective:', this.policyData.Effective);
      console.log('Expiration:', this.policyData.Expiration);
      // Call Carrier API after getting IssuingCompany
      this.getCarrierDetial(policy.issuingCompany);
      this.getDataByAccountId(policy.accountID)
    }
  });
}



 getCarrierDetial(issuingCompany: any) {

  console.log('Issuing Company ID:', issuingCompany);

  this.http.getAllDataId(
    ApiUrl.getCarrierById,
    issuingCompany
  ).subscribe((data: any) => {

    console.log('Carrier Response:', data);

    // store carrier data here
    this.carrierData = data?.carrier?.[0] || {};
     console.log('Carrier Response  tt:', this.carrierData);
   
  });
}


getDataByAccountId(accountName: any) {

  console.log('accountName:', accountName);

  this.http.getAllDataId(
    ApiUrl.getAllAccountById,
    accountName
  ).subscribe((data: any) => {

    console.log('Account Response:', data);

    this.listOfAccount = data?.accounts || [];
     this.LookUpCode =
        this.listOfAccount[0].lookUpCode || '';

    if (this.listOfAccount.length > 0) {
      console.log('Account Name:', this.listOfAccount[0].accountName);
    }

  });
}
 vinSearch = '';

// get visibleVehicles(): any[] {
//   const searchedVins = this.vinSearch
//     .split(',')
//     .map(vin => vin.trim().toLowerCase())
//     .filter(vin => vin !== '');

//   if (searchedVins.length === 0) {
//     return this.vehicleDetail;
//   }

//   return this.vehicleDetail.filter(vehicle => {
//     const vehicleVin = String(
//       vehicle.VIN ??
//       vehicle.Vin ??
//       vehicle.VehicleIdentificationNumber ??
//       ''
//     ).trim().toLowerCase();

//     return searchedVins.includes(vehicleVin);
//   });
// }

get visibleVehicles(): any[] {

  const searchedVins = this.vinSearch
    .split(',')
    .map(vin => vin.trim().toLowerCase())
    .filter(vin => vin !== '');

  if (searchedVins.length === 0) {
    return this.vehicleDetail;
  }

  return this.vehicleDetail.filter(vehicle => {

    const vehicleVin = String(
      vehicle.vin ??
      vehicle.vin ??
      vehicle.vehicleIdentificationNumber ??
      ''
    ).trim().toLowerCase();

    // Full VIN OR last 4 digits search
    return searchedVins.some(search => {

      return (
        vehicleVin === search ||
        (
          search.length === 4 &&
          vehicleVin.endsWith(search)
        )
      );

    });

  });
}
onVinSearchChange(event: Event): void {
  this.vinSearch = (event.target as HTMLInputElement).value;
}
     
     
  
   
  



getAllVehicle() {

  this.http.getAllDataByTwoId(
    ApiUrl.getAllClaimVehicle,
    this.MarkedPolicyID,
    this.ChildPolicyID
  ).subscribe((data: any) => {

    console.log('Vehicle Response:', data);

    this.vehicleDetail = data?.vehicles || [];

    console.log('Total Vehicles:', this.vehicleDetail.length);
    console.log('Vehicles:', this.vehicleDetail);

  });

}

  close(): void {
    this.dialogRef.close();
  }
}
