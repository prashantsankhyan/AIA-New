import { Component, Inject } from '@angular/core';
import { ApiUrl } from '../../../_core/apiUrl';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';

@Component({
  selector: 'app-certs-attachment',
  standalone: true,
   imports: [CommonModule,MaterialModule,ReactiveFormsModule, SpinnerComponent],
  templateUrl: './certs-attachment.component.html',
  styleUrl: './certs-attachment.component.scss'
})
export class CertsAttachmentComponent {
addEditAttachmentForm!:FormGroup ;
  submit = false ;
  accountId =''
  FileDisplay!: string | ArrayBuffer;
  files: any;
  file:any
  listOfAllFolder:any =[];
  fileName ='';
   showFiv = true;
   userPermission:any;
   name =''
   detail =''
   myFile: File[] = [];
   saveButtonShow = true;
   userName:any;
   accountName:any;
   teamName:any;
   HoldingID:any

  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<CertsAttachmentComponent>){
 
  }
  ngOnInit(): void {
    this.HoldingID = this.data.HoldingID
    
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.teamName =localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('accountName');
    
    this.getAllFileDetail()
    this.makeForm();
   
   
    
   
  }
  getAllFileDetail(){
    this.http.getAllData(ApiUrl.getListOfAllFilder).subscribe(
      data=>{
       let response  = JSON.stringify(data)
       let obj = JSON.parse(response)
       this.listOfAllFolder = obj.Folders
      }
    )
  }

  makeForm(){
    this.addEditAttachmentForm = this.fb.group({
      abc:['',[Validators.required,]],
      AccountID:[this.accountId],
      HoldingId:[this.HoldingID ,[Validators.required,]],
      // FolderID:['',[Validators.required,]],
      AttachedBy:['',[Validators.required,]],
      Description:['',[Validators.required,]],
     
      EnteredBy:[this.userName]
      
      
    });
  }
    



  get productForm() {
    return this.addEditAttachmentForm.controls;
  }


onSubmit(): void {
  this.submit = true;

  if (this.addEditAttachmentForm.invalid || this.myFile.length === 0) {
    this.addEditAttachmentForm.markAllAsTouched();
    return;
  }

  const productFormData = new FormData();

  this.myFile.forEach((file: File) => {
    productFormData.append('abc', file, file.name);
  });

  productFormData.append('AccountID', String(this.accountId));
  productFormData.append('HoldingId', String(this.HoldingID));
  productFormData.append(
    'AttachedBy',
    this.addEditAttachmentForm.get('AttachedBy')?.value || ''
  );
  productFormData.append(
    'Description',
    this.addEditAttachmentForm.get('Description')?.value || ''
  );
  productFormData.append('EnteredBy', this.userName || '');

  this._addProduct(productFormData);
}


private _addProduct(productData: FormData): void {
  this.saveButtonShow = false;

  this.http.addEditFormDataText(
    ApiUrl.uploadHolderCertificate,
    productData
  ).subscribe({
    next: (data: any) => {
      console.log('Upload Response:', data);

      this.toastr.success('Certificate uploaded successfully', 'Success', {
        timeOut: 3000
      });

      this.dialogRef.close(true);
    },

    error: (error: any) => {
      console.error('Upload Error:', error);
      console.error('Server Response:', error.error);

      this.saveButtonShow = true;

      this.toastr.error(
        'Upload failed. Please check the server response.',
        'Error',
        { timeOut: 4000 }
      );
    }
  });
}

  
  onFileUpload(event: any): void {
  const selectedFiles = Array.from(event.target.files || []) as File[];

  if (!selectedFiles.length) {
    return;
  }

  this.myFile.push(...selectedFiles);

  this.addEditAttachmentForm.get('abc')?.setValue(this.myFile);

  if (!this.addEditAttachmentForm.get('Description')?.value) {
    const fileName = selectedFiles[0].name;
    const nameWithoutExtension = fileName.replace(/\.[^/.]+$/, '');

    this.addEditAttachmentForm
      .get('Description')
      ?.setValue(nameWithoutExtension);
  }

  console.log('Selected Files:', this.myFile);
}

  

  showSuccess() {
    this.toastr.success('Save', 'Data Save' ,{
      timeOut: 3000,
    });
    this.changeLocation()
    this.showFiv = true
    
  } 




  get f() {
    return this.addEditAttachmentForm.controls; }
  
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
