import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { NgbAlertModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ApiUrl } from '../../_core/apiUrl';

@Component({
  selector: 'app-add-stage',
  standalone: true,
  imports: [CommonModule,MaterialModule,ReactiveFormsModule,FormsModule,NgbDatepickerModule,NgbAlertModule,],
  templateUrl: './add-stage.component.html',
  styleUrl: './add-stage.component.scss'
})
export class AddStageComponent {
  showSpiner = true
  updateForm!:FormGroup ;
  submit = false ;
  accountId ='';
  ChildPolicyID:any;
  alertMessage ='';
  errorMessage ='';
  messageSuccess = true;
  dataResponse:any;
  userName:any

  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService,  private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<AddStageComponent>){}
 
  ngOnInit(): void {
    this.userName = sessionStorage.getItem('UserName')
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.data

    this.ChildPolicyID = this.data.ChildPolicyID
   
   this.makeForm()
   
   }


   makeForm(){
    this.updateForm = this.fb.group({
      ChildPolicyID:[this.ChildPolicyID],
      StageType:['' ,[Validators.required,]],
      StageChangedBy:[this.userName,[Validators.required,]],
       UpdatedBy:[this.userName,],
      
    });
  }


onSubmit(): void {

  this.submit = true;
  this.messageSuccess = false;

  // Validation
  if (this.updateForm.invalid) {

    this.messageSuccess = true;
    this.updateForm.markAllAsTouched();

    return;
  }

  // Request Object
  const obj: any = {
    ...this.updateForm.getRawValue(),

    ChildPolicyID: this.ChildPolicyID
  };

  console.log('UPDATE STAGE REQUEST:', obj);

  // API Call
  this.http.addEditData(
    ApiUrl.updateStage,
    obj
  ).subscribe({

    next: (data: any) => {

      console.log('UPDATE STAGE RESPONSE:', data);

      let result: any;

      try {

        result = typeof data === 'string'
          ? JSON.parse(data)
          : data;

      } catch (error) {

        console.error('Response Parse Error:', error);

        this.toastr.error(
          'Invalid response received from server.'
        );

        return;
      }

      // API Response
      this.dataResponse = Number(result?.response);

      // Error
      if (this.dataResponse === 0) {

        this.errorMessage =
          result?.errorMessage ||
          'Unable to update stage.';

        this.toastr.error(
          this.errorMessage,
          '',
          { timeOut: 3000 }
        );

        return;
      }

      // Success
      this.alertMessage =
        result?.errorMessage ||
        'Stage updated successfully.';

      this.toastr.success(
        this.alertMessage,
        '',
        { timeOut: 3000 }
      );

      // Close Dialog and Refresh
      this.closeModel();

    },

    error: (error) => {

      console.error('Update Stage API Error:', error);

      this.toastr.error(
        'Something went wrong while updating stage.',
        '',
        { timeOut: 3000 }
      );

    }

  });

}

  


  
  showSuccess() {
    this.changeLocation()
    this.toastr.success(this.alertMessage, '' ,{
      timeOut: 3000,
    });
   
  } 

  error() {
    this.toastr.error(this.errorMessage, '' ,{
      timeOut: 3000,
    });
    this.changeLocation()
  }
  get f() {
    return this.updateForm.controls;
    
  }

  closeModel(): void {
    this.dialogRef.close();
    this.http.filter('5555555555555555555555555555555555555')
   
  }



  changeLocation() {
this.closeModel()
    // save current route first
    let currentRoute = this.router.url;
    console.log("rute" , currentRoute)
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/policy']); // navigate to same route
    }); 
  }

}
