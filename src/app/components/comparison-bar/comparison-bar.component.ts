import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ComparisonService } from '../../services/comparison.service';
import { City } from '../../models/city.interface';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-comparison-bar',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './comparison-bar.component.html',
  styleUrls: ['./comparison-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComparisonBarComponent implements OnInit, OnDestroy {
  selectedCities: City[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private comparisonService: ComparisonService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.comparisonService.selectedCities$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cities => {
        this.selectedCities = cities;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeCity(cityId: number): void {
    this.comparisonService.removeCity(cityId);
  }

  clearAll(): void {
    this.comparisonService.clearAll();
  }

  compareNow(): void {
    if (this.selectedCities.length >= 2) {
      this.comparisonService.setComparing(true);
    }
  }

  getSelectedCount(): number {
    return this.selectedCities.length;
  }

  canCompare(): boolean {
    return this.selectedCities.length >= 2;
  }
}

