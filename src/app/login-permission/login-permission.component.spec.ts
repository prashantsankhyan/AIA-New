import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginPermissionComponent } from './login-permission.component';

describe('LoginPermissionComponent', () => {
  let component: LoginPermissionComponent;
  let fixture: ComponentFixture<LoginPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPermissionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
