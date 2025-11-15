import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-weather-card-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './weather-card-skeleton.component.html',
  styleUrls: ['./weather-card-skeleton.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherCardSkeletonComponent {}

