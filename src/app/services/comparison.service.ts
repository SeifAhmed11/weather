import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { City } from '../models/city.interface';

export interface ComparisonData {
  city: string;
  temperatureCelsius: number;
  temperatureFahrenheit: number;
  humidity: number;
  date: string;
  status: string;
}

export interface Insight {
  type: 'hottest' | 'coolest' | 'mostHumid' | 'leastHumid' | 'range' | 'average';
  label: string;
  value: string;
  city?: string;
}

/**
 * Service for managing city comparison functionality.
 * Handles selection, state management, and data processing for comparing multiple cities.
 */
@Injectable({
  providedIn: 'root'
})
export class ComparisonService {
  private selectedCitiesSubject = new BehaviorSubject<City[]>([]);
  public selectedCities$: Observable<City[]> = this.selectedCitiesSubject.asObservable();
  
  private maxSelections = 4;
  private isComparingSubject = new BehaviorSubject<boolean>(false);
  public isComparing$: Observable<boolean> = this.isComparingSubject.asObservable();

  constructor() {}

  /**
   * Gets the currently selected cities for comparison.
   * 
   * @returns {City[]} Array of selected city objects
   */
  getSelectedCities(): City[] {
    return this.selectedCitiesSubject.value;
  }

  /**
   * Adds a city to the comparison list if not already selected and limit not reached.
   * 
   * @param {City} city - City object to add to comparison
   * @returns {boolean} True if city was added, false if limit reached or already selected
   * @example
   * const added = comparisonService.addCity(city);
   * if (!added) {
   *   console.log('Cannot add more cities');
   * }
   */
  addCity(city: City): boolean {
    const current = this.selectedCitiesSubject.value;
    if (current.length >= this.maxSelections) {
      return false;
    }
    if (current.some(c => c.id === city.id)) {
      return false; // Already selected
    }
    this.selectedCitiesSubject.next([...current, city]);
    return true;
  }

  /**
   * Removes a city from the comparison list by ID.
   * 
   * @param {number} cityId - ID of the city to remove
   */
  removeCity(cityId: number): void {
    const current = this.selectedCitiesSubject.value;
    this.selectedCitiesSubject.next(current.filter(c => c.id !== cityId));
  }

  /**
   * Clears all selected cities and closes comparison mode.
   */
  clearAll(): void {
    this.selectedCitiesSubject.next([]);
    this.setComparing(false);
  }

  /**
   * Checks if a city is currently selected for comparison.
   * 
   * @param {number} cityId - ID of the city to check
   * @returns {boolean} True if city is selected, false otherwise
   */
  isSelected(cityId: number): boolean {
    return this.selectedCitiesSubject.value.some(c => c.id === cityId);
  }

  /**
   * Checks if more cities can be added to the comparison (max 4).
   * 
   * @returns {boolean} True if more cities can be added, false if limit reached
   */
  canAddMore(): boolean {
    return this.selectedCitiesSubject.value.length < this.maxSelections;
  }

  /**
   * Gets the count of currently selected cities.
   * 
   * @returns {number} Number of selected cities (0-4)
   */
  getSelectedCount(): number {
    return this.selectedCitiesSubject.value.length;
  }

  /**
   * Sets the comparison modal open/closed state.
   * 
   * @param {boolean} value - True to open comparison modal, false to close
   */
  setComparing(value: boolean): void {
    this.isComparingSubject.next(value);
  }

  /**
   * Generates comparison data for selected cities at a specific date.
   * 
   * @param {string} selectedDate - Date string to compare weather data
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit preference
   * @returns {ComparisonData[]} Array of comparison data objects for each city
   * @example
   * const data = comparisonService.compareTemperatures('2024-01-15', 'celsius');
   * // Returns array with temperature, humidity, and status for each city
   */
  compareTemperatures(selectedDate: string, temperatureUnit: 'celsius' | 'fahrenheit'): ComparisonData[] {
    const cities = this.selectedCitiesSubject.value;
    return cities.map(city => {
      const forecast = city.forecast.find(f => f.date === selectedDate) || city.forecast[0];
      return {
        city: city.city,
        temperatureCelsius: forecast.temperatureCelsius,
        temperatureFahrenheit: forecast.temperatureFahrenheit,
        humidity: forecast.humidity,
        date: forecast.date,
        status: this.getTemperatureStatus(forecast.temperatureCelsius)
      };
    });
  }

  compareHumidity(selectedDate: string): ComparisonData[] {
    return this.compareTemperatures(selectedDate, 'celsius');
  }

  /**
   * Generates analytical insights from comparison data.
   * Includes hottest, coolest, most/least humid cities, temperature range, and average.
   * 
   * @param {string} selectedDate - Date string for comparison
   * @returns {Insight[]} Array of insight objects, empty if less than 2 cities selected
   * @example
   * const insights = comparisonService.getInsights('2024-01-15');
   * // Returns: [{ type: 'hottest', city: 'Cairo', value: '35°C' }, ...]
   */
  getInsights(selectedDate: string): Insight[] {
    const data = this.compareTemperatures(selectedDate, 'celsius');
    if (data.length < 2) return [];

    const insights: Insight[] = [];

    // Hottest
    const hottest = data.reduce((prev, current) => 
      current.temperatureCelsius > prev.temperatureCelsius ? current : prev
    );
    insights.push({
      type: 'hottest',
      label: 'Hottest',
      value: `${Math.round(hottest.temperatureCelsius)}°C`,
      city: hottest.city
    });

    // Coolest
    const coolest = data.reduce((prev, current) => 
      current.temperatureCelsius < prev.temperatureCelsius ? current : prev
    );
    insights.push({
      type: 'coolest',
      label: 'Coolest',
      value: `${Math.round(coolest.temperatureCelsius)}°C`,
      city: coolest.city
    });

    // Most Humid
    const mostHumid = data.reduce((prev, current) => 
      current.humidity > prev.humidity ? current : prev
    );
    insights.push({
      type: 'mostHumid',
      label: 'Most Humid',
      value: `${mostHumid.humidity}%`,
      city: mostHumid.city
    });

    // Least Humid
    const leastHumid = data.reduce((prev, current) => 
      current.humidity < prev.humidity ? current : prev
    );
    insights.push({
      type: 'leastHumid',
      label: 'Least Humid',
      value: `${leastHumid.humidity}%`,
      city: leastHumid.city
    });

    // Temperature Range
    const temps = data.map(d => d.temperatureCelsius);
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const range = maxTemp - minTemp;
    insights.push({
      type: 'range',
      label: 'Temperature Range',
      value: `${Math.round(range)}°C difference`
    });

    // Average Temperature
    const avgTemp = temps.reduce((sum, temp) => sum + temp, 0) / temps.length;
    insights.push({
      type: 'average',
      label: 'Average Temperature',
      value: `${Math.round(avgTemp)}°C`
    });

    return insights;
  }

  getComparisonTable(selectedDate: string, temperatureUnit: 'celsius' | 'fahrenheit'): ComparisonData[] {
    return this.compareTemperatures(selectedDate, temperatureUnit);
  }

  private getTemperatureStatus(temperature: number): string {
    if (temperature > 35) return 'Very Hot';
    if (temperature > 25) return 'Hot';
    if (temperature >= 15) return 'Moderate';
    if (temperature >= 5) return 'Cool';
    return 'Cold';
  }
}

