import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'temperature',
  standalone: true
})
export class TemperaturePipe implements PipeTransform {
  transform(value: number, unit: 'celsius' | 'fahrenheit'): string {
    if (value == null || isNaN(value)) {
      return '--';
    }
    
    const roundedValue = Math.round(value);
    const unitSymbol = unit === 'celsius' ? '°C' : '°F';
    
    return `${roundedValue}${unitSymbol}`;
  }
}

