
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchCertsAttachement',
  standalone: true
})
export class SearchCertsAttachementPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];
    if (!criteria) return items;

    const {
      EnteredDateTime,
      HoldingDetails,
      EnteredBy,
      FileName,
      HoldingID,
      FileID,
      AttachmentDate,
      Description
    } = criteria;

    return items.filter(item => {

      const matchesEnteredDateTime = EnteredDateTime
        ? this.dateMatches(item.attachmentDate, EnteredDateTime)
        : true;

      const matchesEnteredBy = EnteredBy
        ? item.enteredBy?.toLowerCase().includes(EnteredBy.toLowerCase())
        : true;

      const matchesHoldingDetails = HoldingDetails
        ? (
            item.holdingDetails?.toLowerCase().includes(HoldingDetails.toLowerCase()) ||
            item.description?.toLowerCase().includes(HoldingDetails.toLowerCase())
          )
        : true;

      const matchesHoldingID = HoldingID
        ? item.holdingID?.toString().includes(HoldingID.toString())
        : true;

      const matchesFileID = FileID
        ? item.fileID?.toString().includes(FileID.toString())
        : true;

      const matchesFileName = FileName
        ? item.fileName?.toLowerCase().includes(FileName.toLowerCase())
        : true;

      const matchesDescription = Description
        ? item.description?.toLowerCase().includes(Description.toLowerCase())
        : true;

      const matchesAttachmentDate = AttachmentDate
        ? this.dateMatches(item.attachmentDate, AttachmentDate)
        : true;

      return (
        matchesEnteredDateTime &&
        matchesEnteredBy &&
        matchesHoldingDetails &&
        matchesHoldingID &&
        matchesFileID &&
        matchesFileName &&
        matchesAttachmentDate &&
        matchesDescription
      );

    });
  }

  private dateMatches(itemDate: any, criteriaDate: any): boolean {

    if (!itemDate || !criteriaDate) return false;

    const itemDateParsed = this.parseDate(itemDate);
    const criteriaDateParsed = this.parseDate(criteriaDate);

    if (!itemDateParsed || !criteriaDateParsed) return false;

    return itemDateParsed === criteriaDateParsed;
  }

  private parseDate(dateValue: any): string | null {

    if (!dateValue) return null;

    const dateString = String(dateValue).split('T')[0];

    let year: number;
    let month: number;
    let day: number;

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

      [year, month, day] = dateString.split('-').map(Number);

    } else if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(dateString)) {

      const parts = dateString.split(/[-/]/).map(Number);

      [month, day, year] = parts;

    } else {
      return null;
    }

    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

}
