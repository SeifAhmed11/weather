import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LoggerService } from '../core/services/logger.service';

export interface FavoriteCity {
  cityId: number;
  addedAt: string;
  viewCount?: number;
  lastViewed?: string;
}

/**
 * Service for managing favorite cities with localStorage persistence.
 * Supports adding, removing, and reordering favorites (max 20 cities).
 */
@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private favoritesSubject = new BehaviorSubject<number[]>([]);
  public favorites$: Observable<number[]> = this.favoritesSubject.asObservable();
  
  private maxFavorites = 20;
  private storageKey = 'weather-favorites';
  private settingsKey = 'weather-favorites-settings';

  constructor(private logger: LoggerService) {
    this.loadFavorites();
  }

  private loadFavorites(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const favorites = JSON.parse(stored);
        if (Array.isArray(favorites)) {
          this.favoritesSubject.next(favorites);
        }
      }
    } catch (error) {
      this.logger.error('Error loading favorites', error);
      this.favoritesSubject.next([]);
    }
  }

  private saveFavorites(): void {
    try {
      const favorites = this.favoritesSubject.value;
      localStorage.setItem(this.storageKey, JSON.stringify(favorites));
    } catch (error) {
      this.logger.error('Error saving favorites', error);
    }
  }

  /**
   * Adds a city to favorites if not already added and limit not reached.
   * 
   * @param {number} cityId - ID of the city to add
   * @returns {boolean} True if added successfully, false if already favorite or limit reached
   */
  addFavorite(cityId: number): boolean {
    const current = this.favoritesSubject.value;
    if (current.includes(cityId)) {
      return false; // Already favorite
    }
    if (current.length >= this.maxFavorites) {
      return false; // Max reached
    }
    const updated = [...current, cityId];
    this.favoritesSubject.next(updated);
    this.saveFavorites();
    return true;
  }

  /**
   * Removes a city from favorites.
   * 
   * @param {number} cityId - ID of the city to remove
   */
  removeFavorite(cityId: number): void {
    const current = this.favoritesSubject.value;
    const updated = current.filter(id => id !== cityId);
    this.favoritesSubject.next(updated);
    this.saveFavorites();
  }

  /**
   * Toggles favorite status of a city (add if not favorite, remove if favorite).
   * 
   * @param {number} cityId - ID of the city to toggle
   * @returns {boolean} True if city is now favorite, false if removed
   */
  toggleFavorite(cityId: number): boolean {
    if (this.isFavorite(cityId)) {
      this.removeFavorite(cityId);
      return false;
    } else {
      return this.addFavorite(cityId);
    }
  }

  /**
   * Checks if a city is in favorites.
   * 
   * @param {number} cityId - ID of the city to check
   * @returns {boolean} True if city is favorite, false otherwise
   */
  isFavorite(cityId: number): boolean {
    return this.favoritesSubject.value.includes(cityId);
  }

  /**
   * Gets array of all favorite city IDs.
   * 
   * @returns {number[]} Copy of favorite city IDs array
   */
  getFavorites(): number[] {
    return [...this.favoritesSubject.value];
  }

  /**
   * Gets the total count of favorite cities.
   * 
   * @returns {number} Number of favorite cities
   */
  getFavoriteCount(): number {
    return this.favoritesSubject.value.length;
  }

  clearAllFavorites(): void {
    this.favoritesSubject.next([]);
    this.saveFavorites();
  }

  reorderFavorites(newOrder: number[]): void {
    const current = this.favoritesSubject.value;
    const validOrder = newOrder.filter(id => current.includes(id));
    const remaining = current.filter(id => !newOrder.includes(id));
    const updated = [...validOrder, ...remaining];
    this.favoritesSubject.next(updated);
    this.saveFavorites();
  }

  canAddMore(): boolean {
    return this.favoritesSubject.value.length < this.maxFavorites;
  }

  getMaxFavorites(): number {
    return this.maxFavorites;
  }
}

