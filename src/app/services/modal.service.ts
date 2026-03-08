import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private isModalOpen$ = new BehaviorSubject<string | null>(null); // null = closed, or 'login' | 'register'
  private modalData$ = new BehaviorSubject<any>(null);

  getModalState$ = this.isModalOpen$.asObservable();
  getModalData$ = this.modalData$.asObservable();

  openModal(modalType: 'login' | 'register', data?: any): void {
    this.isModalOpen$.next(modalType);
    this.modalData$.next(data);
  }

  closeModal(): void {
    this.isModalOpen$.next(null);
    this.modalData$.next(null);
  }

  getCurrentModal(): string | null {
    return this.isModalOpen$.getValue();
  }
}
