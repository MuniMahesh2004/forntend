import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserMicroserviceComponent } from './user-microservice.component';

describe('UserMicroserviceComponent', () => {
  let component: UserMicroserviceComponent;
  let fixture: ComponentFixture<UserMicroserviceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserMicroserviceComponent]
    });
    fixture = TestBed.createComponent(UserMicroserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
