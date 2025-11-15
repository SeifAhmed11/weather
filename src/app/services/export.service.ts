import { Injectable } from '@angular/core';
import { City } from '../models/city.interface';

// Dynamic imports to avoid build issues
let jsPDF: any;
let autoTable: any;
let html2canvas: any;
let saveAs: any;
let Papa: any;

/**
 * Service for exporting weather data in various formats (PDF, CSV, Images).
 * Uses dynamic imports to load external libraries only when needed.
 */
@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private async loadLibraries(): Promise<void> {
    if (!jsPDF) {
      const jspdfModule = await import('jspdf');
      jsPDF = jspdfModule.jsPDF;
      const autotableModule = await import('jspdf-autotable');
      autoTable = autotableModule.default;
      const html2canvasModule = await import('html2canvas');
      html2canvas = html2canvasModule.default;
      const fileSaverModule = await import('file-saver');
      // file-saver v2 exports saveAs as default
      saveAs = (fileSaverModule as any).default || fileSaverModule.saveAs || (fileSaverModule as any);
      Papa = await import('papaparse');
    }
  }

  /**
   * Exports weather data to PDF format with formatted table and metadata.
   * 
   * @param {City[]} cities - Array of cities to export
   * @param {Object} filters - Applied filters (search query and selected date)
   * @param {string} filters.searchQuery - Optional search query that was applied
   * @param {string} filters.selectedDate - Selected date for weather data
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit to display
   * @returns {Promise<void>} Promise that resolves when PDF is generated and downloaded
   * @example
   * await exportService.exportToPDF(
   *   cities,
   *   { searchQuery: 'Cairo', selectedDate: '2024-01-15' },
   *   'celsius'
   * );
   */
  async exportToPDF(cities: City[], filters: { searchQuery?: string; selectedDate?: string }, temperatureUnit: 'celsius' | 'fahrenheit'): Promise<void> {
    await this.loadLibraries();
    return new Promise((resolve, reject) => {
      try {
        const doc = new jsPDF();
        const currentDate = new Date().toLocaleString();

        // Header
        doc.setFontSize(20);
        doc.text('Weather Dashboard Report', 14, 20);
        
        doc.setFontSize(12);
        doc.text(`Generated on: ${currentDate}`, 14, 30);
        
        if (filters.searchQuery) {
          doc.text(`Search: ${filters.searchQuery}`, 14, 36);
        }
        if (filters.selectedDate) {
          doc.text(`Date: ${filters.selectedDate}`, 14, 42);
        }

        // Table data
        const tableData = cities.map(city => {
          const forecast = city.forecast.find(f => f.date === filters.selectedDate) || city.forecast[0];
          const temp = temperatureUnit === 'celsius' ? forecast.temperatureCelsius : forecast.temperatureFahrenheit;
          const unit = temperatureUnit === 'celsius' ? '°C' : '°F';
          
          return [
            city.city,
            `${Math.round(temp)}${unit}`,
            `${forecast.humidity}%`,
            forecast.date
          ];
        });

        // Table
        autoTable(doc, {
          head: [['City', 'Temperature', 'Humidity', 'Date']],
          body: tableData,
          startY: 50,
          styles: { fontSize: 10 },
          headStyles: { fillColor: [102, 126, 234] }
        });

        // Footer
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.text(
            `Page ${i} of ${pageCount} - Generated on ${currentDate}`,
            14,
            doc.internal.pageSize.height - 10
          );
        }

        const filename = `weather-report-${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Exports weather data to CSV format with UTF-8 BOM for Excel compatibility.
   * 
   * @param {City[]} cities - Array of cities to export
   * @param {'celsius'|'fahrenheit'} temperatureUnit - Temperature unit preference
   * @param {string} selectedDate - Selected date for weather data
   * @returns {Promise<void>} Promise that resolves when CSV is generated and downloaded
   * @example
   * await exportService.exportToCSV(cities, 'celsius', '2024-01-15');
   */
  async exportToCSV(cities: City[], temperatureUnit: 'celsius' | 'fahrenheit', selectedDate: string): Promise<void> {
    await this.loadLibraries();
    const csvData = cities.map(city => {
      const forecast = city.forecast.find(f => f.date === selectedDate) || city.forecast[0];
      const tempC = Math.round(forecast.temperatureCelsius);
      const tempF = Math.round(forecast.temperatureFahrenheit);
      const status = this.getTemperatureStatus(forecast.temperatureCelsius);
      
      
      return {
        'City Name': city.city,
        'Temperature (°C)': tempC,
        'Temperature (°F)': tempF,
        'Humidity (%)': forecast.humidity,
        'Date': forecast.date,
        'Status': status
      };
    });

    const csv = Papa.unparse(csvData);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const filename = `weather-data-${new Date().toISOString().split('T')[0]}.csv`;
    this.downloadFile(blob, filename);
  }

  private downloadFile(blob: Blob, filename: string): void {
    if (typeof saveAs === 'function') {
      saveAs(blob, filename);
    } else if (saveAs && typeof (saveAs as any).default === 'function') {
      (saveAs as any).default(blob, filename);
    } else {
      // Fallback: create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
  }

  /**
   * Captures a weather card element as a high-quality PNG image.
   * 
   * @param {HTMLElement} element - The DOM element to capture (weather card)
   * @param {string} cityName - Name of the city for filename generation
   * @returns {Promise<void>} Promise that resolves when image is captured and downloaded
   * @example
   * const cardElement = document.querySelector('.weather-card');
   * await exportService.captureCardAsImage(cardElement, 'Cairo');
   */
  async captureCardAsImage(element: HTMLElement, cityName: string): Promise<void> {
    await this.loadLibraries();
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: null,
        logging: false,
        useCORS: true
      });

      canvas.toBlob((blob: Blob | null) => {
        if (blob) {
          const filename = `weather-${cityName.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.png`;
          this.downloadFile(blob, filename);
        }
      }, 'image/png');
    } catch (error) {
      throw error;
    }
  }

  async captureDashboard(element: HTMLElement): Promise<void> {
    await this.loadLibraries();
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: null,
        logging: false,
        useCORS: true,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });

      canvas.toBlob((blob: Blob | null) => {
        if (blob) {
          const filename = `weather-dashboard-${new Date().toISOString().split('T')[0]}.png`;
          this.downloadFile(blob, filename);
        }
      }, 'image/png');
    } catch (error) {
      throw error;
    }
  }

  private getTemperatureStatus(temperature: number): string {
    if (temperature > 35) return 'Very Hot';
    if (temperature > 25) return 'Hot';
    if (temperature >= 15) return 'Moderate';
    if (temperature >= 5) return 'Cool';
    return 'Cold';
  }
}
