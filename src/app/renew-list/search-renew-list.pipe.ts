
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchRenewList',
  standalone: true
})
export class SearchRenewListPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items) return [];
    if (!criteria) return items;

    const {
      Expiration,
      AccountName,
      LookUpCode,
      ExpireInDays,
      ExpireInDaysTo,
      ChildPolicyName
    } = criteria;

    return items.filter(item => {

      // Support both camelCase and PascalCase API properties
      const expiration = item.expiration ?? item.Expiration;
      const accountName = item.accountName ?? item.AccountName;
      const lookUpCode = item.lookUpCode ?? item.LookUpCode;
      const childPolicyName = item.childPolicyName ?? item.ChildPolicyName;
      const expireInDays = item.expireInDays ?? item.ExpireInDays;

      // Expiration Date
      const matchesExpiration = Expiration
        ? this.dateMatches(expiration, Expiration)
        : true;

      // Account Name
      const matchesAccountName = AccountName
        ? this.textMatches(accountName, AccountName)
        : true;

      // DOT Number
      const matchesLookUpCode = LookUpCode
        ? this.textMatches(lookUpCode, LookUpCode)
        : true;

      // Policy Number
      const matchesChildPolicy = ChildPolicyName
        ? this.textMatches(childPolicyName, ChildPolicyName)
        : true;

      // Exact Days Search
      const matchesExpireInDays =
        this.daysMatch(expireInDays, ExpireInDays);

      // Days Range: 1 to entered number
      const matchesExpireInDaysTo =
        this.daysUpToMatch(expireInDays, ExpireInDaysTo);

      return (
        matchesExpiration &&
        matchesAccountName &&
        matchesLookUpCode &&
        matchesChildPolicy &&
        matchesExpireInDays &&
        matchesExpireInDaysTo
      );

    });
  }

  // Text search - case insensitive
  private textMatches(
    itemValue: any,
    criteriaValue: any
  ): boolean {

    const itemText = String(itemValue ?? '').toLowerCase().trim();
    const searchText = String(criteriaValue ?? '').toLowerCase().trim();

    return itemText.includes(searchText);
  }

  // Exact Days Search
  private daysMatch(
    itemValue: any,
    criteriaValue: any
  ): boolean {

    const criteriaStr = String(criteriaValue ?? '').trim();

    if (!criteriaStr) return true;

    const itemNumber = Number(itemValue);
    const criteriaNumber = Number(criteriaStr);

    if (!Number.isFinite(itemNumber) || !Number.isFinite(criteriaNumber)) {
      return false;
    }

    return itemNumber === criteriaNumber;
  }

  // Days Up To Search
  // Example: Enter 40 = 1 to 40 days
  private daysUpToMatch(
    itemValue: any,
    criteriaValue: any
  ): boolean {

    const criteriaStr = String(criteriaValue ?? '').trim();

    if (!criteriaStr) return true;

    const itemNumber = Number(itemValue);
    const criteriaNumber = Number(criteriaStr);

    if (!Number.isFinite(itemNumber) || !Number.isFinite(criteriaNumber)) {
      return false;
    }

    return itemNumber >= 1 && itemNumber <= criteriaNumber;
  }

  // Expiration Date Search
  private dateMatches(
    itemDate: string,
    criteriaDate: string
  ): boolean {

    const itemParsed = this.parseDate(itemDate);
    const criteriaParsed = this.parseDate(criteriaDate);

    if (!itemParsed || !criteriaParsed) return false;

    return (
      itemParsed.getFullYear() === criteriaParsed.getFullYear() &&
      itemParsed.getMonth() === criteriaParsed.getMonth() &&
      itemParsed.getDate() === criteriaParsed.getDate()
    );
  }

  // Supports ISO, MM/DD/YYYY and MM-DD-YYYY
  private parseDate(dateString: any): Date | null {

    if (!dateString) return null;

    const trimmed = String(dateString).trim().split('T')[0];

    let year: number;
    let month: number;
    let day: number;

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {

      const parts = trimmed.split('-').map(Number);

      [year, month, day] = parts;

    } else {

      const parts = trimmed.includes('/')
        ? trimmed.split('/')
        : trimmed.split('-');

      if (parts.length !== 3) return null;

      [month, day, year] = parts.map(Number);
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
