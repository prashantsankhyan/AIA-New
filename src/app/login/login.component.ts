import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, Inject, ViewChild } from '@angular/core';
import {FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MaterialModule } from '../sharingModule/material/material.module';



import { SpinnerComponent } from '../spinner/spinner.component';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../_service/all-api.service';
import { ApiUrl } from '../_core/apiUrl';
import { timeout, catchError } from 'rxjs/operators';
import { of, throwError } from 'rxjs';
import { SaveLoginUserService } from '../_service/save-login-user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

     private userInteracted = false;
     
  showSpiner = true
  confirmLogin!:FormGroup ;
  confirmLogin1!:FormGroup ;

  submit = false ;
  alertMessage =''
  errorMessage ='';
  messageSuccess = true;
  weatherData: any;
  backgroundClass: string = 'default';
  showWrongPassword = false;
  dispalyFull = true;
  loginDone = false;
  alredyExitMesssgae = false
  waitingMessage = false
 currentTime: Date = new Date();
private timeInterval: any;
loginId!: number | string;

 
  constructor(private fb: FormBuilder,private saveUserPassword:SaveLoginUserService ,private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,){
 
  }
  ngOnInit(): void {
  
    localStorage.removeItem('TeamType');
      window.addEventListener('storage', this.handleStorageChange);
   
    this.makeForm();
    this.issueMail();
    this.nonIssueMail();
    this.startClock();
  }

  // Listen for any user interaction on the document
 
  

startClock() {
  this.timeInterval = setInterval(() => {
    this.currentTime = new Date();
  }, 1000); // updates every second
}



  makeForm(){
   
    this.confirmLogin = this.fb.group({
      userName:[''],
      password:['',],
      
    });
  }
//   handleStorageChange(event: StorageEvent): void {
//   if (event.key === 'TeamType' && event.newValue) {
    
//     this.router.navigate(['/alertLogin']);
//   }
// }
handleStorageChange = (event: StorageEvent) => {
  if (event.storageArea === localStorage && event.key === 'TeamType' && event.newValue) {
    // Only react if it's from another tab
    if (!document.hasFocus()) {
      this.router.navigate(['/alertLogin']);
    }
  }
}

 
  onKeydown(event: KeyboardEvent) {
    
    if (event.key === 'Tab' && this.confirmLogin.valid) {
      this.onSubmit();
    }
  
  }


  
onSubmit() {

  this.waitingMessage = true;
  this.submit = true;
  this.messageSuccess = false;

  if (!this.confirmLogin.valid) {
    this.messageSuccess = true;
    this.waitingMessage = false;
    return;
  }

  const loginObj = this.confirmLogin.value;

  this.http.addEditData(ApiUrl.LogingHere, loginObj)
    .pipe(
      timeout(60000),
      catchError((error) => {

        this.waitingMessage = false;

        if (error.name === 'TimeoutError') {
          this.errorMessage = 'The request timed out. Please check your internet connection.';
        } else {
          this.errorMessage = 'An unexpected error occurred. Please try again later.';
        }

        this.error();

        return throwError(() => error);
      })
    )
    .subscribe({

      next: (data: any) => {

        this.waitingMessage = false;

        console.log('Login Response:', data);

        if (data.response == 1) {

          const loginData = data.loginDetail?.[0];

          // Check login permission
          if (!loginData || loginData.permissionGranted !== true) {

            this.errorMessage = 'Your login permission has not been granted. Please contact administrator.';
            this.error();

            this.showWrongPassword = true;
            this.dispalyFull = false;

            setTimeout(() => {
              this.showWrongPassword = false;
              this.dispalyFull = true;
              this.router.navigate(['/login']);
            }, 5000);

            return;
          }

          // Permission Granted - Login Successful

          this.dispalyFull = false;
          this.loginDone = true;

          this.clearTeamName();

          this.loginId = loginData.loginID;

          const teamName = loginData.team;
          const Password = loginData.password;
          const UserName = loginData.userName;
          const TeamType = loginData.teamType;

          console.log('TeamName from server:', teamName);

          localStorage.setItem('teamName', teamName || '');
          sessionStorage.setItem('Password', Password || '');
          sessionStorage.setItem('UserName', UserName || '');
          localStorage.setItem('TeamType', 'asdkjhkdjhdkjhkjshkaskja');

          this.saveLoginTime();

          this.messageSuccess = true;

          this.saveUserData();

          this.router.navigate(['/dashboard']);

        } else {

          if (data.errorMessage === 'Already Login To Another Machine') {
            this.alredyExitMesssgae = true;
          }

          this.showWrongPassword = true;
          this.dispalyFull = false;

          this.errorMessage = data.errorMessage || 'Invalid username or password.';
          this.error();

          setTimeout(() => {
            this.showWrongPassword = false;
            this.dispalyFull = true;
            this.router.navigate(['/login']);
          }, 5000);

          this.messageSuccess = true;
        }

      },

      error: (error) => {
        console.error('Login API Error:', error);
      }

    });
}


 
  get f() {
    return this.confirmLogin.controls;
    
  }
  

  saveUserData(): void {
    if (this.confirmLogin.valid) {
      const userData = {
        userName: this.confirmLogin.value.userName,
        password: this.confirmLogin.value.password
      };
      
     
      // this.toastr.success('User data saved successfully');
      this.saveUserPassword.perform(userData);
    } else {
      this.toastr.error('Please fill the form correctly');
    }
  }

saveLoginTime() {

  if (!this.loginId) {
    console.error('LoginID not available');
    return;
  }

  const payload = {
    loginID: this.loginId,
    login_StartDateTime: this.currentTime.toISOString()
  };

  console.log('Payload:', payload);

  this.http.addEditDataDetail(ApiUrl.loginStartDate, payload)
    .subscribe({
      next: (res) => {
        console.log('Login time saved successfully', res);
      },
      error: (err) => {
        console.error('Failed to save login time', err);
      }
    });
}




  clearTeamName(){
    localStorage.removeItem('teamName');
    localStorage.removeItem('accountId')
    localStorage.removeItem('accountName')
    localStorage.removeItem('MarkedPolicyID')
    localStorage.removeItem('ChildPolicyID')
    localStorage.removeItem('EndorsementID')
    localStorage.removeItem('IsChildPolicyExist')
    localStorage.removeItem('lookUpCode')
    localStorage.removeItem('emailID')
    localStorage.removeItem('phoneNumber')
    sessionStorage.removeItem('Password')
    sessionStorage.removeItem('UserName')
    localStorage.removeItem('TeamType')
    localStorage.removeItem('EndorsementID');
    localStorage.removeItem('ChildPolicyID')
    localStorage.removeItem('MarkedPolicyID')
   
    localStorage.removeItem('ChildPolicyID')
    localStorage.removeItem('EndorsementID')
    localStorage.removeItem('marketedName')
    localStorage.removeItem('IsChildPolicyExist')
    localStorage.removeItem('Yard_Address')
    localStorage.removeItem('No_of_Driver')
    localStorage.removeItem('No_of_Unit')
    localStorage.removeItem('PolicyType')
    localStorage.removeItem('Yard_Address')

  }

  issueMail(){
    this.http.getPost(ApiUrl.issueMail).subscribe(data=>{
      let response = JSON.stringify(data)
      let obj = JSON.parse(response)

    })
  }

  
  nonIssueMail(){
    this.http.getPost(ApiUrl.nonIssueMail).subscribe(data=>{
      let response = JSON.stringify(data)
      let obj = JSON.parse(response)

    })
  }
 nevigateToLogot(){
   this.router.navigate(['/delete']); 

 }
  error() { 
    this.toastr.error(this.errorMessage, '' ,{
      timeOut: 3000,
    });
    
  }
  
}
