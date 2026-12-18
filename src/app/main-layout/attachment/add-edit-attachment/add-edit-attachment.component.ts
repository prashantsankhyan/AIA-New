import { Component, Inject } from '@angular/core';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { ApiUrl } from '../../../_core/apiUrl';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-attachment',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule, SpinnerComponent],
  templateUrl: './add-edit-attachment.component.html',
  styleUrl: './add-edit-attachment.component.scss'
})
export class AddEditAttachmentComponent {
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

  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<AddEditAttachmentComponent>){
 
  }
  ngOnInit(): void {
    
    this.accountId = JSON.parse(localStorage.getItem('accountId')||'{}') 
    this.teamName =localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('accountName');
    this.userName = sessionStorage.getItem('UserName')
   
    if(this.userName == null){
      this.router.navigate(['/login'])
      this.dialogRef.close();
  }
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
      AccountID:[this.accountId ,[Validators.required,]],
      // FolderID:['',[Validators.required,]],
      AttachedBy:['jj',],
      Description:['',[Validators.required,]],
      EnteredBy:[this.userName],
      TeamName:['']
      
      
    });
  }
    



  get productForm() {
    return this.addEditAttachmentForm.controls;
  }


onSubmit(): void {

  this.submit = true;

  if (this.addEditAttachmentForm.invalid || this.myFile.length === 0) {
    return;
  }

  this.showFiv = false;

  const productFormData = new FormData();

  this.myFile.forEach(file => {
    productFormData.append('abc', file, file.name);
  });

  productFormData.append('AccountID', String(this.accountId));
  productFormData.append('AttachedBy', String(this.addEditAttachmentForm.get('AttachedBy')?.value || ''));
  productFormData.append('Description', String(this.addEditAttachmentForm.get('Description')?.value || ''));
  productFormData.append('EnteredBy', String(this.userName || ''));
  productFormData.append('TeamName', String(this.teamName || ''));

  this._addProduct(productFormData);
}



 private _addProduct(productData: FormData): void {

  this.http.addEditFormDataText(
    ApiUrl.addEditFileAttachment,
    productData
  ).subscribe({

    next: (data: any) => {

      console.log('Upload API Response:', data);

      this.toastr.success('File uploaded successfully', 'Success', {
        timeOut: 3000
      });

      this.showFiv = true;
      this.dialogRef.close(true);
      this.changeLocation();
    },

    error: (error: any) => {

      console.error('Upload Error:', error);
      console.error('Status:', error.status);
      console.error('Response Body:', error.error);

      this.showFiv = true;

      this.toastr.error(
        'File upload response error. Please check API response.',
        'Upload Failed'
      );
    }

  });
}

  


isDragging = false;



onDragOver(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  this.isDragging = true;
}

onDragLeave(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  this.isDragging = false;
}

onFileDrop(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();

  this.isDragging = false;

  const files = event.dataTransfer?.files;

  if (files && files.length > 0) {
    this.addSelectedFiles(Array.from(files));
  }
}

onFileUpload(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (input.files && input.files.length > 0) {
    this.addSelectedFiles(Array.from(input.files));
  }

  input.value = '';
}

addSelectedFiles(files: File[]): void {

  const allowedExtensions = [
    'xlsx', 'xls', 'doc', 'docx',
    'ppt', 'pptx', 'txt', 'pdf', 'wav'
  ];

  const validFiles = files.filter(file => {
    const extension = file.name.split('.').pop()?.toLowerCase();

    return !!extension && (
      allowedExtensions.includes(extension) ||
      file.type.startsWith('image/')
    );
  });

  this.myFile = [...this.myFile, ...validFiles];

  this.addEditAttachmentForm.patchValue({
    abc: this.myFile.length ? this.myFile : null
  });

  this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();
}

removeFile(index: number): void {

  this.myFile = this.myFile.filter((_, i) => i !== index);

  this.addEditAttachmentForm.patchValue({
    abc: this.myFile.length ? this.myFile : null
  });

  this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();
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
