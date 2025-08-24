// Calculator related interfaces and types

export interface CalculationRequest {
  firstNumber: number;
  secondNumber: number;
  operation: CalculationOperation;
}

export interface CalculationResponse {
  id: string;
  firstNumber: number;
  secondNumber: number;
  operation: CalculationOperation;
  result: number;
  expression: string;
  timestamp: string;
  userId: string;
}

export enum CalculationOperation {
  Add = '+',
  Subtract = '-',
  Multiply = '*',
  Divide = '/',
  Modulo = '%'
}

export interface CalculationHistory {
  items: CalculationResponse[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CalculationHistoryQuery {
  page?: number;
  pageSize?: number;
  operation?: CalculationOperation;
  dateFrom?: string;
  dateTo?: string;
  searchTerm?: string;
}

export interface DeleteCalculationsRequest {
  ids: string[];
}

export interface CalculationStatistics {
  totalCalculations: number;
  operationCounts: { [key in CalculationOperation]: number };
  averageResult: number;
  mostUsedOperation: CalculationOperation;
  calculationsToday: number;
  calculationsThisWeek: number;
  calculationsThisMonth: number;
}

export interface CalculatorState {
  display: string;
  previousValue: number | null;
  operation: CalculationOperation | null;
  waitingForNewValue: boolean;
  isNewCalculation: boolean;
}

export interface CalculatorButton {
  value: string;
  label: string;
  type: 'number' | 'operation' | 'action' | 'equals';
  className?: string;
  disabled?: boolean;
}