import { Component } from '@angular/core';
import { ModalService } from './services/modal.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'project';
  currentModal$ = this.modalService.getModalState$;

  constructor(private modalService: ModalService) {}

  onBackdropClick(): void {
    this.modalService.closeModal();
  }
}
