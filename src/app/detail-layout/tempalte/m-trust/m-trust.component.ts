import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormControl, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { NgxPrintModule } from 'ngx-print';
import { TemolateNaveComponent } from '../temolate-nave/temolate-nave.component';

@Component({
  selector: 'app-m-trust',
  standalone: true,
  imports:[CommonModule,MaterialModule,NgxPrintModule,],
  templateUrl: './m-trust.component.html',
  styleUrl: './m-trust.component.scss'
})
export class MTrustComponent {
  showSpiner = true
  accountSummaryForm!: FormGroup;
  AccountID: any;
  ChildPolicyID: any;
  userPermission: any;
  LoginUserName: any;
  AccountSummaryID = '';
  MarkedPolicyID: any;
  submit = false;
  messageSuccess = true;
  alertMessage = '';
  savedData: any;
  listOfData:any =[];
  ownerShip ='100%'
  listOfCommodity:any =[];
  effectiveDate: string = '';
  userName:any;
  accountId:any;
  MarkedPolicyId:any;
  today = new Date();
  constructor(
    private fb: FormBuilder,
    private http: AllApiService,
    private cRouter: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
  ) {}

  ngOnInit() { 
    this.userName = sessionStorage.getItem('UserName')
    
    
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID')
   
    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');
    this.getListOfData()
    // this.getCommodity()
    const currentDate = new Date();

    // Format the date as MM/dd/yyyy
    const formattedDate = this.formatDate(currentDate);

    // Assign the formatted date to the property used in the template
    this.effectiveDate = formattedDate;
    this.makeForm()
   

  }
  makeForm() {

  }
  private formatDate(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Adding 1 because months are zero-based
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();

    return `${month}/${day}/${year}`;
  }
  // getListOfData(){
  //   this.http.getAllDataByThreId(ApiUrl.getDataForAttachSmallAccountFile,this.accountId,this.MarkedPolicyId,this.ChildPolicyID).subscribe(data =>{
  //     this.showSpiner = false
  //     let response = JSON.stringify(data)
  //     let obj  = JSON.parse(response)
  //     this.listOfData = obj
      
  //     console.log(this.listOfData)
      
  //   })
  //   this.getCommodity()
  // }

getListOfData() {
  this.http.getAllDataByThreId(
    ApiUrl.getDataForAttachSmallAccountFile,
    this.accountId,
    this.MarkedPolicyId,
    this.ChildPolicyID
  ).subscribe({
    next: (data: any) => {

      // Complete bulk API response
      this.listOfData = data ?? {};

      // Bulk arrays
      this.listOfData.lossRunSummaray ??= [];
      this.listOfData.autoLiability ??= [];
      this.listOfData.autoPhysicalDamage ??= [];
      this.listOfData.moterTruckCargo ??= [];
      this.listOfData.clientSummary ??= [];

      // Client summary nested bulk arrays
      this.listOfData.clientSummary.forEach((item: any) => {
        item.commodity ??= [];
        item.coverage ??= [];
        item.liabilities ??= [];
        item.motorTruckCargo ??= [];
        item.personnel ??= [];
        item.physicalDamage ??= [];
      });

      console.log('Complete API Data:', this.listOfData);

      this.showSpiner = false;
    },
    error: (error) => {
      console.error(error);
      this.showSpiner = false;
    }
  });

  this.getCommodity();
}

getCommodity() {
  this.http.getAllDataByTwoId(
    ApiUrl.GetAllCommodityByChildandMarkedPolicyID,
    this.MarkedPolicyId,
    this.ChildPolicyID
  ).subscribe({
    next: (data: any) => {

      console.log('Complete Commodity API Response:', data);
      console.log('Commodity property:', data?.commodity);
      console.log('Commodity uppercase:', data?.Commodity);

      this.listOfCommodity =
        Array.isArray(data?.commodity) ? data.commodity :
        Array.isArray(data?.Commodity) ? data.Commodity :
        [];

      console.log('Final Commodity List:', this.listOfCommodity);
    },
    error: (error) => {
      console.error('Commodity API Error:', error);
      this.listOfCommodity = [];
    }
  });
}
getCompanySuffix(accountName: string): string {
  if (!accountName) return 'IND';

  const lower = accountName.trim().toLowerCase();

  if (lower.endsWith('llc')) return 'LLC';
  if (lower.endsWith('inc')) return 'INC';

  return 'IND';
}
}
