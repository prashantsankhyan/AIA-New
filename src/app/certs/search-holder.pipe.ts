
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchHolder',
  standalone: true
})
export class SearchHolderPipe implements PipeTransform {

  private readonly usaTimeZone = 'America/New_York';

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];

    if (!criteria) return items;

    const {
      EnteredDateTime,
      HoldingDetails,
      EnteredBy,
      HoldingID
    } = criteria;

    return items.filter(item => {

      // API uses camelCase properties
      const itemDate =
        item.enteredDateTime ?? item.EnteredDateTime;

      const itemDetails =
        item.holdingDetails ?? item.HoldingDetails ?? '';

      const itemEnteredBy =
        item.enteredBy ?? item.EnteredBy ?? '';

      const itemHoldingID =
        item.holdingID ?? item.HoldingID ?? '';

      const matchesEnteredDateTime = EnteredDateTime
        ? this.dateMatches(itemDate, EnteredDateTime)
        : true;

      const matchesEnteredBy = EnteredBy
        ? String(itemEnteredBy)
            .toLowerCase()
            .includes(String(EnteredBy).trim().toLowerCase())
        : true;

      const matchesHoldingDetails = HoldingDetails
        ? String(itemDetails)
            .toLowerCase()
            .includes(String(HoldingDetails).trim().toLowerCase())
        : true;

      const matchesHoldingID = HoldingID
        ? String(itemHoldingID)
            .toLowerCase()
            .includes(String(HoldingID).trim().toLowerCase())
        : true;

      return (
        matchesEnteredDateTime &&
        matchesEnteredBy &&
        matchesHoldingDetails &&
        matchesHoldingID
      );

    });

  }

  private dateMatches(itemDate: unknown, searchDate: unknown): boolean {

    const itemKey = this.toUsDateKey(itemDate);

    if (!itemKey || !searchDate) return false;

    const search = String(searchDate).trim();

    // Accept MM, MM/DD, MM/DD/YYYY
    if (!/^\d{1,2}(?:\/\d{1,2})?(?:\/\d{1,4})?$/.test(search)) {
      return false;
    }

    const [year, month, day] = itemKey.split('-');

    const parts = search.split('/');

    // Search by month
    if (!month.startsWith(parts[0].padStart(2, '0'))) {
      return false;
    }

    // Search by month and day
    if (parts.length >= 2 &&
        !day.startsWith(parts[1].padStart(2, '0'))) {
      return false;
    }

    // Search by month, day and year
    if (parts.length === 3 &&
        !year.startsWith(parts[2])) {
      return false;
    }

    return true;
  }

  private toUsDateKey(value: unknown): string | null {

    if (!value) return null;

    const text = String(value).trim();

    // MM/DD/YYYY
    const usDate = text.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
    );

    if (usDate) {
      return this.validDateKey(
        Number(usDate[3]),
        Number(usDate[1]),
        Number(usDate[2])
      );
    }

    // YYYY-MM-DD or SQL datetime without timezone
    const localDate = text.match(
      /^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/
    );

    if (localDate) {
      return this.validDateKey(
        Number(localDate[1]),
        Number(localDate[2]),
        Number(localDate[3])
      );
    }

    // Timestamp with timezone: convert to New York date
    const timestamp = new Date(text);

    if (isNaN(timestamp.getTime())) return null;

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: this.usaTimeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(timestamp);

    const get = (type: string) =>
      parts.find(part => part.type === type)?.value;

    return `${get('year')}-${get('month')}-${get('day')}`;

  }

  private validDateKey(
    year: number,
    month: number,
    day: number
  ): string | null {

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
