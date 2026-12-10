import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'claims',
  standalone: true
})
export class ClaimsPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items) return [];
    if (!criteria) return items;

    const {
      DateofBirth,
      DeleteReason,
      ClaimNumber,
      LineShortName,
      ReportedTo,
      ChildPolicyName,
      Truck_VIN,
      AccountName
    } = criteria;

    return items.filter(item => {

      const matchesClaimNumber = ClaimNumber
        ? this.includes(item.claimNumber, ClaimNumber)
        : true;

      const matchesReportedTo = ReportedTo
        ? this.includes(item.reportedTo, ReportedTo)
        : true;

   const matchesLineShortName = LineShortName
  ? (
      this.includes(item.lineShortName, LineShortName) ||
      this.includes(item.lineName, LineShortName)
    )
  : true;

      const matchesLineDeleteReason = DeleteReason
        ? this.includes(item.deleteReason, DeleteReason)
        : true;

      const matchesChildPolicyName = ChildPolicyName
        ? this.includes(item.childPolicyName, ChildPolicyName)
        : true;

      const matchesTruck_VIN = Truck_VIN
        ? this.includes(item.truck_VIN, Truck_VIN)
        : true;

      const matchesAccountName = AccountName
        ? this.includes(item.accountName, AccountName)
        : true;

      return (
        matchesClaimNumber &&
        matchesLineShortName &&
        matchesReportedTo &&
        matchesLineDeleteReason &&
        matchesChildPolicyName &&
        matchesTruck_VIN &&
        matchesAccountName
      );
    });
  }

  private includes(value: any, search: any): boolean {
    if (value === null || value === undefined) {
      return false;
    }

    return value
      .toString()
      .toLowerCase()
      .includes(search.toString().toLowerCase());
  }

  private dateMatches(itemDate: string, criteriaDate: string): boolean {

    if (!itemDate || !criteriaDate) {
      return false;
    }

    const itemDateParsed = this.parseDate(itemDate);
    const criteriaDateParsed = this.parseDate(criteriaDate);

    if (!itemDateParsed || !criteriaDateParsed) {
      return false;
    }

    return (
      itemDateParsed.getFullYear() === criteriaDateParsed.getFullYear() &&
      itemDateParsed.getMonth() === criteriaDateParsed.getMonth() &&
      itemDateParsed.getDate() === criteriaDateParsed.getDate()
    );
  }

  private parseDate(dateString: string): Date | null {

    if (!dateString) {
      return null;
    }

    dateString = dateString.toString().trim();

    // Remove time from ISO date
    if (dateString.includes('T')) {
      dateString = dateString.split('T')[0];
    }

    // yyyy-MM-dd
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

      const [year, month, day] = dateString
        .split('-')
        .map(Number);

      const date = new Date(year, month - 1, day);

      return this.isValidDate(date, year, month - 1, day)
        ? date
        : null;
    }

    // MM-dd-yyyy
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {

      const [month, day, year] = dateString
        .split('-')
        .map(Number);

      const date = new Date(year, month - 1, day);

      return this.isValidDate(date, year, month - 1, day)
        ? date
        : null;
    }

    // MM/dd/yyyy
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {

      const [month, day, year] = dateString
        .split('/')
        .map(Number);

      const date = new Date(year, month - 1, day);

      return this.isValidDate(date, year, month - 1, day)
        ? date
        : null;
    }

    return null;
  }

  private isValidDate(
    date: Date,
    year: number,
    month: number,
    day: number
  ): boolean {

    return (
      !isNaN(date.getTime()) &&
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    );
  }
}