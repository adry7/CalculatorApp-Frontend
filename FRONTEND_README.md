# Calculator Pro - Angular 17 Frontend

A professional calculator application built with Angular 17, featuring a modern UI with Material Design, comprehensive authentication, calculation history, and user profile management.

## Features

### Core Functionality
- **Calculator Operations**: Addition (+), Subtraction (-), Multiplication (*), Division (/), and Modulo (%)
- **Keyboard Support**: Full keyboard navigation and shortcuts
- **Real-time Display**: Live calculation display with operation preview
- **Error Handling**: Comprehensive error handling and validation

### Authentication & Security
- **User Registration & Login**: Secure authentication with JWT tokens
- **Token Management**: Automatic token refresh and renewal
- **Route Protection**: Guards protecting authenticated routes
- **Password Security**: Strong password requirements and validation

### History Management
- **Calculation History**: Complete history of all calculations
- **Search & Filter**: Search calculations by expression, filter by operation and date
- **Pagination**: Efficient pagination for large history sets
- **Bulk Operations**: Delete individual calculations or clear all history

### User Profile
- **Profile Management**: Update personal information and email
- **Password Change**: Secure password change with validation
- **Usage Statistics**: Detailed calculation statistics and analytics
- **Operation Breakdown**: Visual breakdown of operation usage

### Modern UI/UX
- **Material Design**: Beautiful, accessible interface with Material components
- **Responsive Design**: Mobile-first design that works on all devices
- **Dark Theme Ready**: Infrastructure for dark theme support
- **Accessibility**: WCAG compliant with keyboard navigation and screen reader support

## Technology Stack

### Framework & Language
- **Angular 17**: Latest version with standalone components
- **TypeScript**: Type-safe development
- **RxJS**: Reactive programming with Observables

### UI Framework
- **Angular Material 19**: Material Design components
- **Material Icons**: Comprehensive icon library
- **Custom SCSS**: Enhanced styling and theming

### State Management
- **Angular Signals**: Reactive state management (Angular 17 feature)
- **Services**: Centralized business logic
- **Local Storage**: Client-side data persistence

### Security
- **JWT Authentication**: JSON Web Token based authentication
- **HTTP Interceptors**: Automatic token attachment and error handling
- **Route Guards**: Protection for authenticated routes
- **CSRF Protection**: Cross-site request forgery protection

## Project Structure

```
src/
├── app/
│   ├── components/          # UI Components
│   │   ├── auth/           # Authentication components
│   │   │   ├── login/      # Login component
│   │   │   └── register/   # Registration component
│   │   ├── calculator/     # Calculator component
│   │   ├── dashboard/      # Dashboard component
│   │   ├── history/        # History management
│   │   ├── profile/        # User profile
│   │   └── layout/         # Layout components
│   │       ├── navbar/     # Navigation bar
│   │       └── toaster/    # Toast notifications
│   ├── services/           # Business Logic Services
│   │   ├── auth.service.ts      # Authentication service
│   │   ├── calculator.service.ts # Calculator operations
│   │   ├── toaster.service.ts   # Toast notifications
│   │   └── loading.service.ts   # Global loading state
│   ├── guards/             # Route Guards
│   │   ├── auth.guard.ts        # Authentication guard
│   │   └── guest.guard.ts       # Guest only guard
│   ├── interceptors/       # HTTP Interceptors
│   │   ├── auth.interceptor.ts     # Token management
│   │   ├── error.interceptor.ts    # Error handling
│   │   └── loading.interceptor.ts  # Loading state
│   ├── models/             # TypeScript Interfaces
│   │   ├── auth.models.ts       # Authentication models
│   │   ├── calculator.models.ts # Calculator models
│   │   └── common.models.ts     # Shared models
│   ├── app.component.ts    # Root component
│   ├── app.config.ts       # Application configuration
│   └── app.routes.ts       # Route configuration
├── styles.scss             # Global styles
└── index.html             # HTML entry point
```

## Installation & Setup

### Prerequisites
- Node.js (v18.19.1 or higher)
- npm (v9.0.0 or higher)
- Angular CLI (v17.0.0 or higher)

### Installation
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd angular-calculator-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API URL**
   Update the API base URLs in the service files:
   - `src/app/services/auth.service.ts`
   - `src/app/services/calculator.service.ts`
   
   Change `https://localhost:7000/api` to your actual API URL.

4. **Development server**
   ```bash
   ng serve
   ```
   Navigate to `http://localhost:4200/`

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run build:prod` - Build for production with optimizations
- `npm run test` - Run unit tests
- `npm run lint` - Run ESLint
- `npm run e2e` - Run end-to-end tests

## Configuration

### Environment Variables
Update the API URLs in the following files:
- `src/app/services/auth.service.ts` - Line 27
- `src/app/services/calculator.service.ts` - Line 24

### API Integration
The application expects the following API endpoints:

**Authentication**
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- POST `/api/auth/refresh-token` - Token refresh
- POST `/api/auth/revoke-token` - Token revocation
- GET `/api/auth/profile` - Get user profile
- PUT `/api/auth/profile` - Update user profile
- POST `/api/auth/change-password` - Change password

**Calculator**
- POST `/api/calculator/calculate` - Perform calculation
- GET `/api/calculator/history` - Get calculation history
- DELETE `/api/calculator/history/{id}` - Delete calculation
- DELETE `/api/calculator/history/batch` - Delete multiple calculations
- DELETE `/api/calculator/history` - Clear all history
- GET `/api/calculator/statistics` - Get usage statistics

## Features in Detail

### Calculator Component
- **Visual Calculator**: Click-based number pad with operation buttons
- **Keyboard Support**: Full keyboard shortcuts for all operations
- **Operation Preview**: Shows current operation and previous value
- **Error Handling**: Handles division by zero and invalid operations
- **Responsive Design**: Adapts to different screen sizes

### Authentication System
- **JWT Token Management**: Secure token storage and automatic refresh
- **Form Validation**: Client-side validation with server-side error handling
- **Password Requirements**: Enforced strong password policies
- **Remember User**: Persistent login across browser sessions

### History Management
- **Advanced Filtering**: Filter by operation type, date range, and search term
- **Pagination**: Efficient handling of large datasets
- **Bulk Operations**: Select and delete multiple calculations
- **Real-time Updates**: History updates immediately after calculations

### Profile Dashboard
- **Personal Information**: Update name and email address
- **Security**: Change password with current password verification
- **Statistics**: Detailed analytics of calculation usage
- **Visual Charts**: Operation breakdown with percentages

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0-9` | Number input |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `%` | Modulo |
| `.` | Decimal point |
| `Enter` or `=` | Calculate result |
| `Escape` | Clear all |
| `Backspace` | Delete last digit |
| `Delete` | Clear entry |

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Android Chrome)

## Accessibility Features

- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus indicators
- **Color Contrast**: WCAG AA compliant colors
- **Screen Reader Support**: Semantic HTML structure

## Performance Optimizations

- **Lazy Loading**: Route-based code splitting
- **OnPush Change Detection**: Optimized change detection
- **Signals**: Reactive state management with Angular 17
- **Tree Shaking**: Unused code elimination
- **Bundle Optimization**: Minimized production builds

## Security Features

- **XSS Protection**: Content sanitization
- **CSRF Prevention**: Token-based protection
- **Secure Headers**: HTTP security headers
- **Input Validation**: Client and server-side validation
- **JWT Token Security**: Secure token handling

## Deployment

### Production Build
```bash
ng build --configuration production
```

### Environment Configuration
Update the API URLs for different environments:
- Development: `http://localhost:7000/api`
- Production: `https://your-api-domain.com/api`

### Hosting
The application can be hosted on:
- Netlify
- Vercel
- AWS S3 + CloudFront
- Azure Static Web Apps
- Any static web hosting service

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

## API Contract

The frontend expects specific response formats from the backend API. Refer to the model files in `src/app/models/` for the expected data structures.

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure your API server has CORS configured for your frontend domain
2. **Token Expiration**: Check that refresh token logic is working properly
3. **Route Not Found**: Ensure the server is configured to serve `index.html` for all routes
4. **Build Errors**: Check that all dependencies are installed and versions match

### Development Tips

- Use Angular DevTools for debugging
- Enable source maps for better debugging experience
- Use the network tab to monitor API calls
- Check browser console for errors and warnings

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

For questions or support, please contact the development team.

---

Built with ❤️ using Angular 17 and Material Design