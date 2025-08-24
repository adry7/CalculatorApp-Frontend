import { Component, inject, signal, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { CalculatorService } from '../../services/calculator.service';
import { ToasterService } from '../../services/toaster.service';
import { CalculatorButton, CalculationOperation } from '../../models/calculator.models';
import { Subject, takeUntil } from 'rxjs';

// Make CalculationOperation available in template
const CalcOp = CalculationOperation;

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  template: `
    <div class="calculator-container">
      <mat-card class="calculator-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>calculate</mat-icon>
            Calculator
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Display -->
          <div class="calculator-display">
            <div class="display-screen">
              <div class="previous-value" [class.visible]="showPreviousValue()">
                {{previousDisplayValue()}}
              </div>
              <div class="current-value">
                {{calculatorService.display()}}
              </div>
            </div>
          </div>

          <!-- Loading Overlay -->
          @if (calculatorService.isLoading()) {
            <div class="loading-overlay">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          }

          <!-- Button Grid -->
          <div class="calculator-buttons">
            <!-- Row 1: Clear, Clear Entry, Backspace, Divide -->
            <button mat-raised-button
                    class="calculator-btn action-btn"
                    (click)="onClear()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Clear all">
              C
            </button>
            <button mat-raised-button
                    class="calculator-btn action-btn"
                    (click)="onClearEntry()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Clear entry">
              CE
            </button>
            <button mat-raised-button
                    class="calculator-btn action-btn"
                    (click)="onBackspace()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Backspace">
              <mat-icon>backspace</mat-icon>
            </button>
            <button mat-raised-button
                    class="calculator-btn operation-btn"
                    (click)="onOperation(CalculationOperation.Divide)"
                    [disabled]="calculatorService.isLoading()"
                    [class.active]="isOperationActive('/')"
                    aria-label="Divide">
              ÷
            </button>

            <!-- Row 2: 7, 8, 9, Multiply -->
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('7')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Seven">
              7
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('8')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Eight">
              8
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('9')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Nine">
              9
            </button>
            <button mat-raised-button
                    class="calculator-btn operation-btn"
                    (click)="onOperation(CalculationOperation.Multiply)"
                    [disabled]="calculatorService.isLoading()"
                    [class.active]="isOperationActive('*')"
                    aria-label="Multiply">
              ×
            </button>

            <!-- Row 3: 4, 5, 6, Subtract -->
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('4')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Four">
              4
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('5')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Five">
              5
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('6')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Six">
              6
            </button>
            <button mat-raised-button
                    class="calculator-btn operation-btn"
                    (click)="onOperation(CalculationOperation.Subtract)"
                    [disabled]="calculatorService.isLoading()"
                    [class.active]="isOperationActive('-')"
                    aria-label="Subtract">
              −
            </button>

            <!-- Row 4: 1, 2, 3, Add -->
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('1')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="One">
              1
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('2')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Two">
              2
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('3')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Three">
              3
            </button>
            <button mat-raised-button
                    class="calculator-btn operation-btn"
                    (click)="onOperation(CalculationOperation.Add)"
                    [disabled]="calculatorService.isLoading()"
                    [class.active]="isOperationActive('+')"
                    aria-label="Add">
              +
            </button>

            <!-- Row 5: +/-, 0, ., = -->
            <button mat-raised-button
                    class="calculator-btn action-btn"
                    (click)="onToggleSign()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Toggle sign">
              +/−
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onNumber('0')"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Zero">
              0
            </button>
            <button mat-raised-button
                    class="calculator-btn number-btn"
                    (click)="onDecimal()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Decimal point">
              .
            </button>
            <button mat-raised-button
                    class="calculator-btn equals-btn"
                    (click)="onEquals()"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="Equals">
              =
            </button>

            <!-- Row 6: Modulo operation -->
            <button mat-raised-button
                    class="calculator-btn operation-btn modulo-btn"
                    (click)="onOperation(CalculationOperation.Modulo)"
                    [disabled]="calculatorService.isLoading()"
                    [class.active]="isOperationActive('%')"
                    aria-label="Modulo">
              mod
            </button>
          </div>

          <!-- Error Display -->
          @if (calculatorService.error()) {
            <div class="error-display">
              <mat-icon>error</mat-icon>
              {{calculatorService.error()}}
            </div>
          }
        </mat-card-content>
      </mat-card>

      <!-- Keyboard Instructions -->
      <mat-card class="instructions-card">
        <mat-card-content>
          <h3><mat-icon>keyboard</mat-icon> Keyboard Shortcuts</h3>
          <div class="shortcuts">
            <div class="shortcut">
              <span class="key">0-9</span>
              <span class="desc">Numbers</span>
            </div>
            <div class="shortcut">
              <span class="key">+ - * /</span>
              <span class="desc">Operations</span>
            </div>
            <div class="shortcut">
              <span class="key">%</span>
              <span class="desc">Modulo</span>
            </div>
            <div class="shortcut">
              <span class="key">Enter</span>
              <span class="desc">Equals</span>
            </div>
            <div class="shortcut">
              <span class="key">Escape</span>
              <span class="desc">Clear</span>
            </div>
            <div class="shortcut">
              <span class="key">Backspace</span>
              <span class="desc">Delete</span>
            </div>
            <div class="shortcut">
              <span class="key">.</span>
              <span class="desc">Decimal</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .calculator-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 20px;
      max-width: 500px;
      margin: 0 auto;
    }

    .calculator-card {
      width: 100%;
      position: relative;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 24px;
      font-weight: 600;
    }

    .calculator-display {
      background: #1e1e1e;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      min-height: 80px;
      position: relative;
    }

    .display-screen {
      color: white;
      font-family: 'Roboto Mono', monospace;
      text-align: right;
    }

    .previous-value {
      font-size: 16px;
      color: #888;
      height: 20px;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .previous-value.visible {
      opacity: 1;
    }

    .current-value {
      font-size: 32px;
      font-weight: 300;
      line-height: 1.2;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-height: 64px;
      overflow: hidden;
    }

    .calculator-buttons {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }

    .calculator-btn {
      aspect-ratio: 1;
      font-size: 18px;
      font-weight: 500;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .number-btn {
      background-color: #f5f5f5;
      color: #333;
    }

    .number-btn:hover:not(:disabled) {
      background-color: #e0e0e0;
      transform: translateY(-1px);
    }

    .operation-btn {
      background-color: #ff9500;
      color: white;
    }

    .operation-btn:hover:not(:disabled) {
      background-color: #e6850e;
      transform: translateY(-1px);
    }

    .operation-btn.active {
      background-color: #fff;
      color: #ff9500;
      border: 2px solid #ff9500;
    }

    .action-btn {
      background-color: #a6a6a6;
      color: white;
    }

    .action-btn:hover:not(:disabled) {
      background-color: #8f8f8f;
      transform: translateY(-1px);
    }

    .equals-btn {
      background-color: #ff9500;
      color: white;
      font-size: 24px;
    }

    .equals-btn:hover:not(:disabled) {
      background-color: #e6850e;
      transform: translateY(-1px);
    }

    .modulo-btn {
      grid-column: 1 / -1;
      font-size: 16px;
    }

    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.1);
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 8px;
      z-index: 10;
    }

    .error-display {
      background-color: #ffebee;
      border: 1px solid #f44336;
      border-radius: 4px;
      padding: 12px;
      color: #c62828;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .instructions-card {
      width: 100%;
    }

    .shortcuts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
    }

    .shortcut {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .key {
      font-family: 'Roboto Mono', monospace;
      background-color: #333;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .desc {
      font-size: 14px;
      color: #666;
    }

    /* Responsive adjustments */
    @media (max-width: 600px) {
      .calculator-container {
        padding: 10px;
      }

      .calculator-buttons {
        gap: 8px;
      }

      .calculator-btn {
        font-size: 16px;
      }

      .current-value {
        font-size: 28px;
      }

      .shortcuts {
        grid-template-columns: 1fr;
      }
    }

    /* Accessibility improvements */
    .calculator-btn:focus {
      outline: 2px solid #2196f3;
      outline-offset: 2px;
    }

    .calculator-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    /* Animation for button presses */
    .calculator-btn:active:not(:disabled) {
      transform: translateY(1px) scale(0.98);
    }
  `]
})
export class CalculatorComponent implements OnInit, OnDestroy {
  public readonly calculatorService = inject(CalculatorService);
  private readonly toasterService = inject(ToasterService);
  
  private readonly destroy$ = new Subject<void>();
  
  // Make CalculationOperation available in template
  public readonly CalculationOperation = CalculationOperation;
  
  // UI State
  public readonly showPreviousValue = signal<boolean>(false);
  public readonly previousDisplayValue = signal<string>('');

  ngOnInit(): void {
    // Load initial history and statistics
    this.calculatorService.getHistory().subscribe();
    this.calculatorService.getStatistics().subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handle keyboard input
   */
  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    event.preventDefault();
    
    const key = event.key;
    
    // Numbers
    if (/^[0-9]$/.test(key)) {
      this.onNumber(key);
    }
    // Operations
    else if (key === '+') {
      this.onOperation(CalculationOperation.Add);
    }
    else if (key === '-') {
      this.onOperation(CalculationOperation.Subtract);
    }
    else if (key === '*') {
      this.onOperation(CalculationOperation.Multiply);
    }
    else if (key === '/') {
      this.onOperation(CalculationOperation.Divide);
    }
    else if (key === '%') {
      this.onOperation(CalculationOperation.Modulo);
    }
    // Special keys
    else if (key === 'Enter' || key === '=') {
      this.onEquals();
    }
    else if (key === 'Escape') {
      this.onClear();
    }
    else if (key === 'Backspace') {
      this.onBackspace();
    }
    else if (key === '.') {
      this.onDecimal();
    }
    else if (key === 'Delete') {
      this.onClearEntry();
    }
  }

  /**
   * Handle number input
   */
  onNumber(num: string): void {
    this.calculatorService.inputNumber(num);
    this.updatePreviousDisplay();
  }

  /**
   * Handle decimal input
   */
  onDecimal(): void {
    this.calculatorService.inputDecimal();
  }

  /**
   * Handle operation input
   */
  onOperation(operation: CalculationOperation): void {
    this.calculatorService.inputOperation(operation);
    this.updatePreviousDisplay();
  }

  /**
   * Handle equals operation
   */
  onEquals(): void {
    this.calculatorService.equals();
    this.updatePreviousDisplay();
  }

  /**
   * Clear all
   */
  onClear(): void {
    this.calculatorService.clear();
    this.showPreviousValue.set(false);
    this.previousDisplayValue.set('');
  }

  /**
   * Clear entry
   */
  onClearEntry(): void {
    this.calculatorService.clearEntry();
  }

  /**
   * Backspace
   */
  onBackspace(): void {
    this.calculatorService.backspace();
  }

  /**
   * Toggle sign
   */
  onToggleSign(): void {
    this.calculatorService.toggleSign();
  }

  /**
   * Check if operation is active
   */
  isOperationActive(operation: string): boolean {
    const currentState = this.calculatorService.calculatorState();
    return currentState.operation === operation && currentState.waitingForNewValue;
  }

  /**
   * Update previous display value
   */
  private updatePreviousDisplay(): void {
    const currentState = this.calculatorService.calculatorState();
    
    if (currentState.previousValue !== null && currentState.operation) {
      const operationSymbols = {
        [CalculationOperation.Add]: '+',
        [CalculationOperation.Subtract]: '−',
        [CalculationOperation.Multiply]: '×',
        [CalculationOperation.Divide]: '÷',
        [CalculationOperation.Modulo]: 'mod'
      };
      
      const symbol = operationSymbols[currentState.operation] || currentState.operation;
      this.previousDisplayValue.set(`${currentState.previousValue} ${symbol}`);
      this.showPreviousValue.set(true);
    } else {
      this.showPreviousValue.set(false);
      this.previousDisplayValue.set('');
    }
  }
}