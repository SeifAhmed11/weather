import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, ElementRef, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { City } from '../../models/city.interface';
import { ExportService } from '../../services/export.service';
import { ShareService } from '../../services/share.service';
import { ComparisonService } from '../../services/comparison.service';
import { FavoritesService } from '../../services/favorites.service';
import { Subject, takeUntil } from 'rxjs';

/**
 * Component for displaying a single weather card with city forecast data.
 * Supports selection for comparison, favorites, sharing, and image export.
 */
@Component({
  selector: 'app-weather-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './weather-card.component.html',
  styleUrls: ['./weather-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherCardComponent implements OnInit, OnDestroy {
  /** City object containing weather forecast data */
  @Input() city!: City;
  /** Selected date string to display forecast for */
  @Input() selectedDate!: string;
  /** Temperature unit preference ('celsius' or 'fahrenheit') */
  @Input() temperatureUnit: 'celsius' | 'fahrenheit' = 'celsius';
  /** Emits when card is clicked to open detail modal */
  @Output() cardClicked = new EventEmitter<City>();
  /** Emits when share button is clicked */
  @Output() shareClicked = new EventEmitter<City>();
  /** Emits when export image button is clicked with card element reference */
  @Output() exportImageClicked = new EventEmitter<{ city: City; element: HTMLElement }>();
  /** Emits when favorite status is toggled */
  @Output() favoriteToggled = new EventEmitter<{ cityId: number; isFavorite: boolean }>();

  @ViewChild('cardElement', { static: false }) cardElement!: ElementRef<HTMLElement>;

  isSelected: boolean = false;
  canSelect: boolean = true;
  isFavorite: boolean = false;
  isAnimating: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private exportService: ExportService,
    private shareService: ShareService,
    private comparisonService: ComparisonService,
    private favoritesService: FavoritesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.isFavorite = this.favoritesService.isFavorite(this.city.id);
    
    this.comparisonService.selectedCities$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cities => {
        this.isSelected = this.comparisonService.isSelected(this.city.id);
        this.canSelect = this.comparisonService.canAddMore() || this.isSelected;
        this.cdr.markForCheck();
      });

    this.favoritesService.favorites$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isFavorite = this.favoritesService.isFavorite(this.city.id);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onCardClick(event?: Event): void {
    if (event && (event.target as HTMLElement).closest('.weather-card__checkbox, .weather-card__compare-btn')) {
      return; // Don't open modal if clicking checkbox/compare button
    }
    this.cardClicked.emit(this.city);
  }

  onCompareToggle(event: Event): void {
    event.stopPropagation();
    if (this.isSelected) {
      this.comparisonService.removeCity(this.city.id);
    } else {
      this.comparisonService.addCity(this.city);
    }
  }

  onFavoriteClick(event: Event): void {
    event.stopPropagation();
    if (this.isAnimating) return;

    this.isAnimating = true;
    const wasFavorite = this.isFavorite;
    const success = this.favoritesService.toggleFavorite(this.city.id);
    
    if (success || wasFavorite) {
      this.playFavoriteAnimation();
      this.favoriteToggled.emit({
        cityId: this.city.id,
        isFavorite: !wasFavorite
      });
    }

    setTimeout(() => {
      this.isAnimating = false;
    }, 600);
  }

  playFavoriteAnimation(): void {
    // Animation is handled by CSS classes
  }

  onShareClick(event: Event): void {
    event.stopPropagation();
    this.shareClicked.emit(this.city);
  }

  onExportImageClick(event: Event): void {
    event.stopPropagation();
    if (this.cardElement?.nativeElement) {
      this.exportImageClicked.emit({
        city: this.city,
        element: this.cardElement.nativeElement
      });
    }
  }

  getCurrentForecast() {
    return this.city.forecast.find(f => f.date === this.selectedDate) || this.city.forecast[0];
  }

  getWeatherIcon(temperature: number): string {
    if (temperature > 30) {
      return 'wb_sunny';
    } else if (temperature > 25) {
      return 'light_mode';
    } else if (temperature > 20) {
      return 'cloud_queue';
    } else if (temperature > 15) {
      return 'cloud';
    } else {
      return 'grain';
    }
  }

  getTemperatureColor(temperature: number): string {
    if (temperature > 35) {
      return 'very-hot';
    } else if (temperature > 25) {
      return 'hot';
    } else if (temperature >= 15) {
      return 'moderate';
    } else if (temperature >= 5) {
      return 'cool';
    } else {
      return 'cold';
    }
  }

  getWeatherBackground(temperature: number): string {
    if (temperature > 35) {
      return 'linear-gradient(135deg, rgba(255, 107, 107, 0.15) 0%, rgba(255, 142, 83, 0.15) 100%)';
    } else if (temperature > 25) {
      return 'linear-gradient(135deg, rgba(255, 165, 0, 0.15) 0%, rgba(255, 215, 0, 0.15) 100%)';
    } else if (temperature >= 15) {
      return 'linear-gradient(135deg, rgba(78, 205, 196, 0.15) 0%, rgba(68, 160, 141, 0.15) 100%)';
    } else if (temperature >= 5) {
      return 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)';
    } else {
      return 'linear-gradient(135deg, rgba(0, 201, 255, 0.15) 0%, rgba(146, 254, 157, 0.15) 100%)';
    }
  }

  getFormattedTemperature(): string {
    const forecast = this.getCurrentForecast();
    const temp = this.temperatureUnit === 'celsius' 
      ? forecast.temperatureCelsius 
      : forecast.temperatureFahrenheit;
    const unit = this.temperatureUnit === 'celsius' ? 'celsius' : 'fahrenheit';
    
    if (temp == null || isNaN(temp)) {
      return '--';
    }
    
    const roundedValue = Math.round(temp);
    const unitSymbol = unit === 'celsius' ? '°C' : '°F';
    
    return `${roundedValue}${unitSymbol}`;
  }
}

