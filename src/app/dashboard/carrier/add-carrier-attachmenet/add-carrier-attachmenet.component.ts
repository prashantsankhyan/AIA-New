import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { ApiUrl } from '../../../_core/apiUrl';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_service/all-api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-carrier-attachmenet',
  standalone: true,
  imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule, SpinnerComponent],
  templateUrl: './add-carrier-attachmenet.component.html',
  styleUrl: './add-carrier-attachmenet.component.scss'
})
export class AddCarrierAttachmenetComponent {
 addEditAttachmentForm!:FormGroup ;
  submit = false ;
  id:any
  FileDisplay!: string | ArrayBuffer;

  file:any
  listOfAllFolder:any =[];
  fileName ='';
   showFiv = true;
   userPermission:any;
   name =''
   detail =''
  
   saveButtonShow = true;
   userName:any;
   accountName:any;
   teamName:any;
myFile: File[] = [];
files: File | null = null;
   constructor(@Inject(MAT_DIALOG_DATA) public data:any,private route: ActivatedRoute,private fb: FormBuilder, private http:AllApiService,private toastr: ToastrService ,private cRouter:ActivatedRoute,private router: Router,public dialog: MatDialog,public dialogRef: MatDialogRef<AddCarrierAttachmenetComponent>){
 
   }
  ngOnInit(): void {
    
   this.id = this.data.id;
  
    this.teamName =localStorage.getItem('teamName');
    this.userName = sessionStorage.getItem('UserName');
    this.accountName = localStorage.getItem('CarrierName');;
    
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
      Id:[this.id ,[Validators.required,]],
      AgencyEarned:[''],
      AgencyStatement:['',],
      HowToMakePayment:[''],
      Payments:[''],
      ParmjitDocuments:[''],
       SandyDocuments:[''],
       EnteredBy:[this.userName],
       
      
     
     
      
      
    });
  }
    



  get productForm() {
    return this.addEditAttachmentForm.controls;
  }


 onSubmit(): void {

  this.submit = true;

  if (this.myFile.length === 0) {
    this.addEditAttachmentForm.get('abc')?.markAsTouched();
    return;
  }

  if (this.addEditAttachmentForm.invalid) {
    return;
  }

  const productFormData = new FormData();

  // Attach all selected files
  this.myFile.forEach(file => {
    productFormData.append('abc', file, file.name);
  });

  const formValue = this.addEditAttachmentForm.getRawValue();

  productFormData.append('Id', String(formValue.Id ?? ''));

  productFormData.append('AgencyEarned', String(formValue.AgencyEarned ?? ''));

  productFormData.append('AgencyStatement', String(formValue.AgencyStatement ?? ''));

  productFormData.append('HowToMakePayment', String(formValue.HowToMakePayment ?? ''));

  productFormData.append('Payments', String(formValue.Payments ?? ''));

  productFormData.append('ParmjitDocuments', String(formValue.ParmjitDocuments ?? ''));

  productFormData.append('SandyDocuments', String(formValue.SandyDocuments ?? ''));

  productFormData.append('EnteredBy', String(formValue.EnteredBy ?? ''));

  this._addProduct(productFormData);
}

private _addProduct(productData: FormData): void {

  this.showFiv = false;

  this.http.addEditFormDataText(
    ApiUrl.carrierUploadFiles,
    productData
  ).subscribe({

    next: (data: any) => {

      this.showFiv = true;

      console.log('Carrier attachment response:', data);

      this.toastr.success('Documents uploaded successfully', 'Success', {
        timeOut: 3000
      });

      this.dialogRef.close(true);

      this.changeLocation();

    },

    error: (error: any) => {

      this.showFiv = true;

      console.error('Carrier attachment upload error:', error);
      console.error('Response body:', error?.error);

      this.toastr.error(
        'Upload response could not be processed. Please check the API response.',
        'Upload Error',
        { timeOut: 5000 }
      );

    }

  });

}




  
 onFileUpload(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (input.files?.length) {
    this.addSelectedFiles(Array.from(input.files));
  }

  // Same file ko dobara select karne ki permission
  input.value = '';
}

onDragOver(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
}

onDragLeave(event: DragEvent): void {
  event.preventDefault();
}

onDropFiles(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();

  if (event.dataTransfer?.files.length) {
    this.addSelectedFiles(Array.from(event.dataTransfer.files));
  }
}

private addSelectedFiles(selectedFiles: File[]): void {
  selectedFiles.forEach(file => {
    const alreadyExists = this.myFile.some(
      existing =>
        existing.name === file.name &&
        existing.size === file.size &&
        existing.lastModified === file.lastModified
    );

    if (!alreadyExists) {
      this.myFile.push(file);
    }
  });

  this.files = this.myFile.length
    ? this.myFile[this.myFile.length - 1]
    : null;

  this.addEditAttachmentForm.get('abc')?.setValue(this.myFile);
  this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();
}

removeFile(index: number): void {
  this.myFile.splice(index, 1);

  this.files = this.myFile.length
    ? this.myFile[this.myFile.length - 1]
    : null;

  this.addEditAttachmentForm.get('abc')?.setValue(this.myFile);
  this.addEditAttachmentForm.get('abc')?.updateValueAndValidity();
}

formatFileSize(size: number): string {
  if (size < 1024) return size + ' B';
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';

  return (size / (1024 * 1024)).toFixed(2) + ' MB';
}

getFileIcon(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'pdf':
      return 'fa-file-pdf-o';

    case 'doc':
    case 'docx':
      return 'fa-file-word-o';

    case 'xls':
    case 'xlsx':
      return 'fa-file-excel-o';

    case 'ppt':
    case 'pptx':
      return 'fa-file-powerpoint-o';

    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
      return 'fa-file-image-o';

    case 'eml':
    case 'msg':
    case 'email':
      return 'fa-envelope-o';

    default:
      return 'fa-file-o';
  }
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
