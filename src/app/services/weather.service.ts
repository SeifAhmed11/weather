import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { City } from '../models/city.interface';

/**
 * Service for fetching weather data from the API.
 * Handles HTTP requests and caching for city weather forecasts.
 */
@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly apiUrl = 'http://localhost:4454';
  private citiesCache$: Observable<City[]> | null = null;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all cities with their weather forecasts.
   * Results are cached and shared across subscribers using shareReplay.
   * 
   * @returns {Observable<City[]>} Observable emitting array of cities with forecast data
   * @example
   * this.weatherService.getAllCities().subscribe(cities => {
   *   console.log('Loaded', cities.length, 'cities');
   * });
   */
  getAllCities(): Observable<City[]> {
    if (!this.citiesCache$) {
      this.citiesCache$ = this.http.get<City[]>(`${this.apiUrl}/forecast`).pipe(
        shareReplay(1)
      );
    }
    return this.citiesCache$;
  }

  /**
   * Fetches weather forecast for a specific city by ID.
   * 
   * @param {number} cityId - The unique identifier of the city
   * @returns {Observable<City>} Observable emitting city data with forecast
   * @example
   * this.weatherService.getCityById(1).subscribe(city => {
   *   console.log('City:', city.city);
   * });
   */
  getCityById(cityId: number): Observable<City> {
    return this.http.get<City>(`${this.apiUrl}/cityForecast/${cityId}`);
  }
}