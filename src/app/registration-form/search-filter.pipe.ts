
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchFilter',
  standalone: true
})
export class SearchFilterPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];

    if (!criteria) return items;

    const team = (criteria.Team || '').toString().trim().toLowerCase();
    const userName = (criteria.UserName || '').toString().trim().toLowerCase();
    const attachedBy = (criteria.AttachedBy || '').toString().trim().toLowerCase();

    return items.filter(item => {

      const matchesTeam = !team ||
        (item.team || '').toString().toLowerCase().includes(team);

      const matchesUserName = !userName ||
        (item.userName || '').toString().toLowerCase().includes(userName);

      const matchesAttachedBy = !attachedBy ||
        (item.emailID || '').toString().toLowerCase().includes(attachedBy);

      return matchesTeam && matchesUserName && matchesAttachedBy;
    });
  }
}
