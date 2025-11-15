import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-temperature-toggle',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './temperature-toggle.component.html',
  styleUrls: ['./temperature-toggle.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TemperatureToggleComponent {
  @Input() currentUnit: 'celsius' | 'fahrenheit' = 'celsius';
  @Output() unitChange = new EventEmitter<'celsius' | 'fahrenheit'>();

  toggleUnit(): void {
    const newUnit = this.currentUnit === 'celsius' ? 'fahrenheit' : 'celsius';
    this.unitChange.emit(newUnit);
  }
}

