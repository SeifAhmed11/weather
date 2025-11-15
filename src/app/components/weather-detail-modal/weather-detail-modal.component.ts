import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { City } from '../../models/city.interface';
import { ThemeService } from '../../services/theme.service';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import { Subject, takeUntil } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-weather-detail-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './weather-detail-modal.component.html',
  styleUrls: ['./weather-detail-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherDetailModalComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  @Input() city: City | null = null;
  @Input() isOpen: boolean = false;
  @Input() temperatureUnit: 'celsius' | 'fahrenheit' = 'celsius';
  @Input() selectedDate: string = '';
  @Output() closeModal = new EventEmitter<void>();

  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  chart: Chart | null = null;
  isDarkMode: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private cdr: ChangeDetectorRef,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.isDarkMode = this.themeService.getCurrentTheme();
    this.themeService.isDarkMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isDark => {
        this.isDarkMode = isDark;
        if (this.chart) {
          this.updateChartTheme();
        }
      });

    if (this.isOpen && this.city) {
      setTimeout(() => this.initChart(), 100);
    }
  }

  ngAfterViewInit(): void {
    if (this.isOpen && this.city) {
      setTimeout(() => this.initChart(), 100);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.chart) {
      this.chart.destroy();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] || changes['city'] || changes['temperatureUnit']) {
      if (this.isOpen && this.city) {
        setTimeout(() => {
          if (this.chartCanvas) {
            this.initChart();
          }
        }, 300);
      } else if (this.chart) {
        this.chart.destroy();
        this.chart = null;
      }
    }
  }

  initChart(): void {
    if (!this.city || !this.chartCanvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const temperatures = this.city.forecast.map(f => 
      this.temperatureUnit === 'celsius' ? f.temperatureCelsius : f.temperatureFahrenheit
    );
    const dates = this.city.forecast.map(f => {
      const date = new Date(f.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const maxTemp = Math.max(...temperatures);
    const minTemp = Math.min(...temperatures);
    const avgTemp = (maxTemp + minTemp) / 2;

    let gradientColor: string;
    if (avgTemp > 30) {
      gradientColor = 'rgba(255, 107, 107, 0.6)';
    } else if (avgTemp > 20) {
      gradientColor = 'rgba(255, 165, 0, 0.6)';
    } else if (avgTemp > 10) {
      gradientColor = 'rgba(78, 205, 196, 0.6)';
    } else {
      gradientColor = 'rgba(0, 201, 255, 0.6)';
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, gradientColor);
    gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');

    const chartData: ChartData<'line'> = {
      labels: dates,
      datasets: [{
        label: 'Temperature',
        data: temperatures,
        borderColor: '#667eea',
        backgroundColor: gradient,
        tension: 0.4,
        fill: true,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: this.isDarkMode ? '#ffffff' : '#667eea',
        pointBorderColor: '#667eea',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#667eea',
        pointHoverBorderColor: this.isDarkMode ? '#ffffff' : '#ffffff',
      }]
    };

    const chartOptions: ChartConfiguration<'line'>['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1500,
        easing: 'easeInOutQuart'
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#667eea',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            label: (context) => {
              const unit = this.temperatureUnit === 'celsius' ? '°C' : '°F';
              const value = context.parsed.y;
              if (value == null || isNaN(value)) {
                return `--${unit}`;
              }
              return `${Math.round(value)}${unit}`;
            }
          }
        }
      },
      scales: {
        y: {
          grid: {
            color: this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          },
          border: {
            display: false
          },
          ticks: {
            color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
            font: {
              size: 12
            },
            callback: (value) => {
              const unit = this.temperatureUnit === 'celsius' ? '°C' : '°F';
              return `${value}${unit}`;
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
            font: {
              size: 12
            }
          }
        }
      }
    };

    this.chart = new Chart(ctx, {
      type: 'line',
      data: chartData,
      options: chartOptions
    });

    this.cdr.markForCheck();
  }

  getWeatherIcon(temperature: number): string {
    if (temperature > 30) return 'wb_sunny';
    if (temperature > 25) return 'light_mode';
    if (temperature > 20) return 'cloud_queue';
    if (temperature > 15) return 'cloud';
    return 'grain';
  }

  getFormattedTemperature(temp: number): string {
    const rounded = Math.round(temp);
    const unit = this.temperatureUnit === 'celsius' ? '°C' : '°F';
    return `${rounded}${unit}`;
  }

  getFormattedDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getCurrentForecast() {
    if (!this.city) return null;
    const forecast = this.city.forecast.find(f => f.date === this.selectedDate);
    return forecast || this.city.forecast[0];
  }

  getCurrentTemperature(): number {
    const forecast = this.getCurrentForecast();
    if (!forecast) return 0;
    return this.temperatureUnit === 'celsius' 
      ? forecast.temperatureCelsius 
      : forecast.temperatureFahrenheit;
  }

  getCurrentHumidity(): number {
    const forecast = this.getCurrentForecast();
    return forecast ? forecast.humidity : 0;
  }

  getCurrentDateString(): string {
    const forecast = this.getCurrentForecast();
    if (!forecast) return '';
    return this.selectedDate || forecast.date;
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal.emit();
    }
  }

  onCloseClick(): void {
    this.closeModal.emit();
  }

  updateChartTheme(): void {
    if (!this.chart || !this.chart.options.scales) return;

    const textColor = this.isDarkMode ? '#D1D5DB' : '#6B7280';
    const gridColor = this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    const yScale = this.chart.options.scales['y'];
    const xScale = this.chart.options.scales['x'];

    if (yScale) {
      if (yScale.ticks) {
        yScale.ticks.color = textColor;
      }
      if (yScale.grid) {
        yScale.grid.color = gridColor;
      }
    }

    if (xScale && xScale.ticks) {
      xScale.ticks.color = textColor;
    }

    this.chart.update('none');
  }
}

