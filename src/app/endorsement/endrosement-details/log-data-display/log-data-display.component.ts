
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit
} from '@angular/core';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ApiUrl } from '../../../_core/apiUrl';

import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';

import { AllApiService } from '../../../_service/all-api.service';
import { Router } from '@angular/router';

import { SearchDriverPipe } from '../../../_SearchPipe/search-driver.pipe';
import { SearchVehiclePipe } from '../../../_SearchPipe/search-vehicle.pipe';

import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-log-data-display',
  standalone: true,

  imports: [
    CommonModule,
    MaterialModule,
    SpinnerComponent,
    SearchDriverPipe,
    SearchVehiclePipe
  ],

  templateUrl: './log-data-display.component.html',
  styleUrl: './log-data-display.component.scss'
})

export class LogDataDisplayComponent implements OnInit, OnDestroy {

  showSpiner = true;

  AccountID: any;
  ChildPolicyID: any;
  MarkedPolicyID: any;
  EndorsementID: any;
  EndorsementType: any;

  listOfAllDriver: any[] = [];
  listOfAllVehicle: any[] = [];
  listOfRemarks: any[] = [];

  driverLength = 0;

  showDriver = false;
  showVehicle = false;
  showRemarks = false;

  private destroy$ = new Subject<void>();

  // DRIVER SEARCH
  searchCriteriaDrvier = {
    DriverName: '',
    DateofBirth: '',
    StateLicenced: '',
    DriverLicenceNo: ''
  };

  // VEHICLE SEARCH
  searchCriteriaVehicle = {
    Year: '',
    VIN: '',
    BodyType: '',
    Model: ''
  };

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,

    private http: AllApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,

    public dialog: MatDialog,

    public dialogRef: MatDialogRef<LogDataDisplayComponent>
  ) {

    // Listen for refresh events
    this.http.listen()
      .pipe(takeUntil(this.destroy$))
      .subscribe((m: any) => {

        console.log(m);

        this.getDriver();

      });

  }


  ngOnInit(): void {

    this.MarkedPolicyID = this.data?.MarkedPolicyID;
    this.ChildPolicyID = this.data?.ChildPolicyID;
    this.EndorsementID = this.data?.EndorsementID;

    this.EndorsementType = this.data?.EndorsementType;

    this.AccountID = JSON.parse(
      localStorage.getItem('accountId') || '{}'
    );

    // One API call loads both Driver and Vehicle
    this.getDriver();

  }


  // =====================================
  // DRIVER SEARCH
  // =====================================

  updateSearchCriteriaDrivers(criteria: any): void {

    this.searchCriteriaDrvier = {
      ...this.searchCriteriaDrvier,
      ...criteria
    };

    this.cdr.detectChanges();

  }


  onDriverNameChange(value: string): void {

    this.updateSearchCriteriaDrivers({
      DriverName: value
    });

  }


  onDateofBirthChange(value: string): void {

    this.updateSearchCriteriaDrivers({
      DateofBirth: value
    });

  }


  onStateLicencedChange(value: string): void {

    this.updateSearchCriteriaDrivers({
      StateLicenced: value
    });

  }


  onDriverLicenceNoChange(value: string): void {

    this.updateSearchCriteriaDrivers({
      DriverLicenceNo: value
    });

  }


  onAttachmentDateChange(value: string): void {

    this.updateSearchCriteriaDrivers({
      AttachmentDate: value
    });

  }


  // CLEAR DRIVER SEARCH

  clearDriverSearch(): void {

    this.searchCriteriaDrvier = {
      DriverName: '',
      DateofBirth: '',
      StateLicenced: '',
      DriverLicenceNo: ''
    };

    this.cdr.detectChanges();

  }


  // =====================================
  // VEHICLE SEARCH
  // =====================================

  updateSearchCriteriaVehicles(criteria: any): void {

    this.searchCriteriaVehicle = {
      ...this.searchCriteriaVehicle,
      ...criteria
    };

    this.cdr.detectChanges();

  }


  onYearChange(value: string): void {

    this.updateSearchCriteriaVehicles({
      Year: value
    });

  }


  onVINChange(value: string): void {

    this.updateSearchCriteriaVehicles({
      VIN: value
    });

  }


  onBodyTypeChange(value: string): void {

    this.updateSearchCriteriaVehicles({
      BodyType: value
    });

  }


  onModelChange(value: string): void {

    this.updateSearchCriteriaVehicles({
      Model: value
    });

  }


  // CLEAR VEHICLE SEARCH

  clearVehicleSearch(): void {

    this.searchCriteriaVehicle = {
      Year: '',
      VIN: '',
      BodyType: '',
      Model: ''
    };

    this.cdr.detectChanges();

  }


  // =====================================
  // GET DRIVER AND VEHICLE DATA
  // =====================================

  getDriver(): void {

    this.showSpiner = true;

    this.http.getAllDataByThreId(
      ApiUrl.endrosementDriverLogApi,
      this.MarkedPolicyID,
      this.ChildPolicyID,
      this.EndorsementID
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe({

      next: (data: any) => {

        try {

          const obj = typeof data === 'string'
            ? JSON.parse(data)
            : data;

          // DRIVER DATA
          this.listOfAllDriver = Array.isArray(obj?.drivers)
            ? obj.drivers
            : [];

          // VEHICLE DATA
          this.listOfAllVehicle = Array.isArray(obj?.vehicles)
            ? obj.vehicles
            : [];

          // DRIVER COUNT
          this.driverLength = this.listOfAllDriver.length;

        }
        catch (error) {

          console.error('Response parsing error:', error);

          this.listOfAllDriver = [];
          this.listOfAllVehicle = [];

          this.driverLength = 0;

        }

        finally {

          this.showSpiner = false;

          this.cdr.detectChanges();

        }

      },

      error: (error: any) => {

        console.error('Driver Vehicle API Error:', error);

        this.listOfAllDriver = [];
        this.listOfAllVehicle = [];

        this.driverLength = 0;

        this.showSpiner = false;

        this.cdr.detectChanges();

      }

    });

  }


  // =====================================
  // CLOSE DIALOG
  // =====================================

  cancleModel(): void {

    this.dialogRef.close();

  }


  // =====================================
  // COMPONENT DESTROY
  // =====================================

  ngOnDestroy(): void {

    this.destroy$.next();
    this.destroy$.complete();

  }

}
