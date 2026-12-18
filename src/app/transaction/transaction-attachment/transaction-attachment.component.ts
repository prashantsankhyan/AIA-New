
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { HttpClientModule } from '@angular/common/http';

import { TransactionNavBarComponent } from '../transaction-nav-bar/transaction-nav-bar.component';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';

import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';

import { AddEditTransactionAttachmentComponent } from './add-edit-transaction-attachment/add-edit-transaction-attachment.component';
import { SearchTransactionAttachemnPipe } from '../search-transaction-attachemn.pipe';

@Component({
  selector: 'app-transaction-attachment',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    FormsModule,
    TransactionNavBarComponent,
    RouterLink,
    MaterialModule,
    HttpClientModule,
    SpinnerComponent,
    SearchTransactionAttachemnPipe
  ],
  templateUrl: './transaction-attachment.component.html',
  styleUrl: './transaction-attachment.component.scss'
})
export class TransactionAttachmentComponent implements OnInit {

  showSpiner = true;

  listOfAllFatchData: any[] = [];

  accountId: any = '';
  accountName: string = '';

  MarkedPolicyId: any;
  ChildPolicyID: any;
  IsChildPolicyExist: any;
  EndorsementID: any;

  searchTerm: string = '';
  teamName: any;

  searchCriteria = {
    PolicyType: '',
    AttachedBy: '',
    TransactionType: '',
    AttachmentDate: ''
  };

  constructor(
    private http: AllApiService,
    private router: Router,
    public dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {

    // Listen for attachment refresh events
    this.http.listen().subscribe((m: any) => {
      console.log('Attachment refresh event:', m);
      this.getAllFile();
    });

  }

  // ==========================================
  // COMPONENT INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    const storedAccountId = localStorage.getItem('accountId');

    this.accountId = storedAccountId
      ? JSON.parse(storedAccountId)
      : '';

    this.accountName = localStorage.getItem('accountName') || '';
    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();

  }

  // ==========================================
  // GET ALL ATTACHMENTS
  // ==========================================

  getAllFile(): void {

    if (!this.accountId) {
      console.error('Account ID not found.');
      this.showSpiner = false;
      this.listOfAllFatchData = [];
      return;
    }

    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllTransactionFileByAccountId,
      this.accountId
    ).subscribe({

      next: (data: any) => {

        console.log('Attachment API Response:', data);

        const attachments =
          data?.attachmentDetail ??
          data?.AttachmentDetail ??
          data?.data?.attachmentDetail ??
          [];

        this.listOfAllFatchData = Array.isArray(attachments)
          ? attachments
          : [];

        // Latest attachments first
        this.listOfAllFatchData.sort((a: any, b: any) => {

          const dateA = new Date(
            a.attachmentDate || a.AttachmentDate || 0
          ).getTime();

          const dateB = new Date(
            b.attachmentDate || b.AttachmentDate || 0
          ).getTime();

          return dateB - dateA;

        });

        this.showSpiner = false;
        this.cdr.detectChanges();

      },

      error: (error: any) => {

        console.error('Get Attachment API Error:', error);

        this.listOfAllFatchData = [];
        this.showSpiner = false;

        this.cdr.detectChanges();

      }

    });

  }

  // ==========================================
  // SEARCH CRITERIA
  // ==========================================

  updateSearchCriteria(criteria: any): void {

    this.searchCriteria = {
      ...this.searchCriteria,
      ...criteria
    };

    this.cdr.markForCheck();

  }

  onPolicyTypeChange(value: string): void {
    this.updateSearchCriteria({ PolicyType: value });
  }

  onnewTransactionTypeChange(value: string): void {
    this.updateSearchCriteria({ TransactionType: value });
  }

  onAttachedByChange(value: string): void {
    this.updateSearchCriteria({ AttachedBy: value });
  }

  onAttachmentDateChange(value: string): void {
    this.updateSearchCriteria({ AttachmentDate: value });
  }

  // ==========================================
  // FILTER ATTACHMENTS
  // ==========================================

  get filteredAttachments(): any[] {

    if (!this.searchTerm || !this.searchTerm.trim()) {
      return this.listOfAllFatchData;
    }

    const term = this.searchTerm.toLowerCase().trim();

    return this.listOfAllFatchData.filter((item: any) => {

      return Object.keys(item).some((key: string) => {

        const value = item[key];

        if (value === null || value === undefined) {
          return false;
        }

        if (key === 'attachmentDate' || key === 'AttachmentDate') {

          const date = new Date(value);

          if (isNaN(date.getTime())) {
            return false;
          }

          const formattedDate =
            ('0' + (date.getMonth() + 1)).slice(-2) + '/' +
            ('0' + date.getDate()).slice(-2) + '/' +
            date.getFullYear();

          return formattedDate.includes(term);

        }

        return value.toString().toLowerCase().includes(term);

      });

    });

  }

  // ==========================================
  // DOWNLOAD / OPEN ATTACHMENT
  // ==========================================

  onRowClick(file: any): void {

    if (!file) {
      console.error('Attachment data not found.');
      return;
    }

    const fileUrl = file.fileUrl || file.FileUrl;
    const fileName = file.fileName || file.FileName || 'Attachment';

    if (!fileUrl) {
      console.error('File URL not found:', file);
      return;
    }

    const httpsFileUrl = fileUrl.replace(/^http:\/\//i, 'https://');

    const link = document.createElement('a');

    link.href = httpsFileUrl;
    link.download = fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  }

  // ==========================================
  // GET ATTACHMENT FILE ICON
  // ==========================================

  getAttachmentIcon(file: string): string {

    const extension = (file || '')
      .split('.')
      .pop()
      ?.toLowerCase();

    switch (extension) {

      case 'pdf':
        return 'fas fa-file-pdf text-danger';

      case 'doc':
      case 'docx':
        return 'fas fa-file-word text-primary';

      case 'xls':
      case 'xlsx':
        return 'fas fa-file-excel text-success';

      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'fas fa-file-image text-info';

      case 'txt':
        return 'fas fa-file-alt text-secondary';

      default:
        return 'fas fa-file text-secondary';

    }

  }

  // ==========================================
  // FORMAT FILE SIZE
  // ==========================================

  formatFileSize(size: number): string {

    if (!size || size <= 0) {
      return '0 KB';
    }

    if (size < 1024) {
      return size + ' Bytes';
    }

    if (size < 1024 * 1024) {
      return (size / 1024).toFixed(2) + ' KB';
    }

    return (size / (1024 * 1024)).toFixed(2) + ' MB';

  }

  // ==========================================
  // ADD NEW ATTACHMENT
  // ==========================================

  addEditAttachement(): void {

    const dialogRef = this.dialog.open(
      AddEditTransactionAttachmentComponent,
      {
        width: '1000px',
        maxWidth: '95vw',
        height: '700px',
        maxHeight: '90vh',
        disableClose: true,
        autoFocus: false,
        panelClass: 'transaction-attachment-dialog'
      }
    );

    dialogRef.afterClosed().subscribe((result: any) => {

      if (result) {
        this.getAllFile();
      }

    });

  }

  // ==========================================
  // BACK TO TRANSACTION
  // ==========================================

  goToTransation(): void {
    this.router.navigateByUrl('/transaction');
  }

}
