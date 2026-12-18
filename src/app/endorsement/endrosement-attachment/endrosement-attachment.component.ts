
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { AllApiService } from '../../_service/all-api.service';
import { ApiUrl } from '../../_core/apiUrl';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SeachEndAttachPipe } from '../seach-end-attach.pipe';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AddEndrosementAttachmentComponent } from './add-endrosement-attachment/add-endrosement-attachment.component';

@Component({
  selector: 'app-endrosement-attachment',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    SeachEndAttachPipe,
    RouterLink,
    SpinnerComponent
  ],
  templateUrl: './endrosement-attachment.component.html',
  styleUrl: './endrosement-attachment.component.scss'
})
export class EndrosementAttachmentComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];

  accountId = '';
  accountName = '';
  teamName: any;
  sortColumn: string = 'AttachmentDate';
sortDirection: 'asc' | 'desc' = 'desc';

searchCriteria = {
  TeamName: '',
  FileName: '',
  Description: '',
  AttachmentDate: '',
  EnteredBy: '',
  PolicyType: ''
};

  constructor(
    private http: AllApiService,
    private router: Router,
    public dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    this.http.listen().subscribe(() => {
      this.getAllFile();
    });
  }

  ngOnInit(): void {
    const storedAccountId = localStorage.getItem('accountId') || '';

    try {
      this.accountId = JSON.parse(storedAccountId);
    } catch {
      this.accountId = storedAccountId;
    }

    this.accountName = localStorage.getItem('accountName') || '';
    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();
  }

  getAllFile(): void {
    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllAttachmetOfPolicyAndEndrosement,
      this.accountId
    ).subscribe({
      next: (data: any) => {

        // API response uses lowercase property names
        const attachments = data?.attachmentDetail || data?.AttachmentDetail || [];

        // Normalize API response for existing HTML and search pipe
        this.listOfAllFatchData = attachments.map((item: any) => ({
          FileID: item.fileID ?? item.FileID,
          AccountID: item.accountID ?? item.AccountID,
          FolderID: item.folderID ?? item.FolderID,
          FileName: item.fileName ?? item.FileName ?? '',
          FilePath: item.filePath ?? item.FilePath ?? '',
          FileType: item.fileType ?? item.FileType ?? '',
          FileSizeInBytes: item.fileSizeInBytes ?? item.FileSizeInBytes ?? 0,
          AttachmentDate: item.attachmentDate ?? item.AttachmentDate,
          AttachedBy: item.attachedBy ?? item.AttachedBy ?? '',
          FileUrl: item.fileUrl ?? item.FileUrl ?? '',
          Description: item.description ?? item.Description ?? '',
          EnteredBy: item.enteredBy ?? item.EnteredBy ?? '',
          TeamName: item.teamName ?? item.TeamName ?? '',
          PolicyType: item.policyType ?? item.PolicyType ?? '',
          TransactionType: item.transactionType ?? item.TransactionType ?? '',
          Binding: item.binding ?? item.Binding ?? '',
          Policies: item.policies ?? item.Policies ?? '',
          Proposal: item.proposal ?? item.Proposal ?? '',
          Bors: item.bors ?? item.Bors ?? '',
          Notice: item.notice ?? item.Notice ?? ''
        }));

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

  addEditAttachement(): void {

    const dialogRef = this.dialog.open(AddEndrosementAttachmentComponent, {
      width: '950px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      height: 'auto',
      disableClose: true,
      autoFocus: false,
      data: {
        accountId: this.accountId,
        accountName: this.accountName
      }
    });

    dialogRef.afterClosed().subscribe(() => {
      this.getAllFile();
    });
  }

 

sortData(column: string): void {

  if (this.sortColumn === column) {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    this.sortColumn = column;
    this.sortDirection = column === 'AttachmentDate' ? 'desc' : 'asc';
  }

  this.applySorting();
}

applySorting(): void {

  this.listOfAllFatchData = [...this.listOfAllFatchData].sort((a: any, b: any) => {

    let valueA = a[this.sortColumn];
    let valueB = b[this.sortColumn];

    if (this.sortColumn === 'AttachmentDate') {

      valueA = valueA ? new Date(valueA).getTime() : 0;
      valueB = valueB ? new Date(valueB).getTime() : 0;

    } else {

      valueA = (valueA || '').toString().toLowerCase();
      valueB = (valueB || '').toString().toLowerCase();

    }

    let result = 0;

    if (valueA > valueB) {
      result = 1;
    } else if (valueA < valueB) {
      result = -1;
    }

    return this.sortDirection === 'asc' ? result : -result;

  });

}
  onRowClick(file: any): void {

    if (!file?.FileUrl) {
      console.error('File URL not found:', file);
      return;
    }

    const link = document.createElement('a');
    link.href = file.FileUrl;
    link.download = file.FileName || 'attachment';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

clearSearch(): void {
  this.searchCriteria = {
    TeamName: '',
    FileName: '',
    Description: '',
    AttachmentDate: '',
    EnteredBy: '',
    PolicyType: ''
  };
}

  goBack(): void {
    this.router.navigate(['/endorsement/endrosementDetail']);
  }

}
