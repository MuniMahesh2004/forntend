import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TweetMicroserviceComponent } from './tweet-microservice.component';

describe('TweetMicroserviceComponent', () => {
  let component: TweetMicroserviceComponent;
  let fixture: ComponentFixture<TweetMicroserviceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TweetMicroserviceComponent]
    });
    fixture = TestBed.createComponent(TweetMicroserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
