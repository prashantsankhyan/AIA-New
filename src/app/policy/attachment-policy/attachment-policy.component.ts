
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';

import { PolicyNavComponent } from '../policy-nav/policy-nav.component';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AddEditPolicyAttachementComponent } from './add-edit-policy-attachement/add-edit-policy-attachement.component';

import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';

@Component({
  selector: 'app-attachment-policy',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    RouterLink,
    PolicyNavComponent,
    MaterialModule,
    HttpClientModule,
    SpinnerComponent
  ],
  templateUrl: './attachment-policy.component.html',
  styleUrl: './attachment-policy.component.scss'
})
export class AttachmentPolicyComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];
  searchTerm = '';

  accountId = '';
  teamName: any;

  constructor(
    private http: AllApiService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    const storedAccountId = localStorage.getItem('accountId');

    try {
      this.accountId = storedAccountId
        ? String(JSON.parse(storedAccountId))
        : '';
    } catch {
      this.accountId = storedAccountId || '';
    }

    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();
  }

  // Get all attachments
  getAllFile(): void {
    this.showSpiner = true;

    this.http
      .getAllDataId(
        ApiUrl.getAllAttachmetOfPolicyAndEndrosement,
        this.accountId
      )
      .subscribe({
        next: (data: any) => {
          try {
            const response =
              typeof data === 'string' ? JSON.parse(data) : data;

            // API response: attachmentDetail
            this.listOfAllFatchData =
              response?.attachmentDetail ||
              response?.AttachmentDetail ||
              [];

            // Latest attachment first
            this.listOfAllFatchData.sort(
              (a: any, b: any) =>
                new Date(b.attachmentDate || 0).getTime() -
                new Date(a.attachmentDate || 0).getTime()
            );

          } catch (error) {
            console.error('Attachment response parsing error:', error);
            this.listOfAllFatchData = [];
          }

          this.showSpiner = false;
        },
        error: (error: any) => {
          console.error('Get attachments API error:', error);
          this.listOfAllFatchData = [];
          this.showSpiner = false;
        }
      });
  }

  // Total attachment count
  get totalFiles(): number {
    return this.listOfAllFatchData.length;
  }

  // Search in all attachment fields
  get filteredAttachments(): any[] {
    if (!this.searchTerm?.trim()) {
      return this.listOfAllFatchData;
    }

    const term = this.searchTerm.toLowerCase().trim();

    return this.listOfAllFatchData.filter((item: any) =>
      Object.keys(item).some(key => {
        const value = item[key];

        if (value === null || value === undefined) {
          return false;
        }

        if (key.toLowerCase() === 'attachmentdate') {
          const date = new Date(value);

          if (!isNaN(date.getTime())) {
            const formattedDate =
              ('0' + (date.getMonth() + 1)).slice(-2) + '/' +
              ('0' + date.getDate()).slice(-2) + '/' +
              date.getFullYear();

            if (formattedDate.includes(term)) {
              return true;
            }
          }
        }

        return String(value).toLowerCase().includes(term);
      })
    );
  }

  // File icon based on extension
  getFileIcon(fileType: string): string {
    const type = (fileType || '').toLowerCase();

    if (type.includes('pdf')) return 'fa-file-pdf';
    if (type.includes('doc')) return 'fa-file-word';
    if (type.includes('xls')) return 'fa-file-excel';
    if (type.includes('ppt')) return 'fa-file-powerpoint';
    if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'].some(x => type.includes(x))) {
      return 'fa-file-image';
    }
    if (type.includes('txt')) return 'fa-file-alt';
    if (type.includes('wav') || type.includes('mp3')) return 'fa-file-audio';

    return 'fa-file';
  }

  // Format file size
  formatFileSize(bytes: number): string {
    if (!bytes || bytes <= 0) return '0 KB';

    if (bytes < 1024) {
      return bytes + ' Bytes';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  // Open / download attachment
  onRowClick(file: any): void {
    if (!file?.fileUrl) {
      console.error('File URL not found:', file);
      return;
    }

    const fileUrl = file.fileUrl.replace(/^http:\/\//i, 'https://');

    const link = document.createElement('a');
    link.href = fileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = file.fileName || 'attachment';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Add attachment dialog
  addEditAttachement(): void {
    const dialogRef = this.dialog.open(
      AddEditPolicyAttachementComponent,
      {
        width: '1200px',
        maxWidth: '96vw',
        height: 'auto',
        maxHeight: '95vh',
        autoFocus: false,
        disableClose: true
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllFile();
      }
    });
  }
}
