
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MaterialModule } from '../../sharingModule/material/material.module';
import { SpinnerComponent } from '../../spinner/spinner.component';
import { AddEditAttachemntComponent } from '../add-edit-attachemnt/add-edit-attachemnt.component';
import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_service/all-api.service';
import { SearchMarketAttachemntPipe } from '../search-market-attachemnt.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-list-of-attachment',
  standalone: true,
  imports: [
  NavBarComponent,
  CommonModule,
  FormsModule,
  SearchMarketAttachemntPipe,
  MatButtonModule,
  MaterialModule,
  RouterLink,
  HttpClientModule,
  SpinnerComponent
],
  templateUrl: './list-of-attachment.component.html',
  styleUrl: './list-of-attachment.component.scss'
})
export class ListOfAttachmentComponent implements OnInit {

  showSpiner = true;
  listOfAllFatchData: any[] = [];

  accountId = '';
  accountName = '';
  MarkedPolicyId: any;
  ChildPolicyID: any;
  IsChildPolicyExist: any;
  EndorsementID: any;
  searchTerm = '';
  teamName: any;
  AttachmentDate = '';

  searchCriteria = {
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
    this.accountId = JSON.parse(
      localStorage.getItem('accountId') || '""'
    );

    this.teamName = localStorage.getItem('teamName');

    this.getAllFile();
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

  getAllFile(): void {
    this.showSpiner = true;

    this.http.getAllDataId(
      ApiUrl.getAllSubmissionFileByAccountId,
      this.accountId
    ).subscribe({
      next: (data: any) => {
        let obj = data;

        // Handle string JSON response
        if (typeof data === 'string') {
          obj = JSON.parse(data);
        }

        // API response property is attachmentDetail (lowercase)
        this.listOfAllFatchData =
          obj?.attachmentDetail ||
          obj?.AttachmentDetail ||
          [];

        this.showSpiner = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Attachment loading error:', error);

        this.listOfAllFatchData = [];
        this.showSpiner = false;
        this.cdr.detectChanges();
      }
    });
  }

  onRowClick(file: any): void {
    if (!file?.fileUrl) {
      return;
    }

    window.open(file.fileUrl, '_blank');
  }

  addEditAttachement(data: any): void {
    const dialogRef = this.dialog.open(AddEditAttachemntComponent, {
      width: '800px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      panelClass: 'attachment-upload-dialog',
      autoFocus: false,
      disableClose: true,
      data: data
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.getAllFile();
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 KB';

    if (bytes < 1024) {
      return bytes + ' Bytes';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  getFileIcon(fileType: string): string {
    const type = (fileType || '').toLowerCase();

    if (type.includes('pdf')) return 'picture_as_pdf';
    if (type.includes('xls')) return 'table_chart';
    if (type.includes('doc')) return 'description';
    if (type.includes('jpg') || type.includes('png') ||
        type.includes('jpeg')) return 'image';

    return 'insert_drive_file';
  }
}
