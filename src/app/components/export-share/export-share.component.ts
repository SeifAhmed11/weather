import { Component, EventEmitter, Output, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ExportService } from '../../services/export.service';
import { City } from '../../models/city.interface';

@Component({
  selector: 'app-export-share',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './export-share.component.html',
  styleUrls: ['./export-share.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExportShareComponent {
  @Output() exportPDF = new EventEmitter<void>();
  @Output() exportCSV = new EventEmitter<void>();
  @Output() print = new EventEmitter<void>();

  isOpen: boolean = false;
  isExporting: boolean = false;

  constructor(private exportService: ExportService) {}

  toggleMenu(): void {
    this.isOpen = !this.isOpen;
  }

  closeMenu(): void {
    this.isOpen = false;
  }

  onExportPDF(): void {
    this.isExporting = true;
    this.exportPDF.emit();
    this.closeMenu();
    setTimeout(() => this.isExporting = false, 2000);
  }

  onExportCSV(): void {
    this.exportCSV.emit();
    this.closeMenu();
  }

  onPrint(): void {
    this.print.emit();
    this.closeMenu();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.isOpen && !target.closest('.export-share')) {
      this.closeMenu();
    }
  }
}

