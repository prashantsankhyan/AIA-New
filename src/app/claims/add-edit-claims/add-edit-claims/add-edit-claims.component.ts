import { CommonModule, DatePipe } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ApiUrl } from '../../../_core/apiUrl';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ViewRemkarsPolicyIdComponent } from '../../../policy/view-remkars-policy-id/view-remkars-policy-id.component';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
@Component({
  selector: 'app-add-edit-claims',
  standalone: true,
  imports: [CommonModule,MaterialModule,ReactiveFormsModule,FormsModule ,NgbDatepickerModule,NgbAlertModule,SpinnerComponent,NgxMatSelectSearchModule],
  templateUrl: './add-edit-claims.component.html',
  styleUrl: './add-edit-claims.component.scss',
  providers: [DatePipe]
})
export class AddEditClaimsComponent {
  addEditClaimForm!:FormGroup ;
  submit = false ;
  toggleControl = new FormControl(false);
  alertMessage =''
  listOfCombineMoveResSub:any =[];
  letListOfClaimId:any =[];
  dataResponse:any;
  errorMessage ='';
  listOfCarrier:any =[];
  ReportedTo='';
  messageSuccess = true;
  showSpiner = true;
  AccountID=''
    userPermission:any ;
    listOfPolicy:any =[];
    Risk ='';
    driverId:any
    allDriverList:any =[];
    filteredDrivers: any[] = [];
driverSearchCtrl = new FormControl('');
    trucks:any =[] ;

    filteredTrucks: any[] = [];

truckSearchCtrl = new FormControl('');
    trailers:any =[] 
    filteredTrailers: any[] = [];

trailerSearchCtrl = new FormControl('');
    driver = false
    truck  = false
    ClaimID =''
    IDs ='';
    DateReported:any;
    DateofLoss:any;
    
    LoginUserName:any;
    ClaimType ='';
    GenerateInvoice:any;
    setGenerateDateRepoted= new Date();
    setGenerateDateOfLoss= new Date();
    ShowTruckDriverTrailerDive = false
    checked = false;
    disabled = false;
    isDriverReadOnly: boolean = true;
    isTruckReadOnly: boolean = true;
    isTrailerReadOnly: boolean = true;
    spinnerForPolicyShow = false
   

  constructor(@Inject(MAT_DIALOG_DATA) public data:any ,private fb: FormBuilder,private datepipe: DatePipe ,private http:AllApiService,private cRouter:ActivatedRoute,private router:Router,private toastr: ToastrService, public dialog: MatDialog,public dialogRef: MatDialogRef<AddEditClaimsComponent>) { }

  ngOnInit(): void {
    this.userPermission = localStorage.getItem('userPermissiondetail')
    this.AccountID = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.LoginUserName = sessionStorage.getItem('UserName');
    this.ClaimID = this.data.ClaimID
    this.makeForm();
     this.driverSearchCtrl.valueChanges.subscribe(value => {
    this.filterDrivers(value || '');
  });
   // TRUCK SEARCH
  this.truckSearchCtrl.valueChanges.subscribe(value => {
    this.filterTrucks(value || '');
  });
  this.trailerSearchCtrl.valueChanges.subscribe(value => {
  this.filterTrailers(value || '');
})

    this.load();
    this.dateRepoted()
    this.dateOfLossRepoted()
    this.getListOfCarrier()
   
  }
dateOfLossRepoted() {
  const dte = new Date(); // Use current date-time of user's machine
  const month = String(dte.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-indexed
  const day = String(dte.getDate()).padStart(2, '0');
  const year = dte.getFullYear();

  this.DateofLoss = `${month}/${day}/${year}`;
}

dateRepoted() {
  const dte = new Date(this.setGenerateDateRepoted);
  const month = String(dte.getMonth() + 1).padStart(2, '0');  // Months are 0-based
  const day = String(dte.getDate()).padStart(2, '0');          // Use local date
  const year = dte.getFullYear();

  this.DateReported = `${month}/${day}/${year}`;
}






  
  formatDate(date: Date): string {
    const month = date.getMonth() + 1; // Months are zero-indexed
    const day = date.getDate();
    const year = date.getFullYear();

    // Pad single digits with leading zeros
    const formattedMonth = month < 10 ? '0' + month : month;
    const formattedDay = day < 10 ? '0' + day : day;

    return `${formattedMonth}/${formattedDay}/${year}`;
  }

  onToggleChange() {
    console.log(this.checked);
  }
 

  

  // onDriverChange(event: any) {
    
  //   const selectedValue = event.target.value;
  //   this.isDriverReadOnly = selectedValue !== ""; // Read-only when a driver is selected
  //   this.addEditClaimForm.controls['Driver'].setValue(''); // Clear input field
  // }
  onDriverChange(event: any) {

  const selectedValue = event.value;

  this.isDriverReadOnly = !!selectedValue;

  this.addEditClaimForm.controls['driver'].setValue('');
}
//   onDriverChange(event: any) {

//   const selectedValue = event.value;

//   this.isDriverReadOnly = selectedValue !== '';

//   this.addEditClaimForm.controls['Driver'].setValue('');
// }
  
  // onTruckChange(event: any) {
  //   const selectedValue = event.target.value;
  //   this.isTruckReadOnly = selectedValue !== ""; // Read-only when a truck is selected
  //   this.addEditClaimForm.controls['Truck'].setValue('');
  
  // }
  onTruckChange(event: any) {

  const selectedValue = event.value;

  console.log('Truck selected:', selectedValue);

  if (selectedValue === '' || selectedValue === null) {

    // None selected
    this.isTruckReadOnly = false;

    this.addEditClaimForm.patchValue({
      TruckID: '',
      Truck: ''
    });

  } else {

    // Truck selected
    this.isTruckReadOnly = true;

    this.addEditClaimForm.patchValue({
      Truck: ''
    });

  }
}
onTrailerChange(event: any) {

  const selectedValue = event.value;

  console.log('Trailer selected:', selectedValue);

  if (selectedValue === '' || selectedValue === null) {

    // None selected
    this.isTrailerReadOnly = false;

    this.addEditClaimForm.patchValue({
      TrailerID: null,
      Trailer: ''
    });

  } else {

    // Trailer selected
    this.isTrailerReadOnly = true;

    this.addEditClaimForm.patchValue({
      Trailer: ''
    });
  }
}
 

  changePolicyType(){
    this.spinnerForPolicyShow = true
 
    this.allDriverList =[]
    this.trailers =[];
    this.trucks =[]
    
    if(this.ClaimType =='Running'){
     
      this.listOfPolicy =[]
      this.http.getAllDataId(ApiUrl.getAllPolicyByAccountId,this.AccountID).subscribe(
        data=>{
        

          let respone = JSON.stringify(data)
          let obj  = JSON.parse(respone)
          this.listOfPolicy= obj.childPolicys ;
          this.spinnerForPolicyShow = false
          console.log('policy',this.listOfPolicy)
          
        }
      )
    }else{
     
      this.listOfPolicy =[]
      this.http.getAllDataId(ApiUrl.getAllExpirePolicyByAccountId,this.AccountID).subscribe(
        data=>{
          

          let respone = JSON.stringify(data)
          let obj  = JSON.parse(respone)
          this.listOfPolicy= obj.childPolicys ;
          this.spinnerForPolicyShow = false
          console.log('policy',this.listOfPolicy)
          
        }
      )
    }

  }

  getListOfCarrier(){
    this.http.getAllData(ApiUrl.getAllCarrier).subscribe(
      data=>{
        this.showSpiner = false
        let response = JSON.stringify(data)
        var obj  = JSON.parse(response)
        this.listOfCarrier = obj.carrier;
        
       
       
        
      })

  }
  





  childPolicyID =''
  markedPolicyId ='';
  getMarkedPolicyId(data:any){
    this.markedPolicyId = data.markedPolicyID;
    this.childPolicyID = data.childPolicyID;
    this.ReportedTo = data.issuingCompanyName
    
    this.getAllDriverList()
    this.getAllTruck();
    this.getAllTrailer()
  }

  


// getAllDriverList(){
//   this.allDriverList =[]
//   this.MarkedPolicyId
//   this.ChildPolicyID ;
 
//   this.http.getAllDataByTwoId(ApiUrl.getALLClaimDriver,this.MarkedPolicyId,this.ChildPolicyID).subscribe(
//     data=>{
      
//       let response  = JSON.stringify(data)
//       let obj = JSON.parse(response)
//      this.allDriverList = obj.Drivers;
//      this.showSpiner  = false ;
//      this.allDriverList.sort((a:any, b:any) => {
//   const nameA = a.DriverName?.toLowerCase() || '';
//   const nameB = b.DriverName?.toLowerCase() || '';
//   return nameA.localeCompare(nameB);
// });

//     }
//   )
// }


getAllDriverList() {

  this.allDriverList = [];
  this.filteredDrivers = [];

  this.http.getAllDataByTwoId(
    ApiUrl.getALLClaimDriver,
    this.markedPolicyId,
    this.childPolicyID
  ).subscribe(
    data => {

      let response = JSON.stringify(data);
      let obj = JSON.parse(response);

      this.allDriverList = obj.drivers || [];

      // Sort Driver Name A-Z
      this.allDriverList.sort((a: any, b: any) => {

        const nameA = String(a.driverName || '').toLowerCase();
        const nameB = String(b.driverName || '').toLowerCase();

        return nameA.localeCompare(nameB);
      });

      // Initially show all drivers
      this.filteredDrivers = [...this.allDriverList];

      this.showSpiner = false;

    }
  );
}
filterDrivers(searchValue: string = '') {

  const search = searchValue
    .trim()
    .toLowerCase();

  // Empty search
  if (!search) {

    this.filteredDrivers = [...this.allDriverList];

    return;
  }

  // Search Driver Name / Licence / Driver ID
  this.filteredDrivers = this.allDriverList
    .filter((data: any) => {

      const driverName =
        String(data.driverName || '').toLowerCase();

      const licenceNo =
        String(data.driverLicenceNo || '').toLowerCase();

      const driverID =
        String(data.driverID || '').toLowerCase();

      return (
        driverName.includes(search) ||
        licenceNo.includes(search) ||
        driverID.includes(search)
      );
    })
    .sort((a: any, b: any) => {

      const nameA =
        String(a.driverName || '').toLowerCase();

      const nameB =
        String(b.driverName || '').toLowerCase();

      // Matching name comes first
      if (nameA.startsWith(search) && !nameB.startsWith(search)) {
        return -1;
      }

      if (!nameA.startsWith(search) && nameB.startsWith(search)) {
        return 1;
      }

      return nameA.localeCompare(nameB);
    });
}

getAllTruck(){
  this.trucks =[]
  this.markedPolicyId
  this.childPolicyID
 

  this.http.getAllDataByTwoId(ApiUrl.getAllClaimVehicle,this.markedPolicyId,this.childPolicyID).subscribe(
    data=>{
    
      let response  = JSON.stringify(data)
      let obj = JSON.parse(response)
     this.trucks = obj.vehicles;
     this.trucks.sort((a:any, b:any) => {
  const vinA = a.VIN?.slice(-4) || '';
  const vinB = b.VIN?.slice(-4) || '';
  return vinA.localeCompare(vinB);
});
this.filteredTrucks = [...this.trucks];
     this.showSpiner  = false ;

    }
  )
}

filterTrucks(searchValue: string = '') {

  const search = searchValue
    .trim()
    .toLowerCase();

  // Empty search
  if (!search) {
    this.filteredTrucks = [...this.trucks];
    return;
  }

  this.filteredTrucks = this.trucks
    .filter((data: any) => {

      const vin =
        String(data.vin || '').toLowerCase();

      const vehicleName =
        String(data.vehicleName || '').toLowerCase();

      const make =
        String(data.make || '').toLowerCase();

      const model =
        String(data.model || '').toLowerCase();

      const year =
        String(data.year || '').toLowerCase();

      const truckId =
        String(data.truckID || '').toLowerCase();

      return (
        vin.includes(search) ||
        vehicleName.includes(search) ||
        make.includes(search) ||
        model.includes(search) ||
        year.includes(search) ||
        truckId.includes(search)
      );
    })
    .sort((a: any, b: any) => {

      const vinA = String(a.vin || '').toLowerCase();
      const vinB = String(b.vin || '').toLowerCase();

      // Matching VIN first
      if (
        vinA.startsWith(search) &&
        !vinB.startsWith(search)
      ) {
        return -1;
      }

      if (
        !vinA.startsWith(search) &&
        vinB.startsWith(search)
      ) {
        return 1;
      }

      return vinA.localeCompare(vinB);
    });
}


// getAllTrailer() {

//   this.trailers = [];
//   this.filteredTrailers = [];

//   this.http.getAllDataByTwoId(
//     ApiUrl.getAllClaimVehicle,
//     this.MarkedPolicyId,
//     this.ChildPolicyID
//   ).subscribe(data => {

//     const response = JSON.stringify(data);
//     const obj = JSON.parse(response);

//     // ONLY TRAILERS
//     this.trailers = (obj.Vehicles || [])
//       .filter((x: any) => x.BodyType === 'Trailer');

//     // Sort by last 4 VIN
//     this.trailers.sort((a: any, b: any) => {

//       const vinA = String(a.VIN || '').slice(-4);
//       const vinB = String(b.VIN || '').slice(-4);

//       return vinA.localeCompare(vinB);
//     });

//     // Initially show all trailers
//     this.filteredTrailers = [...this.trailers];

//     console.log('Trailers:', this.trailers);

//     this.showSpiner = false;
//   });
// }
// filterTrailers(searchValue: string = '') {

//   const search = searchValue.trim().toLowerCase();

//   // Empty search
//   if (!search) {
//     this.filteredTrailers = [...this.trailers];
//     return;
//   }

//   this.filteredTrailers = this.trailers
//     .filter((data: any) => {

//       // Only Trailer
//       if (data.BodyType !== 'Trailer') {
//         return false;
//       }

//       const vin =
//         String(data.VIN || '').toLowerCase();

//       const model =
//         String(data.Model || '').toLowerCase();

//       const vehicleID =
//         String(data.VehicleID || '').toLowerCase();

//       const bodyType =
//         String(data.BodyType || '').toLowerCase();

//       const vehicleName =
//         String(data.VehicleName || '').toLowerCase();

//       return (
//         vin.includes(search) ||
//         model.includes(search) ||
//         vehicleID.includes(search) ||
//         bodyType.includes(search) ||
//         vehicleName.includes(search)
//       );
//     })
//     .sort((a: any, b: any) => {

//       const vinA =
//         String(a.VIN || '').toLowerCase();

//       const vinB =
//         String(b.VIN || '').toLowerCase();

//       // Matching VIN first
//       if (
//         vinA.startsWith(search) &&
//         !vinB.startsWith(search)
//       ) {
//         return -1;
//       }

//       if (
//         !vinA.startsWith(search) &&
//         vinB.startsWith(search)
//       ) {
//         return 1;
//       }

//       return vinA.localeCompare(vinB);
//     });
// }



getAllTrailer() {

  this.trailers = [];
  this.filteredTrailers = [];

  this.http.getAllDataByTwoId(
    ApiUrl.getAllClaimVehicle,
    this.markedPolicyId,
    this.childPolicyID
  ).subscribe(data => {

    const response = JSON.stringify(data);
    const obj = JSON.parse(response);

    // Trailer + Dry trailer + Reefer trailer
    this.trailers = (obj.vehicles || [])
      .filter((x: any) => {

        const bodyType = String(x.bodyType || '')
          .trim()
          .toLowerCase();

        return (
          bodyType === 'trailer' ||
          bodyType === 'dry trailer' ||
          bodyType === 'reefer trailer'
        );
      });

    // Sort by last 4 VIN
    this.trailers.sort((a: any, b: any) => {

      const vinA = String(a.vin || '').slice(-4);
      const vinB = String(b.vin || '').slice(-4);

      return vinA.localeCompare(vinB);
    });

    // Initially show all trailers
    this.filteredTrailers = [...this.trailers];

    console.log('Trailers:', this.trailers);

    this.showSpiner = false;
  });
}


filterTrailers(searchValue: string = '') {

  const search = searchValue.trim().toLowerCase();

  // Empty search
  if (!search) {
    this.filteredTrailers = [...this.trailers];
    return;
  }

  this.filteredTrailers = this.trailers
    .filter((data: any) => {

      // Trailer + Dry trailer + Reefer trailer
      const bodyTypeCheck = String(data.bodyType || '')
        .trim()
        .toLowerCase();

      if (
        bodyTypeCheck !== 'trailer' &&
        bodyTypeCheck !== 'dry trailer' &&
        bodyTypeCheck !== 'reefer trailer'
      ) {
        return false;
      }

      const vin =
        String(data.vin || '').toLowerCase();

      const model =
        String(data.model || '').toLowerCase();

      const vehicleID =
        String(data.vehicleID || '').toLowerCase();

      const bodyType =
        String(data.bodyType || '').toLowerCase();

      const vehicleName =
        String(data.vehicleName || '').toLowerCase();

      return (
        vin.includes(search) ||
        model.includes(search) ||
        vehicleID.includes(search) ||
        bodyType.includes(search) ||
        vehicleName.includes(search)
      );
    })
    .sort((a: any, b: any) => {

      const vinA =
        String(a.vin || '').toLowerCase();

      const vinB =
        String(b.vin || '').toLowerCase();

      // Matching VIN first
      if (
        vinA.startsWith(search) &&
        !vinB.startsWith(search)
      ) {
        return -1;
      }

      if (
        !vinA.startsWith(search) &&
        vinB.startsWith(search)
      ) {
        return 1;
      }

      return vinA.localeCompare(vinB);
    });
}


load(){
  let data = this.data ;
  
  
  this.ClaimID = data.ClaimID ;

  

  if(this.ClaimID == undefined) {

  }
 else {
  this.showSpiner = false
  this.http.getAllDataId(ApiUrl.geAllClaimByClaimId,this.ClaimID).subscribe(
    data=>{
      let response  = JSON.stringify(data)
      let obj  = JSON.parse(response)
     this.letListOfClaimId = obj.claims;

const claim = this.letListOfClaimId[0];

this.addEditClaimForm.controls['claimID'].setValue(claim.claimID);
this.addEditClaimForm.controls['accountID'].setValue(claim.accountID);
this.addEditClaimForm.controls['childPolicyID'].setValue(claim.childPolicyID);
this.addEditClaimForm.controls['markedPolicyID'].setValue(claim.markedPolicyID);
     this.addEditClaimForm.controls['estimateAmount'].setValue(claim.estimateAmount); 
      
    

     
      this.addEditClaimForm.controls['claimDescription'].setValue(this.letListOfClaimId[0].claimDescription)
      this.addEditClaimForm.controls['claimType'].setValue(this.letListOfClaimId[0].claimType)
       let claimType =this.letListOfClaimId[0].claimType ;

      if(claimType =='Running'){
        this.showSpiner = false
        this.http.getAllDataId(ApiUrl.getAllPolicyByAccounrId,this.AccountID).subscribe(
          data=>{
           
            let respone = JSON.stringify(data)
            let obj  = JSON.parse(respone)
            this.listOfPolicy= obj.childPolicys ;
            this.showSpiner = false
            console.log('policy',this.listOfPolicy)
            
          }
        )
      }else{
        this.showSpiner = false
        this.http.getAllDataId(ApiUrl.getAllExpirePolicyByAccountId,this.AccountID).subscribe(
          data=>{

            let respone = JSON.stringify(data)
            let obj  = JSON.parse(respone)
            this.listOfPolicy= obj.childPolicys ;
            this.showSpiner = false
            console.log('policy',this.listOfPolicy)
            
          }
        )
      }
     
      // this.ARDue = new Date(this.ARDue)
      this.DateReported = this.letListOfClaimId[0].dateReported
      

      
      this.addEditClaimForm.controls['dateReported'].setValue(this.datepipe.transform(this.DateReported, 'MM/dd/yyyy'));
    
    
      
  
// console.log("DateofLoss",this.letListOfClaimId[0].DateofLoss);
// const date = new Date(this.letListOfClaimId[0].DateofLoss);

// this.addEditClaimForm.controls['DateofLoss'].setValue(
//   this.datepipe.transform(date, 'MM/dd/yyyy hh:mm a')
// );
     

const dateOfLoss = this.letListOfClaimId[0].dateofLoss;

if (dateOfLoss) {

  const date = new Date(dateOfLoss);

  if (
    date.getHours() === 0 &&
    date.getMinutes() === 0 &&
    date.getSeconds() === 0
  ) {

    // Midnight: Show date only
    this.addEditClaimForm.controls['dateofLoss'].setValue(
      this.datepipe.transform(date, 'MM/dd/yyyy')
    );

  } else {

    // Actual time: Show date and time
    this.addEditClaimForm.controls['dateofLoss'].setValue(
      this.datepipe.transform(date, 'MM/dd/yyyy hh:mm:ss a')
    );

  }
}
      
      
    
      this.addEditClaimForm.controls['reportedBy'].setValue(this.letListOfClaimId[0].reportedBy)
      this.addEditClaimForm.controls['claimNumber'].setValue(this.letListOfClaimId[0].claimNumber)
      
      this.addEditClaimForm.controls['informationReceivedBy'].setValue(this.letListOfClaimId[0].informationReceivedBy)
     
      this.addEditClaimForm.controls['reportedTo'].setValue(this.letListOfClaimId[0].reportedTo)
      this.addEditClaimForm.controls['iDs'].setValue(this.letListOfClaimId[0].iDs)
      this.IDs = this.letListOfClaimId[0].iDs
      this.addEditClaimForm.controls['serviceSummary'].setValue(this.letListOfClaimId[0].serviceSummary)
      
     
      
      
      let markedPolcyId =this.letListOfClaimId[0].markedPolicyID;
      let ChildPolicyID =this.letListOfClaimId[0].childPolicyID;
      this.http.getAllDataByTwoId(ApiUrl.getALLClaimDriver,markedPolcyId,ChildPolicyID).subscribe(
        data=>{
          this.showSpiner  = false ;
          let response  = JSON.stringify(data)
          let obj = JSON.parse(response)
         this.allDriverList = obj.drivers
    
        }
      )
      this.http.getAllDataByTwoId(ApiUrl.getAllClaimVehicle,markedPolcyId,ChildPolicyID).subscribe(
        data=>{
          this.showSpiner  = false ;
          let response  = JSON.stringify(data)
          let obj = JSON.parse(response)
         this.trucks = obj.vehicles
    
        }
      )
    
      this.http.getAllDataByTwoId(ApiUrl.getAllClaimVehicle,markedPolcyId,ChildPolicyID).subscribe(
        data=>{
          this.showSpiner  = false ;
          let response  = JSON.stringify(data)
          let obj = JSON.parse(response)
         this.trailers = obj.vehicles

        }
      )


      if(this.letListOfClaimId[0].driverID == null){
        this.addEditClaimForm.controls['driver'].setValue(this.letListOfClaimId[0].driver)
      }else{
        this.addEditClaimForm.controls['driverID'].setValue(this.letListOfClaimId[0].driverID)
      }
    

this.markedPolicyId = claim.markedPolicyID;
this.childPolicyID = claim.childPolicyID;



// Load drivers first
this.http.getAllDataByTwoId(
  ApiUrl.getALLClaimDriver,
  this.markedPolicyId,
  this.childPolicyID
).subscribe(data => {

  const response = JSON.stringify(data);
  const obj = JSON.parse(response);

  this.allDriverList = obj.drivers || [];

  // Sort
  this.allDriverList.sort((a: any, b: any) => {
    const nameA = String(a.driverName || '').toLowerCase();
    const nameB = String(b.driverName || '').toLowerCase();

    return nameA.localeCompare(nameB);
  });

  // IMPORTANT
  this.filteredDrivers = [...this.allDriverList];

  // =========================
  // SET EDIT DRIVER
  // =========================

  if (claim.driverID != null && claim.driverID !== '') {

    // Driver selected from dropdown
    this.addEditClaimForm.patchValue({
      driverID: claim.driverID,
      driver: ''
    });

    this.isDriverReadOnly = true;

  } else {

    // Manual driver
    this.addEditClaimForm.patchValue({
      driverID: '',
      driver: claim.driver || ''
    });

    this.isDriverReadOnly = false;
  }

});
      if(this.letListOfClaimId[0].truckID == null){
        this.addEditClaimForm.controls['truck'].setValue(this.letListOfClaimId[0].truck)
      }else{
        this.addEditClaimForm.controls['truckID'].setValue(this.letListOfClaimId[0].truckID)
      }
      this.http.getAllDataByTwoId(
  ApiUrl.getAllClaimVehicle,
  markedPolcyId,
  ChildPolicyID
).subscribe(data => {

  const response = JSON.stringify(data);
  const obj = JSON.parse(response);

  this.trucks = (obj.vehicles || [])
    .filter((x: any) => x.bodyType !== 'Trailer');

  this.trucks.sort((a: any, b: any) => {

    const vinA = String(a.vin || '').slice(-4);
    const vinB = String(b.vin || '').slice(-4);

    return vinA.localeCompare(vinB);
  });

  this.filteredTrucks = [...this.trucks];

  // IMPORTANT: set existing Truck after list is loaded
  const claim = this.letListOfClaimId[0];

  if (claim.truckID == null || claim.truckID === '') {

    this.addEditClaimForm.patchValue({
      truckID: null,
      truck: claim.truck || ''
    });

    this.isTruckReadOnly = true;

  } else {

    this.addEditClaimForm.patchValue({
      truckID: claim.truckID,
      truck: ''
    });

    this.isTruckReadOnly = true;

  }

  this.showSpiner = false;
});
    
      if(this.letListOfClaimId[0].trailerID == null){
        this.addEditClaimForm.controls['trailer'].setValue(this.letListOfClaimId[0].trailer)
      }else{
        this.addEditClaimForm.controls['trailerID'].setValue(this.letListOfClaimId[0].trailerID)
      }
    
      

this.http.getAllDataByTwoId(
  ApiUrl.getAllClaimVehicle,
  claim.markedPolicyID,
  claim.childPolicyID
).subscribe(data => {

  const response = JSON.stringify(data);
  const obj = JSON.parse(response);

  // ONLY TRAILERS
  this.trailers = (obj.Vehicles || [])
    .filter((x: any) => x.BodyType === 'Trailer');

  // Sort
  this.trailers.sort((a: any, b: any) => {

    const vinA = String(a.VIN || '').slice(-4);
    const vinB = String(b.VIN || '').slice(-4);

    return vinA.localeCompare(vinB);
  });

  this.filteredTrailers = [...this.trailers];

  // =========================
  // SET EDIT TRAILER
  // =========================

  if (
    claim.trailerID != null &&
    claim.trailerID !== ''
  ) {

    // Trailer selected from dropdown
    this.addEditClaimForm.patchValue({
      TrailerID: claim.trailerID,
      Trailer: ''
    });

    this.isTrailerReadOnly = true;

  } else {

    // Manual / unreported trailer
    this.addEditClaimForm.patchValue({
      TrailerID: null,
      Trailer: claim.trailer || ''
    });

    this.isTrailerReadOnly = false;
  }

  this.showSpiner = false;

});
      
      
      this.addEditClaimForm.controls['updatedBy'].setValue(this.LoginUserName)
      this.markedPolicyId =this.letListOfClaimId[0].markedPolicyID;
      this.childPolicyID =this.letListOfClaimId[0].childPolicyID;

    }
    
  )
 
 
 }
 
}
private getUsCurrentDateTime(): string {
  const now = new Date();

  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', // USA Eastern Time
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(now);
}
makeForm(){
 
  this.addEditClaimForm = this.fb.group({
    claimID:['0'],
    accountID:[this.AccountID ,[Validators.required,]],
    markedPolicyID:['',[Validators.required,]],
    childPolicyID:['',[Validators.required,]],
    dateofLoss:[this.getUsCurrentDateTime()],
    dateReported:[''],
    reportedBy:[''],
    reportedTo:[''],
    claimType:[''],
    claimNumber:[''],
    claimDescription:[''],
    estimateAmount:[''],
    driverID:[''],
    truckID:[''],
    trailerID:[''],
    driver:[''],
    truck:[''],
    trailer:[''],
    iDs:[''],
    serviceSummary:[''],
    informationReceivedBy:[''],
    risk:[''],
    
    enteredBy:[this.LoginUserName],
    updatedBy:['']
    
  });
}
private convertToApiDate(value: any): string | null {
 if (!value) return null;

  if (value instanceof Date) {

    if (isNaN(value.getTime())) return null;

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');

    const hours = String(value.getHours()).padStart(2, '0');
    const minutes = String(value.getMinutes()).padStart(2, '0');
    const seconds = String(value.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }
  value = String(value).trim();

  // Already in API format: yyyy-MM-ddTHH:mm:ss
  const apiDateMatch = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/
  );

  if (apiDateMatch) {
    const [, year, month, day, hour, minute, second] = apiDateMatch;

    return `${year}-${month}-${day}T${hour}:${minute}:${second || '00'}`;
  }

  // MM/dd/yyyy, hh:mm:ss AM/PM
  const dateTimeMatch = value.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)$/i
  );

  if (dateTimeMatch) {

    const [, month, day, year, hour, minute, second, ampm] = dateTimeMatch;

    let hours = Number(hour);

    if (ampm.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    } else if (ampm.toUpperCase() === 'PM' && hours !== 12) {
      hours += 12;
    }

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${String(hours).padStart(2, '0')}:${minute}:${second}`;
  }

  // MM/dd/yyyy (date only)
  const dateOnlyMatch = value.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );

  if (dateOnlyMatch) {
    const [, month, day, year] = dateOnlyMatch;

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T00:00:00`;
  }

  console.error('Invalid date format:', value);

  return null;
}
onSubmit() {
  this.submit = true;
  this.messageSuccess = false;

  if (!this.addEditClaimForm.valid) {
    this.messageSuccess = true;
    return;
  }

  const formValue = this.addEditClaimForm.getRawValue();

  const obj: any = { ...formValue };

  // Convert dates to backend-compatible format
  obj.dateofLoss = this.convertToApiDate(obj.dateofLoss);
  obj.dateReported = this.convertToApiDate(obj.dateReported);
if (
  obj.iDs === '' ||
  obj.iDs === null ||
  obj.iDs === undefined
) {
  obj.iDs = null;
} else {
  const ids = Number(obj.iDs);

  if (!Number.isInteger(ids)) {
    this.errorMessage = 'IDs must be a valid whole number.';
    this.error();
    return;
  }

  obj.iDs = ids;
}
  // Convert Estimate Amount to nullable integer
  if (
    obj.estimateAmount === '' ||
    obj.estimateAmount === null ||
    obj.estimateAmount === undefined
  ) {
    obj.estimateAmount = null;
  } else {
    const amount = Number(
      String(obj.estimateAmount).replace(/,/g, '').trim()
    );

    if (!Number.isInteger(amount)) {
      this.errorMessage = 'Estimate Amount must be a valid whole number.';
      this.error();
      return;
    }

    obj.estimateAmount = amount;
  }

  // Convert empty IDs to null
  obj.driverID = obj.driverID === '' ? null : obj.driverID;
  obj.truckID = obj.truckID === '' ? null : obj.truckID;
  obj.trailerID = obj.trailerID === '' ? null : obj.trailerID;

  if (this.ClaimID) {
    obj.claimID = this.ClaimID;
  }

  console.log('FINAL CLAIM PAYLOAD:', obj);
console.log('FORM DATE:', this.addEditClaimForm.get('dateofLoss')?.value);

obj.dateofLoss = this.convertToApiDate(obj.dateofLoss);

console.log('API DATE:', obj.dateofLoss);
console.log('FINAL PAYLOAD:', JSON.stringify(obj, null, 2));
console.log('FORM DATE:', obj.dateofLoss);

obj.dateofLoss = this.convertToApiDate(obj.dateofLoss);

console.log('API DATE:', obj.dateofLoss);
this.http.addEditData(ApiUrl.addEditClaim, obj).subscribe({
  next: (data: any) => {
    const result = typeof data === 'string' ? JSON.parse(data) : data;

    console.log('API RESPONSE:', result);

    this.dataResponse = result.response;

    if (result.response === 1) {
      this.alertMessage = result.errorMessage;
      this.showSuccess();
      this.onNoClick1();
    } else {
      this.errorMessage = result.errorMessage || 'Unable to save claim.';
      this.error();
    }
  },
  error: (err: any) => {
    console.error('CLAIM API ERROR:', err);
    console.error('ERROR DETAILS:', err.error);

    this.errorMessage = err?.error?.errors
      ? JSON.stringify(err.error.errors)
      : 'Something went wrong while saving the claim.';

    this.error();
  }
});
}


rowClicked:any
changeTableRowColor(idx: any) { 
  if(this.rowClicked === idx) this.rowClicked = -1;
  else this.rowClicked = idx;
}

showSuccess() {
  this.toastr.success(this.alertMessage, '' ,{
    timeOut: 3000,
  });
  this.changeLocation()
} 

error() {
  this.toastr.error(this.errorMessage, '' ,{
    timeOut: 3000,
  });
  this.changeLocation()
}
get f() {
  return this.addEditClaimForm.controls;
  
}


viewRemkarsByChiledPolciy(event: MouseEvent,data:any){
  this.dialog.open(ViewRemkarsPolicyIdComponent ,{
    width: '880px',
    height:'700px',
   data: {ChildPolicyID:data.childPolicyID,}
  });
  
}
onNoClick1(): void {
  this.dialogRef.close();
 
}



changeLocation() {

  // save current route first
  let currentRoute = this.router.url;
  console.log("rute" , currentRoute)
  this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
  this.router.navigate([currentRoute]); // navigate to same route
  }); 
}
}
