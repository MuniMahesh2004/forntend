import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowMicroserviceComponent } from './follow-microservice.component';

describe('FollowMicroserviceComponent', () => {
  let component: FollowMicroserviceComponent;
  let fixture: ComponentFixture<FollowMicroserviceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FollowMicroserviceComponent]
    });
    fixture = TestBed.createComponent(FollowMicroserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
