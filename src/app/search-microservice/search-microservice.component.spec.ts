import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchMicroserviceComponent } from './search-microservice.component';

describe('SearchMicroserviceComponent', () => {
  let component: SearchMicroserviceComponent;
  let fixture: ComponentFixture<SearchMicroserviceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SearchMicroserviceComponent]
    });
    fixture = TestBed.createComponent(SearchMicroserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
