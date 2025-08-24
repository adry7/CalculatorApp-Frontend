import { Component, inject, signal, OnInit, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { SelectionModel } from '@angular/cdk/collections';
import { CalculatorService } from '../../services/calculator.service';
import { ToasterService } from '../../services/toaster.service';
import { 
  CalculationResponse, 
  CalculationHistory, 
  CalculationHistoryQuery, 
  CalculationOperation 
} from '../../models/calculator.models';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatPaginatorModule,
    MatCheckboxModule,
    MatMenuModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatChipsModule
  ],
  template: `
    <div class="history-container">
      <mat-card class="history-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>history</mat-icon>
            Calculation History
          </mat-card-title>
          <div class="header-actions">
            <button mat-icon-button
                    [matMenuTriggerFor]="actionsMenu"
                    [disabled]="calculatorService.isLoading()"
                    aria-label="More actions">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionsMenu="matMenu">
              <button mat-menu-item
                      (click)="onClearAllHistory()"
                      [disabled]="!calculatorService.hasHistory()">
                <mat-icon>clear_all</mat-icon>
                <span>Clear All History</span>
              </button>
              <button mat-menu-item
                      (click)="onDeleteSelected()"
                      [disabled]="!hasSelectedItems()">
                <mat-icon>delete</mat-icon>
                <span>Delete Selected ({{selection.selected.length}})</span>
              </button>
              <button mat-menu-item (click)="onRefresh()">
                <mat-icon>refresh</mat-icon>
                <span>Refresh</span>
              </button>
            </mat-menu>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters -->
          <div class="filters-section">
            <form [formGroup]="filterForm" class="filters-form">
              <!-- Search -->
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Search expressions</mat-label>
                <input matInput
                       formControlName="searchTerm"
                       placeholder="e.g., 10 + 5"
                       autocomplete="off">
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <!-- Operation Filter -->
              <mat-form-field appearance="outline" class="operation-field">
                <mat-label>Operation</mat-label>
                <mat-select formControlName="operation">
                  <mat-option value="">All Operations</mat-option>
                  <mat-option value="+">Addition (+)</mat-option>
                  <mat-option value="-">Subtraction (−)</mat-option>
                  <mat-option value="*">Multiplication (×)</mat-option>
                  <mat-option value="/">Division (÷)</mat-option>
                  <mat-option value="%">Modulo (%)</mat-option>
                </mat-select>
              </mat-form-field>

              <!-- Date Range -->
              <mat-form-field appearance="outline" class="date-field">
                <mat-label>From Date</mat-label>
                <input matInput
                       [matDatepicker]="fromPicker"
                       formControlName="dateFrom"
                       readonly>
                <mat-datepicker-toggle matSuffix [for]="fromPicker"></mat-datepicker-toggle>
                <mat-datepicker #fromPicker></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline" class="date-field">
                <mat-label>To Date</mat-label>
                <input matInput
                       [matDatepicker]="toPicker"
                       formControlName="dateTo"
                       readonly>
                <mat-datepicker-toggle matSuffix [for]="toPicker"></mat-datepicker-toggle>
                <mat-datepicker #toPicker></mat-datepicker>
              </mat-form-field>

              <!-- Clear Filters -->
              <button mat-icon-button
                      type="button"
                      (click)="onClearFilters()"
                      matTooltip="Clear filters"
                      [disabled]="calculatorService.isLoading()">
                <mat-icon>filter_alt_off</mat-icon>
              </button>
            </form>

            <!-- Active Filters -->
            @if (hasActiveFilters()) {
              <div class="active-filters">
                <mat-chip-listbox aria-label="Active filters">
                  @if (filterForm.get('searchTerm')?.value) {
                    <mat-chip-option (removed)="removeFilter('searchTerm')">
                      Search: {{filterForm.get('searchTerm')?.value}}
                      <mat-icon matChipRemove>cancel</mat-icon>
                    </mat-chip-option>
                  }
                  @if (filterForm.get('operation')?.value) {
                    <mat-chip-option (removed)="removeFilter('operation')">
                      Operation: {{getOperationLabel(filterForm.get('operation')?.value)}}
                      <mat-icon matChipRemove>cancel</mat-icon>
                    </mat-chip-option>
                  }
                  @if (filterForm.get('dateFrom')?.value) {
                    <mat-chip-option (removed)="removeFilter('dateFrom')">
                      From: {{filterForm.get('dateFrom')?.value | date}}
                      <mat-icon matChipRemove>cancel</mat-icon>
                    </mat-chip-option>
                  }
                  @if (filterForm.get('dateTo')?.value) {
                    <mat-chip-option (removed)="removeFilter('dateTo')">
                      To: {{filterForm.get('dateTo')?.value | date}}
                      <mat-icon matChipRemove>cancel</mat-icon>
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              </div>
            }
          </div>

          <mat-divider></mat-divider>

          <!-- Loading State -->
          @if (calculatorService.isLoading()) {
            <div class="loading-section">
              <mat-spinner diameter="40"></mat-spinner>
              <p>Loading history...</p>
            </div>
          }

          <!-- History List -->
          @if (!calculatorService.isLoading() && historyData()) {
            <div class="history-list">
              <!-- Select All -->
              @if (historyData()?.items && historyData()!.items.length > 0) {
                <div class="select-all-row">
                  <mat-checkbox
                    [checked]="selection.hasValue() && isAllSelected()"
                    [indeterminate]="selection.hasValue() && !isAllSelected()"
                    (change)="$event ? toggleAllRows() : null"
                    aria-label="Select all">
                    Select all
                  </mat-checkbox>
                  <span class="selection-info">
                    @if (selection.hasValue()) {
                      {{selection.selected.length}} of {{historyData()!.items.length}} selected
                    }
                  </span>
                </div>
              }

              <!-- History Items -->
              @for (item of historyData()?.items; track item.id) {
                <div class="history-item" [class.selected]="selection.isSelected(item.id)">
                  <mat-checkbox
                    [checked]="selection.isSelected(item.id)"
                    (change)="$event ? selection.toggle(item.id) : null"
                    aria-label="Select item">
                  </mat-checkbox>

                  <div class="item-content">
                    <div class="expression">{{item.expression}}</div>
                    <div class="result">= {{item.result}}</div>
                  </div>

                  <div class="item-meta">
                    <div class="timestamp">{{item.timestamp | date:'short'}}</div>
                    <button mat-icon-button
                            (click)="onDeleteItem(item.id)"
                            [disabled]="calculatorService.isLoading()"
                            aria-label="Delete calculation"
                            class="delete-btn">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </div>
              } @empty {
                <div class="empty-state">
                  <mat-icon>calculate</mat-icon>
                  <h3>No calculations found</h3>
                  <p>Start using the calculator to see your calculation history here.</p>
                </div>
              }

              <!-- Pagination -->
              @if (historyData()?.totalPages && historyData()!.totalPages > 1) {
                <mat-paginator
                  [length]="historyData()?.totalItems"
                  [pageSize]="historyData()?.pageSize"
                  [pageIndex]="(historyData()?.currentPage || 1) - 1"
                  [pageSizeOptions]="[10, 25, 50, 100]"
                  [showFirstLastButtons]="true"
                  (page)="onPageChange($event)"
                  aria-label="Select page">
                </mat-paginator>
              }
            </div>
          }

          <!-- Error State -->
          @if (calculatorService.error() && !calculatorService.isLoading()) {
            <div class="error-state">
              <mat-icon>error</mat-icon>
              <h3>Failed to load history</h3>
              <p>{{calculatorService.error()}}</p>
              <button mat-raised-button color="primary" (click)="onRefresh()">
                Try Again
              </button>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .history-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }

    .history-card {
      width: 100%;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 24px;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .filters-section {
      margin-bottom: 20px;
    }

    .filters-form {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr auto;
      gap: 16px;
      align-items: start;
      margin-bottom: 16px;
    }

    .search-field {
      grid-column: 1;
    }

    .operation-field {
      grid-column: 2;
    }

    .date-field {
      grid-column: 3 / 5;
    }

    .active-filters {
      margin-top: 16px;
    }

    .loading-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      gap: 16px;
    }

    .history-list {
      margin-top: 20px;
    }

    .select-all-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background-color: #f5f5f5;
      border-radius: 4px;
      margin-bottom: 16px;
    }

    .selection-info {
      font-size: 14px;
      color: #666;
    }

    .history-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      margin-bottom: 8px;
      transition: all 0.2s ease;
    }

    .history-item:hover {
      background-color: #f9f9f9;
      border-color: #d0d0d0;
    }

    .history-item.selected {
      background-color: #e3f2fd;
      border-color: #2196f3;
    }

    .item-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .expression {
      font-size: 16px;
      font-family: 'Roboto Mono', monospace;
      color: #333;
    }

    .result {
      font-size: 18px;
      font-weight: 500;
      color: #2196f3;
      font-family: 'Roboto Mono', monospace;
    }

    .item-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }

    .timestamp {
      font-size: 12px;
      color: #666;
    }

    .delete-btn {
      color: #f44336;
    }

    .delete-btn:hover {
      background-color: rgba(244, 67, 54, 0.04);
    }

    .empty-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 20px;
      text-align: center;
      color: #666;
    }

    .empty-state mat-icon,
    .error-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
      color: #ccc;
    }

    .error-state mat-icon {
      color: #f44336;
    }

    .empty-state h3,
    .error-state h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 500;
    }

    .empty-state p,
    .error-state p {
      margin: 0 0 20px 0;
      font-size: 14px;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .history-container {
        padding: 10px;
      }

      .filters-form {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .search-field,
      .operation-field,
      .date-field {
        grid-column: 1;
      }

      .history-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .item-meta {
        flex-direction: row;
        align-items: center;
        width: 100%;
        justify-content: space-between;
      }

      mat-card-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }
    }

    /* Accessibility improvements */
    .history-item:focus-within {
      outline: 2px solid #2196f3;
      outline-offset: 2px;
    }

    mat-checkbox {
      margin-right: 4px;
    }

    /* Animation for loading and state changes */
    .history-item {
      animation: fadeIn 0.3s ease-in-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class HistoryComponent implements OnInit, OnDestroy {
  public readonly calculatorService = inject(CalculatorService);
  private readonly toasterService = inject(ToasterService);
  private readonly fb = inject(FormBuilder);
  
  private readonly destroy$ = new Subject<void>();
  
  // Component state
  public readonly historyData = signal<CalculationHistory | null>(null);
  public readonly selection = new SelectionModel<string>(true, []);
  
  // Filter form
  public readonly filterForm: FormGroup = this.fb.group({
    searchTerm: [''],
    operation: [''],
    dateFrom: [null],
    dateTo: [null]
  });
  
  // Computed properties
  public readonly hasSelectedItems = computed(() => this.selection.hasValue());
  
  ngOnInit(): void {
    this.loadHistory();
    this.setupFilterSubscriptions();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Load history with current filters
   */
  private loadHistory(page: number = 1, pageSize: number = 25): void {
    const query: CalculationHistoryQuery = {
      page,
      pageSize,
      ...this.getFilterValues()
    };
    
    this.calculatorService.getHistory(query)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (history) => {
          this.historyData.set(history);
          // Clear selection when data changes
          this.selection.clear();
        },
        error: (error) => {
          console.error('Failed to load history:', error);
        }
      });
  }
  
  /**
   * Setup filter form subscriptions
   */
  private setupFilterSubscriptions(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.loadHistory(); // Reset to page 1 when filters change
      });
  }
  
  /**
   * Get current filter values
   */
  private getFilterValues(): Partial<CalculationHistoryQuery> {
    const values = this.filterForm.value;
    const filters: Partial<CalculationHistoryQuery> = {};
    
    if (values.searchTerm?.trim()) {
      filters.searchTerm = values.searchTerm.trim();
    }
    
    if (values.operation) {
      filters.operation = values.operation as CalculationOperation;
    }
    
    if (values.dateFrom) {
      filters.dateFrom = values.dateFrom.toISOString().split('T')[0];
    }
    
    if (values.dateTo) {
      filters.dateTo = values.dateTo.toISOString().split('T')[0];
    }
    
    return filters;
  }
  
  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.loadHistory(event.pageIndex + 1, event.pageSize);
  }
  
  /**
   * Clear all filters
   */
  onClearFilters(): void {
    this.filterForm.reset();
  }
  
  /**
   * Remove specific filter
   */
  removeFilter(filterName: string): void {
    this.filterForm.get(filterName)?.setValue(filterName.includes('date') ? null : '');
  }
  
  /**
   * Check if there are active filters
   */
  hasActiveFilters(): boolean {
    const values = this.filterForm.value;
    return !!(values.searchTerm || values.operation || values.dateFrom || values.dateTo);
  }
  
  /**
   * Get operation label for display
   */
  getOperationLabel(operation: string): string {
    const labels: { [key: string]: string } = {
      '+': 'Addition (+)',
      '-': 'Subtraction (−)',
      '*': 'Multiplication (×)',
      '/': 'Division (÷)',
      '%': 'Modulo (%)'
    };
    return labels[operation] || operation;
  }
  
  /**
   * Check if all items are selected
   */
  isAllSelected(): boolean {
    const items = this.historyData()?.items || [];
    return this.selection.selected.length === items.length;
  }
  
  /**
   * Toggle all rows selection
   */
  toggleAllRows(): void {
    const items = this.historyData()?.items || [];
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      items.forEach(item => this.selection.select(item.id));
    }
  }
  
  /**
   * Delete single item
   */
  onDeleteItem(id: string): void {
    if (confirm('Are you sure you want to delete this calculation?')) {
      this.calculatorService.deleteCalculation(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess('Deleted', 'Calculation deleted successfully');
            this.loadHistory(); // Reload current page
          },
          error: (error) => {
            console.error('Delete failed:', error);
          }
        });
    }
  }
  
  /**
   * Delete selected items
   */
  onDeleteSelected(): void {
    const selectedCount = this.selection.selected.length;
    if (selectedCount === 0) return;
    
    const message = `Are you sure you want to delete ${selectedCount} calculation${selectedCount > 1 ? 's' : ''}?`;
    if (confirm(message)) {
      this.calculatorService.deleteCalculations(this.selection.selected)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess(
              'Deleted', 
              `${selectedCount} calculation${selectedCount > 1 ? 's' : ''} deleted successfully`
            );
            this.selection.clear();
            this.loadHistory(); // Reload current page
          },
          error: (error) => {
            console.error('Batch delete failed:', error);
          }
        });
    }
  }
  
  /**
   * Clear all history
   */
  onClearAllHistory(): void {
    if (confirm('Are you sure you want to clear all calculation history? This action cannot be undone.')) {
      this.calculatorService.clearHistory()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess('Cleared', 'All calculation history has been cleared');
            this.historyData.set(null);
            this.selection.clear();
          },
          error: (error) => {
            console.error('Clear history failed:', error);
          }
        });
    }
  }
  
  /**
   * Refresh history
   */
  onRefresh(): void {
    this.loadHistory();
  }
}