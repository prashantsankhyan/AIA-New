
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AllApiService } from '../../../_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../../_core/apiUrl';
import { AddCarrierAttachmenetComponent } from '../add-carrier-attachmenet/add-carrier-attachmenet.component';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../../sharingModule/material/material.module';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-view-carrier-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    FormsModule,
    RouterLink,
    MaterialModule,
    HttpClientModule,
    SpinnerComponent
  ],
  templateUrl: './view-carrier-attachment.component.html',
  styleUrl: './view-carrier-attachment.component.scss'
})
export class ViewCarrierAttachmentComponent implements OnInit {

  showSpiner = true;
  listOfAllFatchData: any[] = [];
  id: any;
  searchTerm = '';
  teamName: any;

  constructor(
    private route: ActivatedRoute,
    private http: AllApiService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    this.http.listen().subscribe(() => {
      this.getAllFile();
    });
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    this.teamName = localStorage.getItem('teamName');
    this.getAllFile();
  }

  getAllFile(): void {
    this.showSpiner = true;

    this.http.getAllDataId(ApiUrl.getCarrilerUploadFile, this.id)
      .subscribe({
        next: (data: any) => {
          // API response camelCase hai
          this.listOfAllFatchData = data?.attachmentDetail || [];

          // Latest uploaded file first
          this.listOfAllFatchData.sort(
            (a: any, b: any) =>
              new Date(b.enteredDate || 0).getTime() -
              new Date(a.enteredDate || 0).getTime()
          );

          this.showSpiner = false;
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          console.error('Attachment API Error:', error);
          this.listOfAllFatchData = [];
          this.showSpiner = false;
          this.cdr.detectChanges();
        }
      });
  }

  get filteredAttachments(): any[] {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.listOfAllFatchData;
    }

    return this.listOfAllFatchData.filter((item: any) => {
      const searchableValues = [
        item.fileName,
        item.fileType,
        item.agencyEarned,
        item.agencyStatement,
        item.howToMakePayment,
        item.payments,
        item.parmjitDocuments,
        item.sandyDocuments,
        item.enteredBy,
        item.enteredDate,
        item.fileSizeInBytes
      ];

      return searchableValues.some(value =>
        value !== null &&
        value !== undefined &&
        String(value).toLowerCase().includes(term)
      );
    });
  }

  getFileIcon(fileName: string): string {
    const extension = fileName?.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'pdf': return 'fa-file-pdf-o';
      case 'doc':
      case 'docx': return 'fa-file-word-o';
      case 'xls':
      case 'xlsx': return 'fa-file-excel-o';
      case 'ppt':
      case 'pptx': return 'fa-file-powerpoint-o';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'fa-file-image-o';
      case 'eml':
      case 'msg':
      case 'email': return 'fa-envelope-o';
      default: return 'fa-file-o';
    }
  }

  getFileClass(fileName: string): string {
    const extension = fileName?.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'pdf': return 'pdf';
      case 'doc':
      case 'docx': return 'word';
      case 'xls':
      case 'xlsx': return 'excel';
      case 'ppt':
      case 'pptx': return 'powerpoint';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'image';
      case 'eml':
      case 'msg':
      case 'email': return 'email';
      default: return 'other';
    }
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 KB';

    if (bytes < 1024) {
      return bytes + ' B';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  onRowClick(file: any): void {
    if (!file?.fileUrl) {
      return;
    }

    // API already returns HTTPS URL
    window.open(file.fileUrl, '_blank', 'noopener,noreferrer');
  }

  addEditAttachement(): void {
    const dialogRef = this.dialog.open(AddCarrierAttachmenetComponent, {
      width: '800px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      disableClose: true,
      data: {
        id: this.id
      }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.getAllFile();
      }
    });
  }

  trackByFile(index: number, item: any): any {
    return item.fileID || index;
  }
}
