import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { WeatherListComponent } from './components/weather-list/weather-list.component';
import { ThemeService } from './services/theme.service';
import { NotificationToastComponent } from './shared/components/notification-toast/notification-toast.component';
import { NetworkService } from './core/services/network.service';
import { NotificationService } from './core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    WeatherListComponent,
    TranslateModule,
    NotificationToastComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Weather Dashboard';
  private destroy$ = new Subject<void>();

  constructor(
    private themeService: ThemeService,
    private translateService: TranslateService,
    private networkService: NetworkService,
    private notificationService: NotificationService
  ) {
    this.translateService.addLangs(['en', 'ar']);
    const savedLang = localStorage.getItem('language') || 'en';
    this.translateService.setDefaultLang('en');
    this.translateService.use(savedLang);
    
    // Set document direction for RTL languages
    this.setDocumentDirection(savedLang);
  }

  private setDocumentDirection(lang: string): void {
    if (lang === 'ar') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('lang', 'en');
    }
  }

  ngOnInit(): void {
    this.themeService.listenToSystemThemeChanges();
    this.setupNetworkMonitoring();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupNetworkMonitoring(): void {
    let wasOnline = this.networkService.checkConnection();
    
    this.networkService.isOnline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isOnline => {
        // Only show notification if status actually changed
        if (wasOnline !== isOnline) {
          if (!isOnline) {
            this.translateService.get('ERRORS.NETWORK.OFFLINE').subscribe(message => {
              this.notificationService.showWarning(message);
            });
          } else {
            this.translateService.get('ERRORS.NETWORK.ONLINE').subscribe(message => {
              this.notificationService.showSuccess(message);
            });
          }
          wasOnline = isOnline;
        }
      });
  }
}

