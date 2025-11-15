import { Injectable } from '@angular/core';
import { City } from '../models/city.interface';
import { LoggerService } from '../core/services/logger.service';

/**
 * Service for sharing weather information via Web Share API, clipboard, or email.
 */
@Injectable({
  providedIn: 'root'
})
export class ShareService {
  constructor(private logger: LoggerService) {}
  
  /**
   * Shares weather data using the native Web Share API if available.
   * Falls back to clipboard if Web Share API is not supported.
   * 
   * @param {City} city - City object containing weather data
   * @param {any} forecast - Forecast data for the selected date
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit to display
   * @returns {Promise<boolean>} True if sharing was successful, false otherwise
   * @example
   * const success = await shareService.shareViaWebAPI(city, forecast, 'celsius');
   */
  async shareViaWebAPI(city: City, forecast: any, temperatureUnit: 'celsius' | 'fahrenheit'): Promise<boolean> {
    if (!navigator.share) {
      return false;
    }

    try {
      const shareData = {
        title: `Weather in ${city.city}`,
        text: this.formatShareText(city, forecast, temperatureUnit),
        url: window.location.href
      };

      await navigator.share(shareData);
      return true;
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        this.logger.error('Error sharing', error);
      }
      return false;
    }
  }

  /**
   * Formats weather data as a shareable text string.
   * 
   * @param {City} city - City object containing name
   * @param {any} forecast - Forecast data with temperature and humidity
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit to format
   * @returns {string} Formatted text ready for sharing
   * @example
   * const text = shareService.formatShareText(city, forecast, 'celsius');
   * // Returns: "Weather in Cairo\nTemperature: 25°C\nHumidity: 60%..."
   */
  formatShareText(city: City, forecast: any, temperatureUnit: 'celsius' | 'fahrenheit'): string {
    const temp = temperatureUnit === 'celsius' 
      ? `${Math.round(forecast.temperatureCelsius)}°C` 
      : `${Math.round(forecast.temperatureFahrenheit)}°F`;
    
    return `Weather in ${city.city}
Temperature: ${temp}
Humidity: ${forecast.humidity}%
Date: ${forecast.date}
View more at: ${window.location.href}`;
  }

  /**
   * Copies text to the system clipboard with fallback for older browsers.
   * 
   * @param {string} text - Text content to copy
   * @returns {Promise<boolean>} True if copy was successful, false otherwise
   * @example
   * const success = await shareService.copyToClipboard('Weather data');
   */
  async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textArea);
        return success;
      }
    } catch (error) {
      this.logger.error('Error copying to clipboard', error);
      return false;
    }
  }

  /**
   * Opens default email client with pre-filled weather report.
   * 
   * @param {City} city - City object containing name
   * @param {any} forecast - Forecast data to include in email
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit to display
   * @example
   * shareService.shareViaEmail(city, forecast, 'celsius');
   */
  shareViaEmail(city: City, forecast: any, temperatureUnit: 'celsius' | 'fahrenheit'): void {
    const subject = encodeURIComponent(`Weather Report - ${city.city}`);
    const body = encodeURIComponent(this.formatShareText(city, forecast, temperatureUnit));
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  /**
   * Checks if the Web Share API is supported in the current browser.
   * 
   * @returns {boolean} True if Web Share API is available, false otherwise
   */
  isWebShareSupported(): boolean {
    return !!navigator.share;
  }
}

