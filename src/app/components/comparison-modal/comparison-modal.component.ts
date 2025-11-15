import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ComparisonService, ComparisonData, Insight } from '../../services/comparison.service';
import { ThemeService } from '../../services/theme.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Subject, takeUntil } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-comparison-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './comparison-modal.component.html',
  styleUrls: ['./comparison-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComparisonModalComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() temperatureUnit: 'celsius' | 'fahrenheit' = 'celsius';
  @Input() selectedDate: string = '';

  @ViewChild('tempChartCanvas', { static: false }) tempChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('humidityChartCanvas', { static: false }) humidityChartCanvas!: ElementRef<HTMLCanvasElement>;

  isOpen: boolean = false;
  comparisonData: ComparisonData[] = [];
  insights: Insight[] = [];
  tempChart: Chart | null = null;
  humidityChart: Chart | null = null;
  isDarkMode: boolean = false;
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  private destroy$ = new Subject<void>();

  constructor(
    private comparisonService: ComparisonService,
    private themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.isDarkMode = this.themeService.getCurrentTheme();
    this.themeService.isDarkMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isDark => {
        this.isDarkMode = isDark;
        if (this.tempChart) this.updateChartsTheme();
      });

    this.comparisonService.isComparing$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isComparing => {
        this.isOpen = isComparing;
        if (this.isOpen) {
          this.loadComparisonData();
          setTimeout(() => {
            this.initCharts();
          }, 300);
        } else {
          this.destroyCharts();
        }
        this.cdr.markForCheck();
      });
  }

  ngAfterViewInit(): void {
    if (this.isOpen) {
      setTimeout(() => this.initCharts(), 300);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.destroyCharts();
  }

  loadComparisonData(): void {
    this.comparisonData = this.comparisonService.getComparisonTable(this.selectedDate, this.temperatureUnit);
    this.insights = this.comparisonService.getInsights(this.selectedDate);
    this.cdr.markForCheck();
  }

  initCharts(): void {
    if (!this.tempChartCanvas || !this.humidityChartCanvas) return;

    this.destroyCharts();
    this.initTemperatureChart();
    this.initHumidityChart();
  }

  initTemperatureChart(): void {
    if (!this.tempChartCanvas) return;

    const labels = this.comparisonData.map(d => d.city);
    const temps = this.comparisonData.map(d => 
      this.temperatureUnit === 'celsius' ? Math.round(d.temperatureCelsius) : Math.round(d.temperatureFahrenheit)
    );

    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe'];
    const chartColors = labels.map((_, i) => colors[i % colors.length]);

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: `Temperature (${this.temperatureUnit === 'celsius' ? '°C' : '°F'})`,
          data: temps,
          backgroundColor: chartColors.map(c => c + '80'),
          borderColor: chartColors,
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: this.isDarkMode ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
            titleColor: this.isDarkMode ? '#fff' : '#000',
            bodyColor: this.isDarkMode ? '#fff' : '#000',
            padding: 12,
            cornerRadius: 8
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            grid: {
              color: this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
            },
            ticks: {
              color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
              font: { size: 12 }
            }
          },
          x: {
            grid: { display: false },
            ticks: {
              color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
              font: { size: 12 }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    };

    this.tempChart = new Chart(this.tempChartCanvas.nativeElement, config);
  }

  initHumidityChart(): void {
    if (!this.humidityChartCanvas) return;

    const labels = this.comparisonData.map(d => d.city);
    const humidities = this.comparisonData.map(d => d.humidity);

    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe'];
    const chartColors = labels.map((_, i) => colors[i % colors.length]);

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Humidity (%)',
          data: humidities,
          backgroundColor: chartColors.map(c => c + '80'),
          borderColor: chartColors,
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: this.isDarkMode ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
            titleColor: this.isDarkMode ? '#fff' : '#000',
            bodyColor: this.isDarkMode ? '#fff' : '#000',
            padding: 12,
            cornerRadius: 8
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
            },
            ticks: {
              color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
              font: { size: 12 },
              callback: function(value) {
                return value + '%';
              }
            }
          },
          x: {
            grid: { display: false },
            ticks: {
              color: this.isDarkMode ? '#D1D5DB' : '#6B7280',
              font: { size: 12 }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    };

    this.humidityChart = new Chart(this.humidityChartCanvas.nativeElement, config);
  }

  updateChartsTheme(): void {
    if (this.tempChart) {
      const textColor = this.isDarkMode ? '#D1D5DB' : '#6B7280';
      const gridColor = this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
      
      if (this.tempChart.options.scales) {
        const yScale = this.tempChart.options.scales['y'];
        const xScale = this.tempChart.options.scales['x'];
        if (yScale && yScale.ticks) yScale.ticks.color = textColor;
        if (yScale && yScale.grid) yScale.grid.color = gridColor;
        if (xScale && xScale.ticks) xScale.ticks.color = textColor;
      }
      this.tempChart.update('none');
    }

    if (this.humidityChart) {
      const textColor = this.isDarkMode ? '#D1D5DB' : '#6B7280';
      const gridColor = this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
      
      if (this.humidityChart.options.scales) {
        const yScale = this.humidityChart.options.scales['y'];
        const xScale = this.humidityChart.options.scales['x'];
        if (yScale && yScale.ticks) yScale.ticks.color = textColor;
        if (yScale && yScale.grid) yScale.grid.color = gridColor;
        if (xScale && xScale.ticks) xScale.ticks.color = textColor;
      }
      this.humidityChart.update('none');
    }
  }

  destroyCharts(): void {
    if (this.tempChart) {
      this.tempChart.destroy();
      this.tempChart = null;
    }
    if (this.humidityChart) {
      this.humidityChart.destroy();
      this.humidityChart = null;
    }
  }

  closeModal(): void {
    this.comparisonService.setComparing(false);
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('comparison-modal-overlay')) {
      this.closeModal();
    }
  }

  sortTable(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.comparisonData.sort((a, b) => {
      let aVal: any, bVal: any;
      switch (column) {
        case 'city':
          aVal = a.city;
          bVal = b.city;
          break;
        case 'temperature':
          aVal = this.temperatureUnit === 'celsius' ? a.temperatureCelsius : a.temperatureFahrenheit;
          bVal = this.temperatureUnit === 'celsius' ? b.temperatureCelsius : b.temperatureFahrenheit;
          break;
        case 'humidity':
          aVal = a.humidity;
          bVal = b.humidity;
          break;
        default:
          return 0;
      }

      if (typeof aVal === 'string') {
        return this.sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      } else {
        return this.sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
    });

    this.cdr.markForCheck();
  }

  getSortedIcon(column: string): string {
    if (this.sortColumn !== column) return 'unfold_more';
    return this.sortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  getFormattedTemperature(data: ComparisonData): string {
    const temp = this.temperatureUnit === 'celsius' 
      ? Math.round(data.temperatureCelsius) 
      : Math.round(data.temperatureFahrenheit);
    const unit = this.temperatureUnit === 'celsius' ? '°C' : '°F';
    return `${temp}${unit}`;
  }
}

