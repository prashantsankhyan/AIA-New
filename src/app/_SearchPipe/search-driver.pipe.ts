
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchDriver',
  standalone: true
})
export class SearchDriverPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items) return [];
    if (!criteria) return items;

    const {
      DateofBirth,
      DriverName,
      DriverLicenceNo,
      StateLicenced
    } = criteria;

    return items.filter(item => {

      const matchesDateofBirth = DateofBirth
        ? this.dateMatches(item.dateofBirth, DateofBirth)
        : true;

      const matchesDriverLicenceNo = DriverLicenceNo
        ? (item.driverLicenceNo || '')
            .toString()
            .toLowerCase()
            .includes(DriverLicenceNo.toLowerCase())
        : true;

      const matchesDriverName = DriverName
        ? (item.driverName || '')
            .toString()
            .toLowerCase()
            .includes(DriverName.toLowerCase())
        : true;

      const matchesStateLicenced = StateLicenced
        ? (item.stateLicenced || '')
            .toString()
            .toLowerCase()
            .includes(StateLicenced.toLowerCase())
        : true;

      return matchesDateofBirth &&
             matchesDriverLicenceNo &&
             matchesDriverName &&
             matchesStateLicenced;
    });
  }

  private dateMatches(itemDate: string, criteriaDate: string): boolean {

    if (!itemDate || !criteriaDate) return false;

    const itemDateParsed = this.parseDate(itemDate);
    const criteriaDateParsed = this.parseDate(criteriaDate);

    if (!itemDateParsed || !criteriaDateParsed) {
      return false;
    }

    return itemDateParsed.getFullYear() === criteriaDateParsed.getFullYear() &&
           itemDateParsed.getMonth() === criteriaDateParsed.getMonth() &&
           itemDateParsed.getDate() === criteriaDateParsed.getDate();
  }

  private parseDate(dateString: string): Date | null {

    if (!dateString) return null;

    dateString = dateString.toString().trim().split('T')[0];

    let year: number;
    let month: number;
    let day: number;

    // yyyy-MM-dd
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

      const parts = dateString.split('-').map(Number);

      [year, month, day] = parts;

    }

    // MM/dd/yyyy or MM-dd-yyyy
    else if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(dateString)) {

      const parts = dateString.split(/[/-]/).map(Number);

      [month, day, year] = parts;

    }
    else {
      return null;
    }

    const parsedDate = new Date(year, month - 1, day);

    if (
      parsedDate.getFullYear() !== year ||
      parsedDate.getMonth() !== month - 1 ||
      parsedDate.getDate() !== day
    ) {
      return null;
    }

    return parsedDate;
  }

}
