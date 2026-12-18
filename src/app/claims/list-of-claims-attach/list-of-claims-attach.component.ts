
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { Router } from '@angular/router';
import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';
import { AddListOfClaimsAttachComponent } from './add-list-of-claims-attach/add-list-of-claims-attach.component';

@Component({
  selector: 'app-list-of-claims-attach',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    RouterLink,
    MaterialModule,
    SpinnerComponent
  ],
  templateUrl: './list-of-claims-attach.component.html',
  styleUrl: './list-of-claims-attach.component.scss'
})
export class ListOfClaimsAttachComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];

  searchTerm = '';

  accountId = '';
  teamName: any;

  constructor(
    private http: AllApiService,
    public dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();

  }

  // =====================================
  // GET ALL ATTACHMENTS
  // =====================================

  getAllFile(): void {

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAttachfileOfClaim,
      this.accountId
    ).subscribe({

      next: (response: any) => {

        const obj =
          typeof response === 'string'
            ? JSON.parse(response)
            : response;

        this.listOfAllFatchData =
          Array.isArray(obj?.attachmentDetail)
            ? obj.attachmentDetail
            : [];

        // Latest uploaded first
        this.listOfAllFatchData.sort(
          (a: any, b: any) =>
            new Date(b.attachmentDate || 0).getTime() -
            new Date(a.attachmentDate || 0).getTime()
        );

        console.log(
          'Claim Attachments:',
          this.listOfAllFatchData
        );

        this.showSpiner = false;

      },

      error: (error: any) => {

        console.error('Attachment API Error:', error);

        this.listOfAllFatchData = [];

        this.showSpiner = false;

      }

    });

  }

  // =====================================
  // SEARCH
  // =====================================

  get filteredAttachments(): any[] {

    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.listOfAllFatchData;
    }

    return this.listOfAllFatchData.filter((item: any) => {

      const searchableValues = [

        item.fileName,
        item.fileType,
        item.description,
        item.policyType,
        item.teamName,
        item.enteredBy,
        item.attachedBy,
        item.transactionType,
        item.accountID,
        item.fileID,
        item.attachmentDate

      ];

      return searchableValues.some(value =>
        String(value ?? '').toLowerCase().includes(term)
      );

    });

  }

  // =====================================
  // TOTAL FILE SIZE
  // =====================================

  get totalFileSize(): number {

    return this.listOfAllFatchData.reduce(
      (total: number, item: any) =>
        total + Number(item.fileSizeInBytes || 0),
      0
    );

  }

  formatFileSize(size: number): string {

    if (!size) return '0 KB';

    if (size < 1024) {
      return size + ' B';
    }

    if (size < 1024 * 1024) {
      return (size / 1024).toFixed(2) + ' KB';
    }

    return (size / (1024 * 1024)).toFixed(2) + ' MB';

  }

  // =====================================
  // FILE ICON
  // =====================================

  getFileIcon(fileType: string): string {

    const type = String(fileType || '').toLowerCase();

    switch (type) {

      case '.pdf':
        return 'picture_as_pdf';

      case '.xlsx':
      case '.xls':
      case '.csv':
        return 'table_chart';

      case '.doc':
      case '.docx':
        return 'description';

      case '.ppt':
      case '.pptx':
        return 'slideshow';

      case '.jpg':
      case '.jpeg':
      case '.png':
      case '.gif':
        return 'image';

      case '.txt':
        return 'text_snippet';

      default:
        return 'insert_drive_file';

    }

  }

  getFileClass(fileType: string): string {

    const type = String(fileType || '').toLowerCase();

    if (type === '.pdf') return 'pdf-file';

    if (['.xlsx', '.xls', '.csv'].includes(type)) {
      return 'excel-file';
    }

    if (['.doc', '.docx'].includes(type)) {
      return 'word-file';
    }

    if (['.jpg', '.jpeg', '.png', '.gif'].includes(type)) {
      return 'image-file';
    }

    return 'default-file';

  }

  // =====================================
  // DOWNLOAD FILE
  // =====================================

  onRowClick(file: any): void {

    if (!file?.fileUrl) {

      console.error('File URL not found:', file);

      return;

    }

    window.open(file.fileUrl, '_blank');

  }

  downloadFile(file: any, event: Event): void {

    event.stopPropagation();

    if (!file?.fileUrl) {

      return;

    }

    const link = document.createElement('a');

    link.href = file.fileUrl;
    link.download = file.fileName || 'Attachment';

    link.target = '_blank';

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

  }

  get totalDocuments(): number {
  return Array.isArray(this.listOfAllFatchData)
    ? this.listOfAllFatchData.length
    : 0;
}
get pdfCount(): number {
  return this.listOfAllFatchData.filter(
    (item: any) => String(item.fileType || '').toLowerCase() === '.pdf'
  ).length;
}
  // =====================================
  // ADD ATTACHMENT
  // =====================================

  addEditAttachement(): void {

    const dialogRef = this.dialog.open(
      AddListOfClaimsAttachComponent,
      {
        width: '800px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        minHeight: '400px',
        disableClose: true,
        autoFocus: false,
        panelClass: 'claim-attachment-dialog'
      }
    );

    dialogRef.afterClosed().subscribe((result: any) => {

      if (result === true) {

        this.getAllFile();

      }

    });

  }

 backGack(): void {
  this.router.navigate(['/claims/listOfClaims']);
}
}
