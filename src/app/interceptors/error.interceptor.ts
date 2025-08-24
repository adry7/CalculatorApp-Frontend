import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToasterService } from '../services/toaster.service';

/**
 * HTTP Interceptor for global error handling
 */
export const errorInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const toasterService = inject(ToasterService);
  
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred';
      let errorTitle = 'Error';
      
      // Handle different error scenarios
      switch (error.status) {
        case 0:
          // Network error
          errorTitle = 'Network Error';
          errorMessage = 'Unable to connect to the server. Please check your internet connection.';
          break;
          
        case 400:
          // Bad Request
          errorTitle = 'Invalid Request';
          if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else {
            errorMessage = 'The request could not be processed. Please check your input.';
          }
          break;
          
        case 401:
          // Unauthorized - Don't show toast as auth service handles this
          break;
          
        case 403:
          // Forbidden
          errorTitle = 'Access Denied';
          errorMessage = 'You do not have permission to perform this action.';
          break;
          
        case 404:
          // Not Found
          errorTitle = 'Not Found';
          errorMessage = 'The requested resource could not be found.';
          break;
          
        case 409:
          // Conflict
          errorTitle = 'Conflict';
          if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          } else {
            errorMessage = 'A conflict occurred while processing your request.';
          }
          break;
          
        case 422:
          // Unprocessable Entity (Validation errors)
          errorTitle = 'Validation Error';
          if (error.error?.error?.errors) {
            // Format validation errors
            const validationErrors = error.error.error.errors;
            const errorMessages = Object.values(validationErrors)
              .flat()
              .join(', ');
            errorMessage = errorMessages;
          } else if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          } else {
            errorMessage = 'Please correct the validation errors and try again.';
          }
          break;
          
        case 500:
          // Internal Server Error
          errorTitle = 'Server Error';
          errorMessage = 'An internal server error occurred. Please try again later.';
          break;
          
        case 502:
          // Bad Gateway
          errorTitle = 'Service Unavailable';
          errorMessage = 'The service is temporarily unavailable. Please try again later.';
          break;
          
        case 503:
          // Service Unavailable
          errorTitle = 'Service Unavailable';
          errorMessage = 'The service is currently undergoing maintenance. Please try again later.';
          break;
          
        default:
          // Generic error
          if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          }
          break;
      }
      
      // Show error toast (except for 401 which is handled by auth service)
      if (error.status !== 401) {
        toasterService.showError(errorTitle, errorMessage);
      }
      
      // Log error for debugging
      console.error('HTTP Error:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: errorMessage,
        error: error.error
      });
      
      return throwError(() => error);
    })
  );
};