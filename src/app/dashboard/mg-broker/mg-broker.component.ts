
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SearchFilterPipe } from '../search-filter.pipe';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { CommonModule } from '@angular/common';
import { AddEditBrokerComponent } from './add-edit-broker/add-edit-broker.component';
import { DeteteBrokerComponent } from './detete-broker/detete-broker.component';
import { AllApiService } from '../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-mg-broker',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    SearchFilterPipe,
    SpinnerComponent
  ],
  templateUrl: './mg-broker.component.html',
  styleUrl: './mg-broker.component.scss'
})
export class MgBrokerComponent implements OnInit {

  showSpiner = true;
  listOfBroker: any[] = [];
  searchText = '';

  constructor(
    private http: AllApiService,
    private router: Router,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    this.http.listen().subscribe(() => {
      this.getListOfBroker();
    });
  }

  ngOnInit(): void {
    localStorage.removeItem('brokerName');
    this.getListOfBroker();
  }

  getListOfBroker(): void {
    this.showSpiner = true;

    this.http.getAllData(ApiUrl.getAllBroker).subscribe({
      next: (data: any) => {
        console.log('Broker API Response:', data);

        // API returns brokers in camelCase
        this.listOfBroker = data?.brokers || [];

        this.showSpiner = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Broker API Error:', error);
        this.listOfBroker = [];
        this.showSpiner = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredBroker(): any[] {
    const text = this.searchText.trim().toLowerCase();

    const activeBrokers = this.listOfBroker.filter(
      (broker: any) => broker.isDeleted !== true
    );

    if (!text) {
      return activeBrokers;
    }

    return activeBrokers.filter((b: any) => {
      const searchableValues = [
        b.accountName,
        b.lookUpCode,
        b.address1,
        b.address2,
        b.city,
        b.stateCode,
        b.regionProvince,
        b.zipCode,
        b.primaryNumber,
        b.primaryEmailAddress,
        b.websiteAddress
      ];

      return searchableValues.some(value =>
        value !== null &&
        value !== undefined &&
        String(value).toLowerCase().includes(text)
      );
    });
  }
  getBrokerAddress(data: any): string {
  return [
    data.address1,
    data.address2,
    data.city,
    data.stateCode,
    data.zipCode
  ]
    .filter(value => value !== null && value !== undefined && String(value).trim() !== '')
    .join(', ') || '-';
}

  addEditBroker(data: any = null): void {

    const dialogRef = this.dialog.open(AddEditBrokerComponent, {
      width: '900px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      disableClose: true,
      data: data ? {
        BrokerID: data.brokerID,
        AccountName: data.accountName,
        CarrierName: data.accountName,
        LookUpCode: data.lookUpCode,
        Address1: data.address1,
        Address2: data.address2,
        City: data.city,
        StateCode: data.stateCode,
        ZIP: data.zipCode,
        Phone: data.primaryNumber,
        EmailID: data.primaryEmailAddress,
        Website: data.websiteAddress,
        Description: data.websiteDescription
      } : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getListOfBroker();
      }
    });
  }

  deleteBroker(data: any): void {
    const dialogRef = this.dialog.open(DeteteBrokerComponent, {
      width: '400px',
      maxWidth: '95vw',
      height: 'auto',
      data: {
        BrokerID: data.brokerID
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getListOfBroker();
      }
    });
  }

  goToAttachment(data: any): void {
    localStorage.setItem('brokerName', JSON.stringify(data.accountName));

    this.router.navigate(
      ['viewBroker', data.brokerID],
      { relativeTo: this.route }
    );
  }

  getInitial(name: string): string {
    return name?.trim()?.charAt(0)?.toUpperCase() || 'B';
  }

  trackByBroker(index: number, item: any): any {
    return item.brokerID || index;
  }
}
