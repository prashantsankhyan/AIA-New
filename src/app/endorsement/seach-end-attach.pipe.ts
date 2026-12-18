
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'seachEndAttach',
  standalone: true,
  pure: false
})
export class SeachEndAttachPipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items || !Array.isArray(items)) return [];
    if (!criteria) return items;

    const {
      AttachmentDate,
      Description,
      EnteredBy,
      TeamName,
      PolicyType,
      FileName,
      StageType
    } = criteria;

    return items.filter((item: any) => {

      const itemDate =
        item.AttachmentDate ??
        item.attachmentDate ??
        item.entered;

      const enteredBy = item.EnteredBy ?? item.enteredBy;
      const description = item.Description ?? item.description;
      const teamName = item.TeamName ?? item.teamName;
      const policyType = item.PolicyType ?? item.policyType;
      const fileName = item.FileName ?? item.fileName;
      const stageType = item.StageType ?? item.stageType ?? item.stage;

      const matchesAttachmentDate = AttachmentDate
        ? this.dateMatches(itemDate, AttachmentDate)
        : true;

      const matchesEnteredBy = EnteredBy
        ? this.textMatches(enteredBy, EnteredBy)
        : true;

      const matchesDescription = Description
        ? this.textMatches(description, Description)
        : true;

      const matchesTeamName = TeamName
        ? this.textMatches(teamName, TeamName)
        : true;

      const matchesPolicyType = PolicyType
        ? this.textMatches(policyType, PolicyType)
        : true;

      const matchesFileName = FileName
        ? this.textMatches(fileName, FileName)
        : true;

      const matchesStageType = StageType
        ? this.textMatches(stageType, StageType)
        : true;

      return (
        matchesAttachmentDate &&
        matchesEnteredBy &&
        matchesDescription &&
        matchesTeamName &&
        matchesPolicyType &&
        matchesFileName &&
        matchesStageType
      );
    });
  }

  private textMatches(value: any, search: any): boolean {

    if (!search || !String(search).trim()) {
      return true;
    }

    return String(value ?? '')
      .toLowerCase()
      .includes(String(search).trim().toLowerCase());
  }

  private dateMatches(itemDate: any, criteriaDate: any): boolean {

    if (!criteriaDate) return true;
    if (!itemDate) return false;

    const itemParsed = this.parseDate(itemDate);
    const criteriaParsed = this.parseDate(criteriaDate);

    if (!itemParsed || !criteriaParsed) return false;

    return itemParsed.toDateString() === criteriaParsed.toDateString();
  }

  private parseDate(value: any): Date | null {

    if (!value) return null;

    const dateString = String(value).trim().split('T')[0];

    let year: number;
    let month: number;
    let day: number;

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

      [year, month, day] = dateString.split('-').map(Number);

    } else if (/^\d{1,2}[-/]\d{1,2}[-/]\d{4}$/.test(dateString)) {

      [month, day, year] = dateString.split(/[-/]/).map(Number);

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

    return date;
  }
}
