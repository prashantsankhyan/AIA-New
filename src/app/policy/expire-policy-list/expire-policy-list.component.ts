
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { Router } from '@angular/router';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AllApiService } from '../../_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';
import { ListOfAllDriverTruckAndAnotherComponent } from '../list-of-all-driver-truck-and-another/list-of-all-driver-truck-and-another.component';

@Component({
  selector: 'app-expire-policy-list',
  standalone: true,
  imports: [CommonModule, MaterialModule, SpinnerComponent, FormsModule],
  templateUrl: './expire-policy-list.component.html',
  styleUrl: './expire-policy-list.component.scss'
})
export class ExpirePolicyListComponent implements OnInit {

  showSpiner = true;
  AccountID: any;
  listOfExpirePolicy: any[] = [];
  searchText: string = '';

  constructor(
    private http: AllApiService,
    private router: Router,
    public dialog: MatDialog
  ) {
    this.http.listen().subscribe((m: any) => {
      console.log(m);
    });
  }

  ngOnInit(): void {
    this.AccountID = JSON.parse(localStorage.getItem('accountId') || '{}');
    this.getAllExpirePolicyListByAccontId();
  }

  get filteredExpirePolicy(): any[] {
    if (!this.searchText) {
      return this.listOfExpirePolicy;
    }

    const search = this.searchText.toLowerCase();

    return this.listOfExpirePolicy.filter(data =>
      data.childPolicyName?.toLowerCase().includes(search) ||
      data.lineName?.toLowerCase().includes(search) ||
      data.lineShortName?.toLowerCase().includes(search) ||
      data.brokerName?.toLowerCase().includes(search) ||
      data.issuingCompanyName?.toLowerCase().includes(search) ||
      data.description?.toLowerCase().includes(search) ||
      data.stageType?.toLowerCase().includes(search) ||
      data.policy_Status?.toLowerCase().includes(search)
    );
  }

  getAllExpirePolicyListByAccontId(): void {

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllExpirePolicyByAccountId,
      this.AccountID
    ).subscribe({
      next: (data: any) => {

        console.log('Expire Policy Response:', data);

        this.listOfExpirePolicy = data?.childPolicys || [];

        this.showSpiner = false;
      },
      error: (error: any) => {

        console.error(error);

        this.listOfExpirePolicy = [];
        this.showSpiner = false;
      }
    });
  }
listOfAllData(data:any) {
  
  
 
  const dialogRef = this.dialog.open(ListOfAllDriverTruckAndAnotherComponent, {
    width: '1400px',
    height: '700px',
    data: {MarkedPolicyID:data.markedPolicyID,ChildPolicyID:data.childPolicyID},
    
  });
}
  clearSearch(): void {
    this.searchText = '';
  }
}
