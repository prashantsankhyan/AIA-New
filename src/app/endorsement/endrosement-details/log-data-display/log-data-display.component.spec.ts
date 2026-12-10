import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogDataDisplayComponent } from './log-data-display.component';

describe('LogDataDisplayComponent', () => {
  let component: LogDataDisplayComponent;
  let fixture: ComponentFixture<LogDataDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogDataDisplayComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LogDataDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
