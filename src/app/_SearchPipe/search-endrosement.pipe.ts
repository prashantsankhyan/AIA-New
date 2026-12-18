
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchEndrosement',
  standalone: true
})
export class SearchEndrosementPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];
    if (!criteria) return items;

    const enteredBy = criteria.EnteredBy || criteria.enteredBy;
    const endorsementType = criteria.EndorsementType || criteria.endorsementType;
    const stage = criteria.Stage || criteria.stage;
    const description = criteria.Description || criteria.description;

    return items.filter(item => {

      const matchesEntered = enteredBy
        ? this.textMatches(item.enteredBy ?? item.EnteredBy, enteredBy)
        : true;

      const matchesStage = stage
        ? this.textMatches(item.stage ?? item.Stage, stage )
        : true;

      const matchesEndorsementType = endorsementType
        ? this.textMatches(item.endorsementType ?? item.EndorsementType, endorsementType)
        : true;

      const matchesDescription = description
        ? this.textMatches(item.description ?? item.Description, description)
        : true;

      return (
        matchesEntered &&
        matchesStage &&
        matchesEndorsementType &&
        matchesDescription
      );
    });
  }

  private textMatches(value: any, search: string): boolean {
    if (value === null || value === undefined) return false;

    return String(value)
      .toLowerCase()
      .includes(String(search).trim().toLowerCase());
  }

  private dateMatches(itemDate: any, criteriaDate: any): boolean {

    if (!itemDate || !criteriaDate) return false;

    const itemParsed = this.parseDate(itemDate);
    const criteriaParsed = this.parseDate(criteriaDate);

    if (!itemParsed || !criteriaParsed) return false;

    return (
      itemParsed.getFullYear() === criteriaParsed.getFullYear() &&
      itemParsed.getMonth() === criteriaParsed.getMonth() &&
      itemParsed.getDate() === criteriaParsed.getDate()
    );
  }

  private parseDate(value: any): Date | null {

    if (!value) return null;

    // Date object
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value;
    }

    const dateString = String(value).trim();

    // ISO format: yyyy-MM-dd or yyyy-MM-ddTHH:mm:ss
    const isoMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (isoMatch) {
      return this.createValidDate(
        +isoMatch[1],
        +isoMatch[2],
        +isoMatch[3]
      );
    }

    // MM-dd-yyyy or MM/dd/yyyy
    const parts = dateString.split(/[-/]/);

    if (parts.length === 3) {
      const month = Number(parts[0]);
      const day = Number(parts[1]);
      const year = Number(parts[2]);

      return this.createValidDate(year, month, day);
    }

    return null;
  }

  private createValidDate(year: number, month: number, day: number): Date | null {

    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  }
}
