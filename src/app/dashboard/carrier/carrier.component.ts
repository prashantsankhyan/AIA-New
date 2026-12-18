import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { AllApiService } from '../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { AddEditMarketdComponent } from '../../marketed/add-edit-marketd/add-edit-marketd.component';
import { DeleteSaleTeamNoteComponent } from '../delete-sale-team-note/delete-sale-team-note.component';
import { DeleteSaleProspectiveAccountComponent } from '../delete-sale-prospective-account/delete-sale-prospective-account.component';
import { DeleteSaleClientAccountComponent } from '../delete-sale-client-account/delete-sale-client-account.component';
import { AddEditTransactionComponent } from '../../transaction/add-edit-transaction/add-edit-transaction.component';
import { AddEditClaimComponent } from '../../claim/add-edit-claim/add-edit-claim.component';
import { SearchFilterPipe } from '../search-filter.pipe';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AddEditCarrierComponent } from './add-edit-carrier/add-edit-carrier.component';
import { DeleteCarrierComponent } from './delete-carrier/delete-carrier.component';

@Component({
  selector: 'app-carrier',
  standalone: true,
  imports: [
  CommonModule,
  MaterialModule,
  ReactiveFormsModule,
  FormsModule,
  SpinnerComponent,
  SearchFilterPipe
],
  templateUrl: './carrier.component.html',
  styleUrl: './carrier.component.scss'
})
export class CarrierComponent {
  showSpiner = true;
  listOfCarrier:any =[];
  searchText: string = '';


  constructor( private http:AllApiService,private router:Router, private route: ActivatedRoute,public dialog: MatDialog,private cdr: ChangeDetectorRef){
    this.http.listen().subscribe((m:any)=>{
      console.log(m)
      this.getListOfCarrier()
    })
  }


  ngOnInit(){

    this.getListOfCarrier()
    localStorage.removeItem('CarrierName');
   
  }

getListOfCarrier() {
  this.http.getAllData(ApiUrl.getAllCarrier).subscribe(
    (data: any) => {

      this.showSpiner = false;

      const obj = typeof data === 'string'
        ? JSON.parse(data)
        : data;

      this.listOfCarrier = obj?.carrier || [];

      console.log(this.listOfCarrier);

    },
    error => {
      this.showSpiner = false;
      console.error('Carrier API Error:', error);
    }
  );
}

get filteredCarrier() {

  if (!this.searchText?.trim()) {
    return this.listOfCarrier;
  }

  const text = this.searchText.trim().toLowerCase();

  return this.listOfCarrier.filter((c: any) =>

    String(c.carrierName ?? '').toLowerCase().includes(text) ||
    String(c.accountName ?? '').toLowerCase().includes(text) ||
    String(c.phone ?? '').toLowerCase().includes(text) ||
    String(c.city ?? '').toLowerCase().includes(text) ||
    String(c.state ?? '').toLowerCase().includes(text) ||
    String(c.zip ?? '').toLowerCase().includes(text) ||
    String(c.naic ?? '').toLowerCase().includes(text) ||
    String(c.emailID ?? '').toLowerCase().includes(text)

  );
}


addEditCarrier(data: any = null): void {

  this.dialog.open(AddEditCarrierComponent, {
    width: '900px',
    maxWidth: '95vw',
    disableClose: true,

    data: data ? {
      carrierId: data.id,
      CarrierName: data.carrierName,
      NAIC: data.naic,
      Phone: data.phone,
      State: data.state,
      City: data.city,
      ZIP: data.zip,
      Website: data.website,
      FaxNo: data.faxNo,
      Address: data.address,
      EmailID: data.emailID,
      Description: data.description
    } : null

  }).afterClosed().subscribe(result => {

    if (result) {
      this.getListOfCarrier();
    }

  });

}
deleteCarrier(data: any) {

  this.dialog.open(DeleteCarrierComponent, {
    width: '350px',
    height: '200px',
    data: {
      carrierId: data.id
    }
  });

}

goToAttachment(data: any) {

  this.router.navigate(
    ['carrierAttachment', data.id],
    { relativeTo: this.route }
  );

  localStorage.setItem(
    'CarrierName',
    JSON.stringify(data.carrierName)
  );

}

// goToAttachment(data:any) {
 
// this.router.navigate(
//     ['carrierAttachment', data.ID],
//     { relativeTo: this.route }
//   );
//   this.storeCarrierName(data)

// }

storeCarrierName(data: any) {
  localStorage.setItem('CarrierName', JSON.stringify(data.CarrierName));
}








}
