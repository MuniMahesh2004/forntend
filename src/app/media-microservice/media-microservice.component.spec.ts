import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaMicroserviceComponent } from './media-microservice.component';

describe('MediaMicroserviceComponent', () => {
  let component: MediaMicroserviceComponent;
  let fixture: ComponentFixture<MediaMicroserviceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MediaMicroserviceComponent]
    });
    fixture = TestBed.createComponent(MediaMicroserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
