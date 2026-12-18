
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { HttpClientModule } from '@angular/common/http';

import { MaterialModule } from '../../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { AddEditAttachmentComponent } from '../add-edit-attachment/add-edit-attachment.component';
import { ApiUrl } from '../../../_core/apiUrl';
import { AllApiService } from '../../../_service/all-api.service';
import { SrachSaleAttachemntPipe } from '../srach-sale-attachemnt.pipe';

@Component({
  selector: 'app-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    FormsModule,
    SrachSaleAttachemntPipe,
    MaterialModule,
    HttpClientModule,
    SpinnerComponent
  ],
  templateUrl: './attachment.component.html',
  styleUrl: './attachment.component.scss'
})
export class AttachmentComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];

  accountId: any = '';
  accountName = '';
  teamName: any;

  MarkedPolicyId: any;
  ChildPolicyID: any;
  IsChildPolicyExist: any;
  EndorsementID: any;

  searchCriteria = {
    FileName: '',
    Description: '',
    AttachmentDate: '',
    EnteredBy: '',
    PolicyType: ''
  };

  constructor(
    private http: AllApiService,
    public dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    this.http.listen().subscribe(() => {
      this.getAllFile();
    });
  }

  ngOnInit(): void {

    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.accountName = localStorage.getItem('accountName') || '';
    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();
  }

  getAllFile(): void {

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllFatchData,
      this.accountId
    ).subscribe({

      next: (data: any) => {

        let response = data;

        // Handle string or object response
        if (typeof response === 'string') {
          try {
            response = JSON.parse(response);
          } catch {
            response = {};
          }
        }

        // API response uses lowercase attachmentDetail
        const attachments =
          response?.attachmentDetail ??
          response?.AttachmentDetail ??
          [];

        // Normalize API fields for existing search pipe/template
        this.listOfAllFatchData = attachments.map((item: any) => ({
          FileID: item.fileID ?? item.FileID,
          AccountID: item.accountID ?? item.AccountID,
          FileName: item.fileName ?? item.FileName ?? '',
          FilePath: item.filePath ?? item.FilePath ?? '',
          FileType: item.fileType ?? item.FileType ?? '',
          FileSizeInBytes: item.fileSizeInBytes ?? item.FileSizeInBytes ?? 0,
          AttachmentDate: item.attachmentDate ?? item.AttachmentDate,
          AttachedBy: item.attachedBy ?? item.AttachedBy ?? '',
          FileUrl: item.fileUrl ?? item.FileUrl ?? '',
          Description: item.description ?? item.Description ?? '',
          EnteredBy: item.enteredBy ?? item.EnteredBy ?? '',
          TeamName: item.teamName ?? item.TeamName ?? ''
        }));

        this.showSpiner = false;
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Attachment List Error:', error);
        this.listOfAllFatchData = [];
        this.showSpiner = false;
        this.cdr.detectChanges();
      }

    });
  }

  updateSearchCriteria(criteria: any): void {
    this.searchCriteria = {
      ...this.searchCriteria,
      ...criteria
    };

    this.cdr.markForCheck();
  }

  onAttachmentDateChange(value: string): void {
    this.updateSearchCriteria({ AttachmentDate: value });
  }

  onDescriptionChange(value: string): void {
    this.updateSearchCriteria({ Description: value });
  }

  onEnteredByChange(value: string): void {
    this.updateSearchCriteria({ EnteredBy: value });
  }

  onFileNameChange(value: string): void {
    this.updateSearchCriteria({ FileName: value });
  }

  onPolicyTypeChange(value: string): void {
    this.updateSearchCriteria({ PolicyType: value });
  }

  addEditAttachement(): void {

    const dialogRef = this.dialog.open(AddEditAttachmentComponent, {
      width: '800px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      height: 'auto',
      panelClass: 'attachment-dialog',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllFile();
      }
    });
  }

  onRowClick(file: any): void {

    if (!file?.FileUrl) {
      return;
    }

    window.open(file.FileUrl, '_blank');
  }

  downloadFile(file: any): void {

    if (!file?.FileUrl) {
      return;
    }

    const link = document.createElement('a');
    link.href = file.FileUrl;
    link.download = file.FileName || 'attachment';
    link.target = '_blank';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  getFileIcon(fileName: string): string {

    const extension = fileName?.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'pdf':
        return 'fa-file-pdf';

      case 'xls':
      case 'xlsx':
        return 'fa-file-excel';

      case 'doc':
      case 'docx':
        return 'fa-file-word';

      case 'ppt':
      case 'pptx':
        return 'fa-file-powerpoint';

      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'fa-file-image';

      case 'wav':
      case 'mp3':
        return 'fa-file-audio';

      default:
        return 'fa-file-alt';
    }
  }

  formatFileSize(bytes: number): string {

    if (!bytes) {
      return '0 KB';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
}
