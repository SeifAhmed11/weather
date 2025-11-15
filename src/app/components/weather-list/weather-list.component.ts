import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { WeatherService } from '../../services/weather.service';
import { City } from '../../models/city.interface';
import { LoadingService } from '../../core/services/loading.service';
import { WeatherCardComponent } from '../weather-card/weather-card.component';
import { WeatherCardSkeletonComponent } from '../weather-card-skeleton/weather-card-skeleton.component';
import { WeatherDetailModalComponent } from '../weather-detail-modal/weather-detail-modal.component';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { DatePickerComponent } from '../date-picker/date-picker.component';
import { TemperatureToggleComponent } from '../temperature-toggle/temperature-toggle.component';
import { DarkModeToggleComponent } from '../dark-mode-toggle/dark-mode-toggle.component';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';
import { PaginationComponent } from '../pagination/pagination.component';
import { PaginationService, PaginationResult } from '../../services/pagination.service';
import { ExportShareComponent } from '../export-share/export-share.component';
import { ExportService } from '../../services/export.service';
import { ShareService } from '../../services/share.service';
import { ComparisonBarComponent } from '../comparison-bar/comparison-bar.component';
import { ComparisonModalComponent } from '../comparison-modal/comparison-modal.component';
import { FavoritesService } from '../../services/favorites.service';

/**
 * Main component for displaying weather dashboard with filtering, pagination, and export features.
 * Manages city data, filters (search, date, favorites), pagination, and modal interactions.
 */
@Component({
  selector: 'app-weather-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    WeatherCardComponent,
    WeatherCardSkeletonComponent,
    WeatherDetailModalComponent,
    SearchBarComponent,
    DatePickerComponent,
    TemperatureToggleComponent,
    DarkModeToggleComponent,
    LanguageSwitcherComponent,
    PaginationComponent,
    ExportShareComponent,
    ComparisonBarComponent,
    ComparisonModalComponent
  ],
  templateUrl: './weather-list.component.html',
  styleUrls: ['./weather-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherListComponent implements OnInit, OnDestroy {
  cities: City[] = [];
  filteredCities: City[] = [];
  paginatedCities: City[] = [];
  selectedDate: string = '';
  temperatureUnit: 'celsius' | 'fahrenheit' = 'celsius';
  searchQuery: string = '';
  availableDates: string[] = [];
  selectedCity: City | null = null;
  isModalOpen: boolean = false;
  showFavoritesOnly: boolean = false;
  
  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 8;
  totalPages: number = 1;
  paginationResult: PaginationResult<City> | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private weatherService: WeatherService,
    private cdr: ChangeDetectorRef,
    private paginationService: PaginationService,
    private exportService: ExportService,
    private shareService: ShareService,
    private favoritesService: FavoritesService,
    public loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    const savedItemsPerPage = localStorage.getItem('itemsPerPage');
    if (savedItemsPerPage) {
      this.itemsPerPage = parseInt(savedItemsPerPage, 10);
    }
    this.loadAllCities();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all cities with weather data from the API.
   * Extracts available dates and sets the latest date as default.
   */
  loadAllCities(): void {
    this.weatherService.getAllCities()
      .pipe(takeUntil(this.destroy$))
      .subscribe(cities => {
        if (cities.length > 0) {
          this.cities = cities;
          this.extractAvailableDates();
          this.setLatestDate();
          this.applyFilters();
        } else {
          this.updatePagination();
        }
        this.cdr.markForCheck();
      });
  }

  /**
   * Extracts all unique dates from city forecasts and sorts them.
   * Used to populate the date picker dropdown.
   */
  extractAvailableDates(): void {
    if (this.cities.length === 0) return;
    
    const allDates = new Set<string>();
    this.cities.forEach(city => {
      city.forecast.forEach(f => allDates.add(f.date));
    });
    
    this.availableDates = Array.from(allDates).sort();
  }

  /**
   * Sets the selected date to the latest available date.
   */
  setLatestDate(): void {
    if (this.availableDates.length > 0) {
      this.selectedDate = this.availableDates[this.availableDates.length - 1];
    }
  }

  /**
   * Handles search query changes from search bar component.
   * 
   * @param {string} query - Search query string
   */
  onSearchChange(query: string): void {
    this.searchQuery = query.toLowerCase().trim();
    this.applyFilters();
  }

  /**
   * Handles date selection changes from date picker component.
   * 
   * @param {string} date - Selected date string
   */
  onDateChange(date: string): void {
    this.selectedDate = date;
    this.applyFilters();
  }

  /**
   * Handles temperature unit toggle changes.
   * 
   * @param {'celsius'|'fahrenheit'} unit - Selected temperature unit
   */
  onUnitChange(unit: 'celsius' | 'fahrenheit'): void {
    this.temperatureUnit = unit;
    this.cdr.markForCheck();
  }

  /**
   * Applies all active filters (search, date, favorites) and updates pagination.
   * Resets to page 1 when filters change.
   */
  applyFilters(): void {
        let filtered = [...this.cities];

        if (this.searchQuery) {
          filtered = filtered.filter(city =>
            city.city.toLowerCase().includes(this.searchQuery)
          );
        }

        if (this.selectedDate) {
          filtered = filtered.filter(city =>
            city.forecast.some(f => f.date === this.selectedDate)
          );
        }

        if (this.showFavoritesOnly) {
          const favoriteIds = this.favoritesService.getFavorites();
          filtered = filtered.filter(city => favoriteIds.includes(city.id));
        }

        this.filteredCities = filtered;
        this.currentPage = 1; // Reset to first page when filters change
        this.updatePagination();
        this.cdr.markForCheck();
      }

      toggleFavoritesFilter(): void {
        this.showFavoritesOnly = !this.showFavoritesOnly;
        this.applyFilters();
      }

      onFavoriteToggle(data: { cityId: number; isFavorite: boolean }): void {
        if (this.showFavoritesOnly) {
          this.applyFilters();
        }
        this.cdr.markForCheck();
      }

      getFavoriteCount(): number {
        return this.favoritesService.getFavoriteCount();
      }

  updatePagination(): void {
    this.paginationResult = this.paginationService.getPaginatedItems(
      this.filteredCities,
      this.currentPage,
      this.itemsPerPage
    );
    this.paginatedCities = this.paginationResult.items;
    this.totalPages = this.paginationResult.totalPages;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagination();
    this.cdr.markForCheck();
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
    localStorage.setItem('itemsPerPage', itemsPerPage.toString());
    this.updatePagination();
    this.cdr.markForCheck();
  }

  trackByCityId(index: number, city: City): number {
    return city.id;
  }

  onCardClick(city: City): void {
    this.selectedCity = city;
    this.isModalOpen = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedCity = null;
    this.cdr.markForCheck();
  }

  onExportPDF(): void {
    this.exportService.exportToPDF(
      this.paginatedCities,
      { searchQuery: this.searchQuery, selectedDate: this.selectedDate },
      this.temperatureUnit
    ).catch(() => {
      // Error handled by interceptor
    });
  }

  onExportCSV(): void {
    this.exportService.exportToCSV(
      this.paginatedCities,
      this.temperatureUnit,
      this.selectedDate
    );
  }

  onPrint(): void {
    window.print();
  }

  onShareCard(city: City): void {
    const forecast = city.forecast.find(f => f.date === this.selectedDate) || city.forecast[0];
    this.shareService.shareViaWebAPI(city, forecast, this.temperatureUnit).then(success => {
      if (!success) {
        // Fallback: copy to clipboard
        const text = this.shareService.formatShareText(city, forecast, this.temperatureUnit);
        this.shareService.copyToClipboard(text);
      }
    });
  }

  onExportCardImage(data: { city: City; element: HTMLElement }): void {
    this.exportService.captureCardAsImage(data.element, data.city.city).catch(() => {
      // Error handled by interceptor
    });
  }
}

