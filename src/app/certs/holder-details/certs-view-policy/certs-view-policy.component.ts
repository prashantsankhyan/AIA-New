import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ApiUrl } from '../../../_core/apiUrl';
import { AllApiService } from '../../../_service/all-api.service';

import { ViewRemkarsPolicyIdComponent } from '../../../policy/view-remkars-policy-id/view-remkars-policy-id.component';
import { ViewRemakrsAccoutBaseComponent } from '../view-remakrs-accout-base/view-remakrs-accout-base.component';
import { CertsViewTruckDriverComponent } from '../certs-view-truck-driver/certs-view-truck-driver.component';
import { CabCardComponent } from '../cab-card/cab-card.component';
import { ListOfAllDriverTruckAndAnotherComponent } from '../../../policy/list-of-all-driver-truck-and-another/list-of-all-driver-truck-and-another.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-certs-view-policy',
  standalone: true,
    imports: [CommonModule,MaterialModule,SpinnerComponent],
  templateUrl: './certs-view-policy.component.html',
  styleUrl: './certs-view-policy.component.scss'
})
export class CertsViewPolicyComponent {
 showSpiner = true;
  ChildPolicyID:any;
  listOfPolicy:any =[];
  locationData:any;
  AccountID:any;
   showTaleIfempity = false;
  showTableIfDataHave = false;
  showEndrosementList = true;
  listOfEmpity:any;
  MarkedPolicyID:any;
  listOfExpirePolicy:any;
  repostingTypeMap: { [key: number]: string } = {};
    constructor(  private http: AllApiService,
  public dialog: MatDialog,
  private dialogRef: MatDialogRef<CertsViewPolicyComponent>) { 
      this.http.listen().subscribe((m:any)=>{
        console.log(m)
        this.getPolicyByAccountId()
      })
    }
    ngOnInit(): void {
     
      this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
     
      this.getPolicyByAccountId();
      this.getAllExpirePolicyListByAccontId()
    
  
  
  
   }
    viewRemkarsByChiledPolciy(data:any){
      this.dialog.open(ViewRemkarsPolicyIdComponent ,{
        width: '880px',
        height:'700px',
       data: {ChildPolicyID:data.childPolicyID,}
      });
      
    }

      viewAccountBane(data:any){
      this.dialog.open(ViewRemakrsAccoutBaseComponent ,{
        width: '880px',
        height:'700px',
       data: {AccountID:data.accountID,}
      });
      
    }

 getRepoting(data: any): void {
  const childPolicyID = data?.childPolicyID;

  if (!childPolicyID) return;

  // Already fetched, don't call API again
  if (this.repostingTypeMap[childPolicyID] !== undefined) return;

  this.repostingTypeMap[childPolicyID] = '';

  this.http.getAllDataId(ApiUrl.getPolicyStatus, childPolicyID)
    .subscribe({
      next: (response: any) => {
        const obj = typeof response === 'string'
          ? JSON.parse(response)
          : response;

        const repostingData = obj?.reposting?.[0];

        this.repostingTypeMap[childPolicyID] =
          repostingData?.repostingType || '';

        console.log('Reposting Type:', this.repostingTypeMap[childPolicyID]);
      },
      error: (error: any) => {
        console.error('Policy status API error:', error);
        delete this.repostingTypeMap[childPolicyID];
      }
    });
} 
   getPolicyByAccountId(){
  this.http.getAllDataId(ApiUrl.getAllPolicyByAccountId,this.AccountID).subscribe(
    data=>{
      this.showSpiner = false
      let response = JSON.stringify(data)
      var obj  = JSON.parse(response)
      let length = obj.childPolicys.length
      if(length == '0'){
        this.listOfEmpity = ' No data Found'
        this.showTaleIfempity = true;
       
      }else{
        this.showTableIfDataHave = true
        this.listOfPolicy = obj.childPolicys ;
       
      }


    }
  )   
}



  getAllExpirePolicyListByAccontId(){
    this.http.getAllDataId(ApiUrl.getAllExpirePolicyByAccountId,this.AccountID).subscribe(
      data=>{
        this.showSpiner = false
        let respone = JSON.stringify(data)
        let obj  = JSON.parse(respone)
        this.listOfExpirePolicy= obj.childPolicys ;
        
        
      }
    )
  }



// listOfDriverTruckData(data:any) {
  
//   this.MarkedPolicyID = data.MarkedPolicyID
 
//   const dialogRef = this.dialog.open(CertsViewTruckDriverComponent, {
//     width: '1400px',
//     height: '700px',
//     data: {MarkedPolicyID:this.MarkedPolicyID,ChildPolicyID:data.ChildPolicyID},
    
//   });
// }

listOfDriverTruckData(data:any) {
  
  this.MarkedPolicyID = data.markedPolicyID
 
  const dialogRef = this.dialog.open(ListOfAllDriverTruckAndAnotherComponent, {
    width: '1400px',
    height: '700px',
    data: {MarkedPolicyID:this.MarkedPolicyID,ChildPolicyID:data.childPolicyID},
    
  });
}



cabCard(data:any) {
  
  this.MarkedPolicyID = data.markedPolicyID
 
  const dialogRef = this.dialog.open(CabCardComponent, {
    width: '800px',
    height: '700px',
    data: {MarkedPolicyID:this.MarkedPolicyID,ChildPolicyID:data.childPolicyID},
    
  });

}

closePopup(): void {
  this.dialogRef.close();
}

}
