import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private readonly _loadingCount = signal<number>(0);
  
  // Public readonly computed signal
  public readonly isLoading = computed(() => this._loadingCount() > 0);
  public readonly loadingCount = this._loadingCount.asReadonly();
  
  /**
   * Set loading state
   */
  setLoading(loading: boolean): void {
    const currentCount = this._loadingCount();
    
    if (loading) {
      this._loadingCount.set(currentCount + 1);
    } else {
      this._loadingCount.set(Math.max(0, currentCount - 1));
    }
  }
  
  /**
   * Reset loading state
   */
  reset(): void {
    this._loadingCount.set(0);
  }
  
  /**
   * Force loading state
   */
  forceLoading(loading: boolean): void {
    this._loadingCount.set(loading ? 1 : 0);
  }
}