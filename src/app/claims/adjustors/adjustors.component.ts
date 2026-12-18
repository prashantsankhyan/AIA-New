import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AddEditAdjustorsComponent } from './add-edit-adjustors/add-edit-adjustors.component';
import { AllApiService } from '../../_service/all-api.service';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-adjustors',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    SpinnerComponent
  ],
  templateUrl: './adjustors.component.html',
  styleUrl: './adjustors.component.scss'
})
export class AdjustorsComponent implements OnInit {

  showSpiner = true;

  getALLAdjustsList: any[] = [];

  ClaimId: any;
  confirmReason: any;

  constructor(
    private http: AllApiService,
    private route: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.ClaimId = this.route.snapshot.params['ID'];
    this.confirmReason = localStorage.getItem('confirmReason');

    this.getAllDriverList();
  }

  // BACK TO CLAIMS
  backToClaims(): void {

    if (this.confirmReason === 'Claim Done') {
      this.router.navigate(['/claims/doneClaims']);
    } else {
      this.router.navigate(['/claims/listOfClaims']);
    }

  }

  // GET ALL ADJUSTERS
  getAllDriverList(): void {

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllAdjuterByClaimId,
      this.ClaimId
    ).subscribe({

      next: (data: any) => {

        const obj = typeof data === 'string'
          ? JSON.parse(data)
          : data;

        this.getALLAdjustsList = Array.isArray(obj?.adjusts)
          ? obj.adjusts
          : [];

        // Latest records first
        this.getALLAdjustsList.sort(
          (a: any, b: any) =>
            new Date(b.enteredDateTime || 0).getTime() -
            new Date(a.enteredDateTime || 0).getTime()
        );

        console.log('Adjuster List:', this.getALLAdjustsList);

        this.showSpiner = false;

      },

      error: (error: any) => {

        console.error('Get Adjusters Error:', error);

        this.getALLAdjustsList = [];
        this.showSpiner = false;

      }

    });

  }

  // ADD / EDIT ADJUSTER
  addEditAdjustor(data?: any): void {

    const dialogRef = this.dialog.open(
      AddEditAdjustorsComponent,
      {
        width: '800px',
        maxWidth: '95vw',
        autoFocus: false,
        disableClose: true,
        panelClass: 'claim-attachment-dialog',

        data: {
          ClaimId: this.ClaimId,

          AdjustID: data?.adjustID ?? data?.AdjustID ?? undefined,
          AdjustName: data?.adjustName ?? data?.AdjustName ?? '',
          Business: data?.business ?? data?.Business ?? '',
          City: data?.city ?? data?.City ?? '',
          State: data?.state ?? data?.State ?? '',
          Country: data?.country ?? data?.Country ?? '',
          Phone: data?.phone ?? data?.Phone ?? '',
          Email: data?.email ?? data?.Email ?? '',
          Fax: data?.fax ?? data?.Fax ?? '',
          Comments: data?.comments ?? data?.Comments ?? '',
          EnteredBy: data?.enteredBy ?? data?.EnteredBy ?? ''
        }
      }
    );

    dialogRef.afterClosed().subscribe((result: any) => {

      if (result === true) {
        this.getAllDriverList();
      }

    });

  }

}