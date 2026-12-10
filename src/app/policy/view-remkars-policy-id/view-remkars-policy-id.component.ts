
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-view-remkars-policy-id',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './view-remkars-policy-id.component.html',
  styleUrl: './view-remkars-policy-id.component.scss'
})
export class ViewRemkarsPolicyIdComponent implements OnInit {

  AccountID: any;
  ChildPolicyID: any;

  listOfRemakrs: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<ViewRemkarsPolicyIdComponent>
  ) {}

  ngOnInit(): void {

    this.AccountID = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    );

    this.ChildPolicyID = this.data?.ChildPolicyID;

    this.getViewRemakrs();
  }

  getViewRemakrs(): void {

    this.http.getAllDataByTwoId(
      ApiUrl.remaksByPolicyId,
      this.AccountID,
      this.ChildPolicyID
    ).subscribe({

      next: (data: any) => {

        try {

          const obj = typeof data === 'string'
            ? JSON.parse(data)
            : data;

          console.log('REMARKS RESPONSE:', obj);

          if (Number(obj?.response) === 1 &&
              Array.isArray(obj?.brokers)) {

            this.listOfRemakrs = obj.brokers;

          } else {

            this.listOfRemakrs = [];

          }

        } catch (error) {

          console.error('Remarks Parse Error:', error);

          this.listOfRemakrs = [];

          this.toastr.error('Unable to read remarks data.');

        }

      },

      error: (error) => {

        console.error('Remarks API Error:', error);

        this.listOfRemakrs = [];

        this.toastr.error('Unable to load remarks details.');

      }

    });

  }

  formatValue(value: any): string {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return '-';
    }

    const str = value.toString().trim();

    // Already formatted currency or text
    if (str.includes('$') || isNaN(Number(str.replace(/,/g, '')))) {
      return str;
    }

    // Numeric values
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(Number(str.replace(/,/g, '')));

  }

}
