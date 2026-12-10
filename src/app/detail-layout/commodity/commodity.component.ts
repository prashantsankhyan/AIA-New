
import { Component, OnInit } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

import { AllApiService } from '../../_service/all-api.service';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { ApiUrl } from '../../_core/apiUrl';
import { MatDialog } from '@angular/material/dialog';
import { AddEditVehicleComponent } from '../vehicle/add-edit-vehicle/add-edit-vehicle.component';

@Component({
  selector: 'app-commodity',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SpinnerComponent
  ],
  templateUrl: './commodity.component.html',
  styleUrl: './commodity.component.scss'
})
export class CommodityComponent implements OnInit {

  showSpiner = true;
  commodityForm!: FormGroup;

  submit = false;
  isSaving = false;

  CommodityID: any = 0;

  alertMessage = '';

  accountId: any;
  MarkedPolicyId: any;
  ChildPolicyID: any;
  IsChildPolicyExist: any;
  EndorsementID: any;

  messageSuccess = true;

  savedData: any;

  showSaveButtion = true;

  userName: any;

  // Default commodity types
  commodityTypes: string[] = [
    'Canned Goods',
    'Water Beverages ',
    'Paper/Plastic Products',
    'General freight',
    'Insurance Contact',
    'DefaultPosition'
  ];

  constructor(
    private fb: FormBuilder,
    private http: AllApiService,
    private toastr: ToastrService,
    private router: Router,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {

    this.userName = sessionStorage.getItem('UserName');

    if (this.userName == null) {
      this.router.navigate(['/login']);
      return;
    }

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || 'null'
    );

    this.MarkedPolicyId = localStorage.getItem('MarkedPolicyID');

    this.ChildPolicyID = localStorage.getItem('ChildPolicyID');

    this.IsChildPolicyExist = localStorage.getItem('IsChildPolicyExist');

    this.showSaveButtion = true;

    this.makeForm();

    this.getAllSaveValue();
  }

  // ==============================
  // CREATE FORM
  // ==============================

  makeForm(): void {

    this.commodityForm = this.fb.group({

      CommodityID: [0],

      AccountID: [
        this.accountId,
        Validators.required
      ],

      MarkedPolicyID: [
        this.MarkedPolicyId,
        Validators.required
      ],

      ChildPolicyID: [
        this.ChildPolicyID
      ],

      Commodity: this.fb.array([])

    });

    this.createDefaultRows();
  }

  // ==============================
  // FORM ARRAY
  // ==============================

  getCommodityFormControls(formArrayName: string): FormArray {

    return this.commodityForm.get(formArrayName) as FormArray;
  }

  createDefaultRows(): void {

    const commodityArray = this.getCommodityFormControls('Commodity');

    commodityArray.clear();

    this.commodityTypes.forEach((type) => {

      commodityArray.push(
        this.createCommodityRow({
          id: 0,
          commodityID: this.CommodityID || 0,
          type: type,
          maxValue: '',
          avgValue: '',
          total: '',
          majorShipper: ''
        })
      );

    });
  }

  // ==============================
  // CREATE SINGLE ROW
  // ==============================

  createCommodityRow(item: any): FormGroup {

    return this.fb.group({

      id: [item.id ?? 0],

      CommodityID: [
        item.commodityID ?? this.CommodityID ?? 0
      ],

      Type: [
        item.type ?? ''
      ],

      MaxValue: [
        item.maxValue ?? ''
      ],

      AvgValue: [
        item.avgValue ?? ''
      ],

      Total: [
        item.total ?? ''
      ],

      MajorShipper: [
        item.majorShipper ?? ''
      ]

    });

  }

  // ==============================
  // GET COMMODITY API
  // ==============================

  getAllSaveValue(): void {

    this.showSpiner = true;

    this.http.getAllDataByTwoId(
      ApiUrl.GetAllCommodityByChildandMarkedPolicyID,
      this.MarkedPolicyId,
      this.ChildPolicyID
    ).subscribe({

      next: (data: any) => {

        console.log('COMMODITY API RESPONSE:', data);

        this.savedData = data;

        this.showSpiner = false;

        if (
          data?.response === 1 &&
          Array.isArray(data?.commodity) &&
          data.commodity.length > 0
        ) {

          // Record found

          this.CommodityID = data.commodityID ?? 0;

          this.loadDataIntoForm(data);

        } else {

          // No record found

          console.log('No commodity records found');

          this.CommodityID = 0;

          this.commodityForm.patchValue({

            CommodityID: 0,

            AccountID: this.accountId,

            MarkedPolicyID: this.MarkedPolicyId,

            ChildPolicyID: this.ChildPolicyID

          });

          this.createDefaultRows();

        }

        console.log(
          'FINAL COMMODITY FORM:',
          this.commodityForm.value
        );

      },

      error: (error: any) => {

        this.showSpiner = false;

        console.error('COMMODITY GET API ERROR:', error);

        this.toastr.error(
          'Unable to load commodity records',
          'Error'
        );

      }

    });

  }

  // ==============================
  // LOAD API DATA INTO FORM
  // ==============================

  loadDataIntoForm(savedData: any): void {

    if (!savedData) {
      return;
    }

    this.CommodityID = savedData.commodityID ?? 0;

    // Patch parent values

    this.commodityForm.patchValue({

      CommodityID: this.CommodityID,

      AccountID: savedData.accountID ?? this.accountId,

      MarkedPolicyID: savedData.markedPolicyID ?? this.MarkedPolicyId,

      ChildPolicyID: savedData.childPolicyID ?? this.ChildPolicyID

    });

    // Get FormArray

    const commodityArray = this.getCommodityFormControls('Commodity');

    // Remove existing rows

    commodityArray.clear();

    // Add API rows

    if (Array.isArray(savedData.commodity)) {

      savedData.commodity.forEach((item: any) => {

        commodityArray.push(
          this.createCommodityRow(item)
        );

      });

    }

    console.log(
      'LOADED COMMODITY FORM:',
      this.commodityForm.value
    );

  }

  // ==============================
  // ADD NEW ROW
  // ==============================

  addNewLineRow(formArrayName: string): void {

    const array = this.getCommodityFormControls(formArrayName);

    const rowIndex = array.length;

    array.push(
      this.createCommodityRow({

        id: 0,

        commodityID: this.CommodityID,

        type: `Commodity ${rowIndex + 1}`,

        maxValue: '',

        avgValue: '',

        total: '',

        majorShipper: ''

      })
    );

  }

  // ==============================
  // REMOVE ROW
  // ==============================

  removeRow(formArrayName: string, index: number): void {

    const control = this.getCommodityFormControls(formArrayName);

    if (index >= 1) {

      control.removeAt(index);

    }

  }

  // ==============================
  // SAVE COMMODITY
  // ==============================

  onSubmit(): void {

    this.submit = true;

    if (this.isSaving) {
      return;
    }

    if (!this.commodityForm.valid) {

      this.commodityForm.markAllAsTouched();

      this.toastr.warning(
        'Please fill required fields',
        'Validation'
      );

      return;
    }

    // Get complete form value

    const obj: any = this.commodityForm.getRawValue();

    // Parent CommodityID

    obj.CommodityID = this.CommodityID || obj.CommodityID || 0;

    // Keep IDs consistent in all rows

    obj.Commodity = obj.Commodity.map((item: any) => ({

      ...item,

      CommodityID: obj.CommodityID

    }));

    console.log('FINAL COMMODITY REQUEST:', obj);

    this.isSaving = true;

    this.messageSuccess = false;

    this.http.addEditData(
      ApiUrl.addEditPostNewCommodity,
      obj
    ).subscribe({

      next: (data: any) => {

        console.log('COMMODITY SAVE RESPONSE:', data);

        this.isSaving = false;

        this.messageSuccess = true;

        this.alertMessage = data?.errorMessage || '';

        if (data?.response === 1) {

          this.toastr.success(
            this.alertMessage || 'Commodity saved successfully',
            'Success'
          );

          // Reload saved records

          this.getAllSaveValue();

        } else {

          this.toastr.error(
            this.alertMessage || 'Unable to save commodity',
            'Error'
          );

        }

      },

      error: (error: any) => {

        this.isSaving = false;

        this.messageSuccess = true;

        console.error('COMMODITY SAVE ERROR:', error);

        this.toastr.error(
          error?.error?.errorMessage || 'Unable to save commodity',
          'Error'
        );

      }

    });

  }

  // ==============================
  // SUCCESS
  // ==============================

  showSuccess(): void {

    this.toastr.success(
      this.alertMessage,
      '',
      { timeOut: 3000 }
    );

    this.nextToVehicle();

  }

  // ==============================
  // ERROR
  // ==============================

  showError(): void {

    this.toastr.error(
      this.alertMessage,
      '',
      { timeOut: 3000 }
    );

  }

  // ==============================
  // NEXT TO VEHICLE
  // ==============================

  nextToVehicle(): void {

    this.router.navigate(['/detailLayout/vehicle']);

    const dialogRef = this.dialog.open(
      AddEditVehicleComponent,
      {
        width: '800px',
        data: {
          VehicleID: undefined
        }
      }
    );

  }

}
