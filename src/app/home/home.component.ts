import { Component } from '@angular/core';
import { ModalService } from '../services/modal.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor(private modalService: ModalService) {}

  openLoginModal(): void {
    this.modalService.openModal('login');
  }

  openRegisterModal(): void {
    this.modalService.openModal('register');
  }
}
