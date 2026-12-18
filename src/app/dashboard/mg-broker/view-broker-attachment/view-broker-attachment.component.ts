
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AllApiService } from '../../../_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

import { AddBrokerAttachmentComponent } from '../add-broker-attachment/add-broker-attachment.component';

@Component({
  selector: 'app-view-broker-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    FormsModule,
    RouterLink,
    MaterialModule,
    SpinnerComponent
  ],
  templateUrl: './view-broker-attachment.component.html',
  styleUrl: './view-broker-attachment.component.scss'
})
export class ViewBrokerAttachmentComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];

  id: any;

  accountName = '';

  searchTerm = '';

  teamName: any;

  constructor(
    private route: ActivatedRoute,
    private http: AllApiService,
    public dialog: MatDialog
  ) {

    // Refresh when application service broadcasts a change
    this.http.listen().subscribe((m: any) => {
      this.getAllFile();
    });

  }

  ngOnInit(): void {

    this.id = this.route.snapshot.paramMap.get('id');

    this.teamName = localStorage.getItem('teamName');

    // Get broker name
    const savedBrokerName = localStorage.getItem('brokerName');

    if (savedBrokerName) {
      try {
        this.accountName = JSON.parse(savedBrokerName);
      } catch {
        this.accountName = savedBrokerName;
      }
    }

    this.getAllFile();

  }

  // ==========================================
  // GET ALL BROKER ATTACHMENTS
  // ==========================================

  getAllFile(): void {

    this.showSpiner = true;

    this.http
      .getAllDataId(ApiUrl.getBrokerUploadFile, this.id)
      .subscribe({

        next: (data: any) => {

          this.showSpiner = false;

          const obj = data || {};

          this.listOfAllFatchData =
            obj.AttachmentDetail ||
            obj.attachmentDetail ||
            [];

          // Latest uploaded files first
          this.listOfAllFatchData.sort(
            (a: any, b: any) => {

              const dateA = new Date(
                a.EnteredDate || 0
              ).getTime();

              const dateB = new Date(
                b.EnteredDate || 0
              ).getTime();

              return dateB - dateA;

            }
          );

        },

        error: (error: any) => {

          console.error('Broker attachment error:', error);

          this.showSpiner = false;

          this.listOfAllFatchData = [];

        }

      });

  }

  // ==========================================
  // SEARCH ATTACHMENTS
  // ==========================================

  get filteredAttachments(): any[] {

    if (!this.searchTerm?.trim()) {
      return this.listOfAllFatchData;
    }

    const term = this.searchTerm.toLowerCase().trim();

    return this.listOfAllFatchData.filter((item: any) => {

      return Object.keys(item).some((key: string) => {

        const value = item[key];

        if (value === null || value === undefined) {
          return false;
        }

        // Date formatting for search
        if (
          key.toLowerCase() === 'entereddate' ||
          key.toLowerCase() === 'attachmentdate'
        ) {

          const date = new Date(value);

          if (!isNaN(date.getTime())) {

            const formattedDate =
              ('0' + (date.getMonth() + 1)).slice(-2) + '/' +
              ('0' + date.getDate()).slice(-2) + '/' +
              date.getFullYear();

            return formattedDate.toLowerCase().includes(term);

          }

        }

        return String(value).toLowerCase().includes(term);

      });

    });

  }

  // ==========================================
  // FILE ICON
  // ==========================================

  getFileIcon(fileName: string): string {

    const extension = fileName?.split('.').pop()?.toLowerCase();

    switch (extension) {

      case 'pdf':
        return 'fa fa-file-pdf-o';

      case 'doc':
      case 'docx':
        return 'fa fa-file-word-o';

      case 'xls':
      case 'xlsx':
        return 'fa fa-file-excel-o';

      case 'ppt':
      case 'pptx':
        return 'fa fa-file-powerpoint-o';

      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return 'fa fa-file-image-o';

      case 'txt':
        return 'fa fa-file-text-o';

      case 'wav':
      case 'mp3':
        return 'fa fa-file-audio-o';

      case 'zip':
      case 'rar':
        return 'fa fa-file-archive-o';

      default:
        return 'fa fa-file-o';

    }

  }

  // ==========================================
  // DOWNLOAD FILE
  // ==========================================

  onRowClick(file: any): void {

    if (!file?.fileUrl) {
      console.error('File URL not found.');
      return;
    }

    const fileUrl = file.fileUrl.replace(
      /^http:\/\//i,
      'https://'
    );

    const link = document.createElement('a');

    link.href = fileUrl;
    link.download = file.fileName || 'Attachment';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

  }

  // ==========================================
  // ADD ATTACHMENT DIALOG
  // ==========================================

  addEditAttachement(): void {

    const dialogRef = this.dialog.open(
      AddBrokerAttachmentComponent,
      {
        width: '850px',
        height: '85vh',
        maxWidth: '95vw',
        maxHeight: '95vh',
        disableClose: true,

        data: {
          id: this.id
        }
      }
    );

    dialogRef.afterClosed().subscribe((result: any) => {

      if (result) {
        this.getAllFile();
      }

    });

  }

}
