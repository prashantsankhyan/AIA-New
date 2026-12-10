
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchVehicle',
  standalone: true
})
export class SearchVehiclePipe implements PipeTransform {

  transform(items: any[], criteria: any): any[] {

    if (!items) return [];
    if (!criteria) return items;

    const { Year, VIN, BodyType, Model } = criteria;

    return items.filter(item => {

      const matchesYear = Year
        ? (item.year != null
            ? item.year.toString().toLowerCase().includes(Year.toString().toLowerCase())
            : false)
        : true;

      const matchesVIN = VIN
        ? (item.vin || '').toString().toLowerCase().includes(VIN.toLowerCase())
        : true;

      const matchesModel = Model
        ? (item.model || '').toString().toLowerCase().includes(Model.toLowerCase())
        : true;

      const matchesBodyType = BodyType
        ? (item.bodyType || '').toString().toLowerCase().includes(BodyType.toLowerCase())
        : true;

      return matchesYear &&
             matchesVIN &&
             matchesModel &&
             matchesBodyType;
    });
  }
}
