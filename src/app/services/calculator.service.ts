import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError, tap, finalize } from 'rxjs/operators';
import {
  CalculationRequest,
  CalculationResponse,
  CalculationHistory,
  CalculationHistoryQuery,
  DeleteCalculationsRequest,
  CalculationStatistics,
  CalculatorState,
  CalculationOperation
} from '../models/calculator.models';
import { ApiResponse } from '../models/auth.models';
import { LoadingState } from '../models/common.models';

@Injectable({
  providedIn: 'root'
})
export class CalculatorService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = 'https://localhost:5149/api/calculator';

  // Signals for reactive state management
  private readonly _loadingState = signal<LoadingState>({ isLoading: false });
  private readonly _calculatorState = signal<CalculatorState>({
    display: '0',
    previousValue: null,
    operation: null,
    waitingForNewValue: false,
    isNewCalculation: true
  });
  private readonly _history = signal<CalculationResponse[]>([]);
  private readonly _statistics = signal<CalculationStatistics | null>(null);

  // Public reactive state
  public readonly loadingState = this._loadingState.asReadonly();
  public readonly calculatorState = this._calculatorState.asReadonly();
  public readonly history = this._history.asReadonly();
  public readonly statistics = this._statistics.asReadonly();

  // Computed values
  public readonly isLoading = computed(() => this._loadingState().isLoading);
  public readonly error = computed(() => this._loadingState().error);
  public readonly display = computed(() => this._calculatorState().display);
  public readonly hasHistory = computed(() => this._history().length > 0);

  /**
   * Perform calculation
   */
  calculate(request: CalculationRequest): Observable<CalculationResponse> {
    this.setLoadingState(true);

    return this.http.post<ApiResponse<CalculationResponse>>(`${this.API_BASE_URL}/calculate`, request)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Calculation failed');
        }),
        tap(result => {
          // Update local state
          this.updateCalculatorState(result.result.toString());
          // Add to history
          const currentHistory = this._history();
          this._history.set([result, ...currentHistory]);
        }),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Get calculation history with pagination
   */
  getHistory(query?: CalculationHistoryQuery): Observable<CalculationHistory> {
    this.setLoadingState(true);

    let params = new HttpParams();
    if (query) {
      if (query.page) params = params.set('page', query.page.toString());
      if (query.pageSize) params = params.set('pageSize', query.pageSize.toString());
      if (query.operation) params = params.set('operation', query.operation);
      if (query.dateFrom) params = params.set('dateFrom', query.dateFrom);
      if (query.dateTo) params = params.set('dateTo', query.dateTo);
      if (query.searchTerm) params = params.set('searchTerm', query.searchTerm);
    }

    return this.http.get<ApiResponse<CalculationHistory>>(`${this.API_BASE_URL}/history`, { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to get history');
        }),
        tap(history => {
          // Update local history if it's the first page
          if (!query || query.page === 1) {
            this._history.set(history.items);
          }
        }),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Delete specific calculation
   */
  deleteCalculation(id: string): Observable<void> {
    this.setLoadingState(true);

    return this.http.delete<ApiResponse<void>>(`${this.API_BASE_URL}/history/${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return;
          }
          throw new Error(response.error?.message || 'Delete failed');
        }),
        tap(() => {
          // Remove from local history
          const currentHistory = this._history();
          this._history.set(currentHistory.filter(item => item.id !== id));
        }),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Delete multiple calculations
   */
  deleteCalculations(ids: string[]): Observable<void> {
    this.setLoadingState(true);

    const request: DeleteCalculationsRequest = { ids };

    return this.http.delete<ApiResponse<void>>(`${this.API_BASE_URL}/history/batch`, { body: request })
      .pipe(
        map(response => {
          if (response.success) {
            return;
          }
          throw new Error(response.error?.message || 'Batch delete failed');
        }),
        tap(() => {
          // Remove from local history
          const currentHistory = this._history();
          this._history.set(currentHistory.filter(item => !ids.includes(item.id)));
        }),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Clear all calculation history
   */
  clearHistory(): Observable<void> {
    this.setLoadingState(true);

    return this.http.delete<ApiResponse<void>>(`${this.API_BASE_URL}/history`)
      .pipe(
        map(response => {
          if (response.success) {
            return;
          }
          throw new Error(response.error?.message || 'Clear history failed');
        }),
        tap(() => {
          // Clear local history
          this._history.set([]);
        }),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Get calculation statistics
   */
  getStatistics(): Observable<CalculationStatistics> {
    this.setLoadingState(true);

    return this.http.get<ApiResponse<CalculationStatistics>>(`${this.API_BASE_URL}/statistics`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to get statistics');
        }),
        tap(stats => this._statistics.set(stats)),
        catchError(error => this.handleError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Calculator UI Methods
   */

  /**
   * Input number
   */
  inputNumber(num: string): void {
    const currentState = this._calculatorState();

    if (currentState.waitingForNewValue || currentState.isNewCalculation) {
      this.updateCalculatorState(num);
    } else {
      const newDisplay = currentState.display === '0' ? num : currentState.display + num;
      this.updateCalculatorState(newDisplay);
    }
  }

  /**
   * Input decimal point
   */
  inputDecimal(): void {
    const currentState = this._calculatorState();

    if (currentState.waitingForNewValue || currentState.isNewCalculation) {
      this.updateCalculatorState('0.');
    } else if (!currentState.display.includes('.')) {
      this.updateCalculatorState(currentState.display + '.');
    }
  }

  /**
   * Input operation
   */
  inputOperation(operation: CalculationOperation): void {
    const currentState = this._calculatorState();
    const currentValue = parseFloat(currentState.display);

    if (currentState.previousValue === null) {
      this._calculatorState.update(state => ({
        ...state,
        previousValue: currentValue,
        operation: operation,
        waitingForNewValue: true,
        isNewCalculation: false
      }));
    } else if (currentState.operation && !currentState.waitingForNewValue) {
      // Perform the pending operation
      const request: CalculationRequest = {
        firstNumber: currentState.previousValue,
        secondNumber: currentValue,
        operation: currentState.operation
      };

      this.calculate(request).subscribe({
        next: (result) => {
          this._calculatorState.update(state => ({
            ...state,
            previousValue: result.result,
            operation: operation,
            waitingForNewValue: true,
            isNewCalculation: false
          }));
        }
      });
    } else {
      this._calculatorState.update(state => ({
        ...state,
        operation: operation,
        waitingForNewValue: true
      }));
    }
  }

  /**
   * Perform equals operation
   */
  equals(): void {
    const currentState = this._calculatorState();

    if (currentState.previousValue !== null && currentState.operation) {
      const request: CalculationRequest = {
        firstNumber: currentState.previousValue,
        secondNumber: parseFloat(currentState.display),
        operation: currentState.operation
      };

      this.calculate(request).subscribe({
        next: (result) => {
          this._calculatorState.update(state => ({
            ...state,
            previousValue: null,
            operation: null,
            waitingForNewValue: false,
            isNewCalculation: true
          }));
        }
      });
    }
  }

  /**
   * Clear calculator
   */
  clear(): void {
    this._calculatorState.set({
      display: '0',
      previousValue: null,
      operation: null,
      waitingForNewValue: false,
      isNewCalculation: true
    });
  }

  /**
   * Clear entry
   */
  clearEntry(): void {
    this.updateCalculatorState('0');
  }

  /**
   * Backspace
   */
  backspace(): void {
    const currentState = this._calculatorState();
    let newDisplay = currentState.display;

    if (newDisplay.length > 1) {
      newDisplay = newDisplay.slice(0, -1);
    } else {
      newDisplay = '0';
    }

    this.updateCalculatorState(newDisplay);
  }

  /**
   * Toggle sign
   */
  toggleSign(): void {
    const currentState = this._calculatorState();
    const currentValue = parseFloat(currentState.display);

    if (currentValue !== 0) {
      this.updateCalculatorState((-currentValue).toString());
    }
  }

  /**
   * Private helper methods
   */

  private updateCalculatorState(display: string): void {
    this._calculatorState.update(state => ({
      ...state,
      display,
      waitingForNewValue: false,
      isNewCalculation: false
    }));
  }

  private setLoadingState(isLoading: boolean, error?: string | null): void {
    this._loadingState.set({ isLoading, error });
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unexpected error occurred';

    if (error?.message) {
      errorMessage = error.message;
    } else if (error?.error?.message) {
      errorMessage = error.error.message;
    }

    this.setLoadingState(false, errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
