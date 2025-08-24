import { Injectable, signal } from '@angular/core';
import { ToastMessage } from '../models/common.models';

@Injectable({
  providedIn: 'root'
})
export class ToasterService {
  private readonly _messages = signal<ToastMessage[]>([]);
  private messageCounter = 0;
  
  // Public readonly signal
  public readonly messages = this._messages.asReadonly();
  
  /**
   * Show success message
   */
  showSuccess(title: string, message?: string, duration: number = 5000): void {
    this.addMessage({
      id: this.generateId(),
      type: 'success',
      title,
      message,
      duration,
      dismissible: true
    });
  }
  
  /**
   * Show error message
   */
  showError(title: string, message?: string, duration: number = 8000): void {
    this.addMessage({
      id: this.generateId(),
      type: 'error',
      title,
      message,
      duration,
      dismissible: true
    });
  }
  
  /**
   * Show warning message
   */
  showWarning(title: string, message?: string, duration: number = 6000): void {
    this.addMessage({
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      duration,
      dismissible: true
    });
  }
  
  /**
   * Show info message
   */
  showInfo(title: string, message?: string, duration: number = 5000): void {
    this.addMessage({
      id: this.generateId(),
      type: 'info',
      title,
      message,
      duration,
      dismissible: true
    });
  }
  
  /**
   * Remove message by ID
   */
  removeMessage(id: string): void {
    const currentMessages = this._messages();
    this._messages.set(currentMessages.filter(msg => msg.id !== id));
  }
  
  /**
   * Clear all messages
   */
  clearAll(): void {
    this._messages.set([]);
  }
  
  /**
   * Add message to the queue
   */
  private addMessage(message: ToastMessage): void {
    const currentMessages = this._messages();
    this._messages.set([...currentMessages, message]);
    
    // Auto-remove message after duration
    if (message.duration && message.duration > 0) {
      setTimeout(() => {
        this.removeMessage(message.id);
      }, message.duration);
    }
  }
  
  /**
   * Generate unique message ID
   */
  private generateId(): string {
    return `toast-${++this.messageCounter}-${Date.now()}`;
  }
}