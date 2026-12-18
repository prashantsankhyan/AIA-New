
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchFilter',
  standalone: true
})
export class SearchFilterPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];
    if (!criteria) return items;

    const {
      name,
      lookUpCode,
      city,
      state,
      zip,
      accountType,
      claimNumber
    } = criteria;

    const normalize = (value: any): string => {
      return String(value ?? '')
        .replace(/\u00A0/g, ' ')
        .trim()
        .toLowerCase();
    };

    return items.filter(item => {

      const itemName = normalize(item.accountName);
      const itemLookUpCode = normalize(item.lookUpCode);
      const itemCity = normalize(item.city);
      const itemState = normalize(item.state);
      const itemZip = normalize(item.zip);
      const itemAccountType = normalize(item.accountType);

      const matchesName = !normalize(name) ||
        itemName.includes(normalize(name));

      const matchesLookUpCode = !normalize(lookUpCode) ||
        itemLookUpCode.includes(normalize(lookUpCode));

      const matchesCity = !normalize(city) ||
        itemCity.includes(normalize(city));

      const matchesState = !normalize(state) ||
        itemState.includes(normalize(state));

      const matchesZip = !normalize(zip) ||
        itemZip.includes(normalize(zip));

      const matchesAccountType = !normalize(accountType) ||
        itemAccountType.includes(normalize(accountType));

      const matchesClaimNumber = !normalize(claimNumber) ||
        (Array.isArray(item.accountClaims) &&
          item.accountClaims.some((claim: any) =>
            normalize(claim.claimNumber).includes(normalize(claimNumber))
          ));

      return (
        matchesName &&
        matchesLookUpCode &&
        matchesCity &&
        matchesState &&
        matchesZip &&
        matchesAccountType &&
        matchesClaimNumber
      );

    });
  }
}
