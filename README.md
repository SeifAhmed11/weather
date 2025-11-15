# 🌤️ Weather Dashboard

A professional, feature-rich weather dashboard application built with Angular 17. This application displays weather forecasts for multiple cities with advanced filtering, comparison, export capabilities, and a beautiful modern UI.

![Weather Dashboard](./docs/images/Weather%20Dashboard.png)

## 📋 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Why These Libraries?](#-why-these-libraries)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Key Features Explained](#-key-features-explained)
- [Architecture](#-architecture)
- [Development](#-development)
- [Build](#-build)
- [Contributing](#-contributing)

## ✨ Features

### 🌍 Core Weather Features
- **Multi-City Weather Display**: View weather forecasts for all cities in a beautiful grid layout
- **Real-time Search**: Instant city search with debounced input (300ms delay for performance)
- **Date Filtering**: Select specific dates from available forecast dates to view historical data
- **Temperature Unit Toggle**: Seamlessly switch between Celsius (°C) and Fahrenheit (°F)
- **Pagination**: Smart pagination system displaying 8 cities per page with page number navigation
- **Items Per Page Selector**: Customize pagination (8, 12, 16, 24 items per page)
- **Latest Date Auto-Selection**: Automatically selects the most recent available date on load

![Dashboard View](./docs/images/Dashboard%20View.png)

### 🎨 UI/UX Features
- **Dark Mode Toggle**: Toggle between light and dark themes with smooth transitions
- **System Theme Detection**: Automatically detects and applies system theme preference
- **Glassmorphism Design**: Modern glassmorphic cards with backdrop blur effects and transparency
- **Temperature-Based Color Coding**: Dynamic gradient borders and backgrounds based on temperature ranges:
  - Very Hot (>35°C): Red gradients
  - Hot (25-35°C): Orange gradients
  - Moderate (15-25°C): Yellow gradients
  - Cool (5-15°C): Blue gradients
  - Cold (<5°C): Cyan gradients
- **Responsive Design**: Fully responsive layout optimized for:
  - Desktop (>1024px): Multi-column grid
  - Tablet (768px-1024px): Adjusted grid
  - Mobile (<768px): Single column with optimized controls
  - Small Mobile (<480px): Compact layout
- **Smooth Animations**: 
  - Staggered card loading animations
  - Hover effects with lift and glow
  - Modal slide-up animations
  - Page transition effects
- **Loading Skeletons**: Professional skeleton screens during data loading
- **RTL Support**: Full right-to-left support for Arabic language with proper text alignment
- **Sticky Header**: Header stays visible while scrolling
- **Sticky Filter Controls**: Filter bar sticks to top when scrolling


### 🌐 Internationalization (i18n)
- **Multi-language Support**: 
  - English (en) - Default
  - Arabic (ar) - Full RTL support
- **Language Switcher**: Easy language toggle button in header with flag icons
- **Persistent Language**: Language preference saved in localStorage
- **Dynamic RTL/LTR**: Automatically switches document direction based on selected language
- **Translated UI**: All text, buttons, labels, and messages are fully translated
- **Font Support**: Custom fonts for Arabic (Amiri) and English (Inter)

![Language Switcher](./docs/images/Language%20Switcher.png)

### 📊 Advanced Features

#### City Comparison Mode
- **Multi-City Selection**: Select up to 4 cities for comparison
- **Visual Selection Indicators**: Checkbox on each card with highlight border
- **Comparison Bar**: Sticky bottom bar showing selected cities with remove buttons
- **Comparison Modal**: Full-screen modal with:
  - **Temperature Comparison Chart**: Grouped bar chart showing temperatures side-by-side
  - **Humidity Comparison Chart**: Column chart comparing humidity levels
  - **Detailed Comparison Table**: Sortable table with all weather metrics
  - **Auto-Generated Insights**: 
    - Hottest city
    - Coolest city
    - Most humid city
    - Least humid city
    - Temperature range
    - Average temperature
- **Export Comparison**: Export comparison data as PDF or CSV
- **Share Comparison**: Share comparison results

![Comparison Mode](./docs/images/Comparison%20Mode.png)

#### Favorites System
- **Star Toggle**: Click star icon on any card to add/remove from favorites
- **Favorites Filter**: Toggle button to show only favorite cities
- **Favorites Counter**: Badge showing number of favorite cities
- **Persistent Storage**: Favorites saved in localStorage
- **Maximum Limit**: Up to 20 favorite cities
- **Empty State**: Beautiful empty state when no favorites exist

![Favorites](./docs/images/Favorites.png)

#### Weather Detail Modal
- **Click to Open**: Click any weather card to open detailed modal
- **Large Temperature Display**: Prominent temperature with unit
- **7-Day Temperature Forecast**: Interactive line chart using Chart.js showing:
  - Temperature progression over 7 days
  - Gradient fill under line
  - Smooth drawing animation
  - Dark theme support
  - Responsive design
- **Daily Breakdown Cards**: Cards showing:
  - Date
  - Weather icon (Material Icons)
  - Temperature
  - Humidity
  - Alternating background colors
- **Smooth Animations**: Slide-up modal with backdrop blur
- **Close Button**: Easy-to-access close button

![Detail Modal](./docs/images/Detail%20Modal.png)

### 📤 Export & Share Features

#### Export Capabilities
- **PDF Export**: 
  - Professional PDF with formatted table
  - Includes dashboard title, date/time, filters applied
  - Vodafone branding ready
  - Auto-download with meaningful filename
- **CSV Export**: 
  - Excel-compatible CSV format
  - UTF-8 BOM for proper Arabic character support
  - Includes all columns: City, Temperature (°C), Temperature (°F), Humidity, Date, Status
  - Instant download
- **Image Export**: 
  - Capture individual weather cards as PNG
  - High-resolution (2x scale)
  - Preserves styling and transparency
  - Icon button appears on card hover
- **Print View**: 
  - Optimized print layout
  - Hides unnecessary UI elements
  - Clear data formatting
  - Black and white friendly

![Export Options](./docs/images/Export%20Options.png)

#### Share Functionality
- **Web Share API**: Native share dialog on supported devices (mobile)
- **Copy to Clipboard**: Fallback for desktop browsers
- **Email Share**: Pre-filled email with formatted weather data
- **Formatted Share Text**: Beautiful text format with weather details and app URL
- **Share Individual Cards**: Share button on each weather card
- **Success Notifications**: Toast notifications for successful shares

### 🔔 Error Handling & Notifications

#### HTTP Error Interceptor
- **Centralized Error Handling**: All HTTP errors handled in one place
- **Automatic Retry Logic**: 
  - Retries network errors (status 0) - 1 attempt with 500ms delay
  - Retries server errors (5xx) - 1 attempt with 500ms delay
  - No retry for client errors (4xx)
- **Request Timeout**: 8-second timeout for faster error display
- **Error Categorization**: Specific error messages for:
  - Network errors (no connection)
  - Server errors (500, 502, 503, 504)
  - Client errors (400, 401, 403, 404)
  - Timeout errors
- **User-Friendly Messages**: All error messages translated and user-friendly

#### Toast Notifications
- **Multiple Types**: Error, Success, Warning, Info notifications
- **Stacking**: Up to 3 notifications visible at once
- **Auto-Dismiss**: Automatic dismissal after 5 seconds
- **Action Buttons**: Optional action buttons (Retry, Dismiss, Refresh)
- **Beautiful Design**: Glassmorphic design with color-coded borders
- **Material Icons**: Icon indicators for each notification type
- **Smooth Animations**: Slide-in/fade-in animations
- **RTL Support**: Proper positioning in RTL mode

#### Network Status Monitoring
- **Real-time Detection**: Monitors browser online/offline events
- **Status Notifications**: Shows notification when network status changes
- **Observable State**: Reactive network status via RxJS Observable
- **Auto-Retry**: Automatically retries failed requests when back online

#### Loading States
- **Global Loading Indicator**: Shows loading state for all HTTP requests
- **Request Counter**: Tracks multiple concurrent requests
- **Automatic Hide**: Hides when all requests complete
- **Loading Skeletons**: Skeleton screens during initial load

![Error Handling](./docs/images/Error%20Handling.png)


## 🛠️ Technology Stack

### Core Framework
- **Angular 17.3.12**: Latest Angular with standalone components and modern control flow
- **TypeScript 5.4.5**: Type-safe development
- **RxJS 7.8.0**: Reactive programming for async operations

### UI Libraries
- **Angular Material**: Material Design components and icons
- **Chart.js 4.5.1**: Beautiful, responsive charts for data visualization
- **SCSS**: Advanced styling with variables, mixins, and nested rules

### Internationalization
- **@ngx-translate/core 15.0.0**: Angular translation library
- **@ngx-translate/http-loader 8.0.0**: HTTP loader for translation files

### Export & Share Libraries
- **jsPDF 3.0.3**: PDF generation
- **jspdf-autotable 5.0.2**: Table formatting in PDFs
- **html2canvas 1.4.1**: DOM to canvas conversion for image export
- **file-saver 2.0.5**: File download functionality
- **papaparse 5.5.3**: CSV parsing and generation

## 🤔 Why These Libraries?

### Angular 17 with Standalone Components
**Why**: Angular 17 introduced standalone components, eliminating the need for NgModules. This results in:
- **Smaller bundle size**: Only import what you need
- **Better tree-shaking**: Unused code is automatically removed
- **Simpler architecture**: No module declarations needed
- **Modern development**: Aligns with latest Angular best practices

### RxJS
**Why**: RxJS is Angular's built-in reactive programming library. We use it for:
- **HTTP requests**: Observable-based API calls
- **State management**: BehaviorSubject for reactive state
- **Event handling**: Debouncing search input, handling multiple async operations
- **Memory management**: Proper subscription handling with `takeUntil`

**Alternative considered**: We could use NgRx for complex state management, but for this application, RxJS with services provides sufficient state management without the added complexity.

### Chart.js
**Why**: Chart.js is chosen for data visualization because:
- **Lightweight**: Smaller bundle size compared to D3.js
- **Easy integration**: Simple API for creating beautiful charts
- **Responsive**: Automatic responsive behavior
- **Well-maintained**: Active community and regular updates
- **No Angular wrapper needed**: Direct integration works perfectly

**Alternative considered**: ng2-charts was considered but Chart.js direct integration provides more control and flexibility.

### @ngx-translate
**Why**: @ngx-translate is the standard Angular i18n solution:
- **Angular-native**: Built specifically for Angular
- **Dynamic loading**: Load translations at runtime
- **Lazy loading**: Load translation files on demand
- **Simple API**: Easy to use with pipes and services
- **RTL support**: Built-in support for right-to-left languages

**Alternative considered**: Angular's built-in i18n was considered, but @ngx-translate provides more flexibility for runtime language switching.

### jsPDF & html2canvas
**Why**: These libraries enable client-side export functionality:
- **No server required**: All export happens in the browser
- **User privacy**: Data never leaves the user's device
- **Fast**: Instant export without network requests
- **Professional output**: High-quality PDF and image generation

### file-saver & papaparse
**Why**: 
- **file-saver**: Standard library for cross-browser file downloads
- **papaparse**: Industry-standard CSV parser with excellent UTF-8 support (important for Arabic text)

## 🚀 Getting Started

### Prerequisites
- Node.js 18.13+ 
- npm 9+ or yarn
- Angular CLI 17+

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd weather-dashboard
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
# or
ng serve
```

4. **Open your browser**
Navigate to `http://localhost:4200`

### Backend API
Make sure the backend API is running on `http://localhost:4454`. The application expects:
- `GET /forecast` - Returns array of cities with forecasts
- `GET /cityForecast/:id` - Returns forecast for specific city

## 📁 Project Structure

```
src/
├── app/
│   ├── components/          # Feature components
│   │   ├── weather-list/    # Main dashboard component
│   │   ├── weather-card/     # Individual city card
│   │   ├── weather-detail-modal/  # Detail view with charts
│   │   ├── comparison-bar/   # Comparison selection bar
│   │   ├── comparison-modal/ # Comparison view
│   │   ├── search-bar/       # Search input
│   │   ├── date-picker/      # Date selection
│   │   ├── pagination/       # Pagination controls
│   │   ├── export-share/     # Export/share dropdown
│   │   ├── dark-mode-toggle/ # Theme switcher
│   │   ├── language-switcher/ # Language toggle
│   │   └── temperature-toggle/ # Unit switcher
│   ├── core/
│   │   ├── interceptors/     # HTTP interceptors
│   │   │   └── error.interceptor.ts
│   │   ├── services/         # Core services
│   │   │   ├── loading.service.ts
│   │   │   ├── logger.service.ts
│   │   │   ├── network.service.ts
│   │   │   └── notification.service.ts
│   │   └── models/           # Core models
│   ├── services/             # Feature services
│   │   ├── weather.service.ts
│   │   ├── export.service.ts
│   │   ├── share.service.ts
│   │   ├── comparison.service.ts
│   │   ├── favorites.service.ts
│   │   ├── pagination.service.ts
│   │   └── theme.service.ts
│   ├── shared/
│   │   └── components/
│   │       └── notification-toast/  # Global notifications
│   ├── models/               # TypeScript interfaces
│   └── pipes/                # Custom pipes
├── assets/
│   ├── i18n/                 # Translation files
│   │   ├── en.json
│   │   └── ar.json
└── styles/                    # Global styles
```

## 🎯 Key Features Explained

### 1. Weather Dashboard
The main view displays all cities in a responsive grid layout. Each card shows:
- City name
- Temperature (with unit toggle)
- Humidity percentage
- Forecast date
- Temperature-based color coding

![Dashboard View](./docs/images/Dashboard%20View.png)


### 2. Search & Filter
- **Real-time search**: Debounced input (300ms) for optimal performance
- **Date filtering**: Select any available date from the forecast data
- **Favorites filter**: Toggle to show only favorite cities
- **Combined filters**: All filters work together seamlessly


### 3. City Comparison
Select up to 4 cities to compare:
- **Comparison Bar**: Sticky bar at bottom showing selected cities
- **Comparison Modal**: Full-screen view with:
  - Temperature comparison chart (bar chart)
  - Humidity comparison chart (column chart)
  - Detailed comparison table
  - Auto-generated insights (hottest, coolest, most humid, etc.)

![Comparison Mode](./docs/images/Comparison%20Mode.png)


### 4. Favorites System
- Click star icon on any card to add/remove from favorites
- Filter to show only favorites
- Persisted in localStorage
- Maximum 20 favorites

![Favorites](./docs/images/Favorites.png)


### 5. Detail Modal
Click any weather card to open detailed view:
- Large temperature display
- 7-day temperature forecast line chart
- Daily breakdown cards
- Smooth slide-up animation
- Responsive design

![Detail Modal](./docs/images/Detail%20Modal.png)


### 6. Export Features
- **PDF Export**: Professional PDF with formatted table
- **CSV Export**: Excel-compatible CSV with UTF-8 BOM
- **Image Export**: Capture individual cards or entire dashboard
- **Print View**: Optimized print layout

![Export Options](./docs/images/Export%20Options.png)


### 7. Share Functionality
- **Web Share API**: Native share dialog (mobile)
- **Copy to Clipboard**: Fallback for desktop
- **Email Share**: Pre-filled email with weather data
- **Formatted Text**: Beautiful shareable text format

### 8. Error Handling
- **HTTP Interceptor**: Catches all HTTP errors
- **Automatic Retry**: Retries failed requests (1 attempt for network errors)
- **User-friendly Messages**: Translated error messages
- **Toast Notifications**: Non-intrusive error display
- **Network Monitoring**: Detects online/offline status

![Error Handling](./docs/images/Error%20Handling.png)


## 🏗️ Architecture

### Component Architecture
- **Small Components**: Each component has a single responsibility
- **Standalone Components**: All components are standalone (Angular 17)
- **OnPush Change Detection**: Optimized performance
- **Reactive Forms**: FormControl for search input
- **TrackBy Functions**: Optimized *ngFor performance

### Service Architecture
- **Feature Services**: Domain-specific services (Weather, Export, Share)
- **Core Services**: Cross-cutting concerns (Loading, Logger, Network)
- **State Management**: RxJS BehaviorSubject for reactive state
- **Service Injection**: Lazy injection in interceptors to avoid circular dependencies

### Data Flow
```
Component → Service → HTTP → API
         ↓
    Observable
         ↓
    Component (via async pipe)
```

### Error Handling Flow
```
HTTP Request → Interceptor → Retry Logic → Error Handler → Notification Service → Toast Component
```

## 💻 Development

### Code Quality
- **TypeScript Strict Mode**: Full type safety
- **ESLint**: Code linting (if configured)
- **Prettier**: Code formatting (if configured)
- **JSDoc Comments**: Comprehensive documentation for public APIs
- **No console.log**: All logging through LoggerService
- **No commented code**: Clean codebase

### Best Practices
- ✅ Small, focused components
- ✅ OnPush change detection
- ✅ Proper unsubscription (takeUntil pattern)
- ✅ TrackBy for *ngFor
- ✅ Async pipe for observables
- ✅ Error handling in interceptors
- ✅ Loading states
- ✅ Accessibility (ARIA labels)
- ✅ RTL support
- ✅ Responsive design

### Running Tests
```bash
npm test
```

## 🏗️ Build

### Development Build
```bash
ng build
```

### Production Build
```bash
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Desktop**: > 1024px - Full grid layout
- **Tablet**: 768px - 1024px - Adjusted grid
- **Mobile**: < 768px - Single column, optimized controls
- **Small Mobile**: < 480px - Compact layout


## 🌍 Internationalization

### Supported Languages
- **English (en)**: Default language
- **Arabic (ar)**: Full RTL support

### Adding New Languages
1. Create translation file in `src/assets/i18n/[lang].json`
2. Add language to `app.component.ts`:
```typescript
this.translateService.addLangs(['en', 'ar', 'new-lang']);
```
3. Update language switcher component

## 🎨 Theming

### Light Mode
- Clean white cards
- Subtle shadows
- High contrast text
- Professional gradient accents

### Dark Mode
- Dark backgrounds
- Glassmorphic cards
- Vibrant accent colors
- Reduced eye strain

Theme preference is:
1. Saved in localStorage
2. Detects system preference
3. Auto-switches based on time (optional)

## 🔒 Security Considerations

- **XSS Protection**: Angular's built-in sanitization
- **CSRF Protection**: HTTP-only cookies (if implemented in backend)
- **Input Validation**: TypeScript types + runtime validation
- **Error Messages**: No sensitive data in error messages

## 📊 Performance Optimizations

- **OnPush Change Detection**: Reduces change detection cycles
- **TrackBy Functions**: Optimizes *ngFor rendering
- **Lazy Loading**: Dynamic imports for export libraries
- **Image Optimization**: Optimized image formats
- **Caching**: HTTP response caching with shareReplay
- **Debouncing**: Search input debounced to reduce API calls

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow Angular style guide
- Use TypeScript strict mode
- Write JSDoc for public methods
- Keep components small and focused
- Write meaningful commit messages


## 👨‍💻 Author

Built by Seif Ahmed ❤️


