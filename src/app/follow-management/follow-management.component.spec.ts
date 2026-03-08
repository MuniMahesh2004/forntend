import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowManagementComponent } from './follow-management.component';

describe('FollowManagementComponent', () => {
  let component: FollowManagementComponent;
  let fixture: ComponentFixture<FollowManagementComponent>;

  beforeEach(async) {
    await TestBed.configureTestingModule({
      declarations: [ FollowManagementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FollowManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
