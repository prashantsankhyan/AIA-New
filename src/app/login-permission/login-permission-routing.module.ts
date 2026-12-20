import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginPermissionComponent } from './login-permission.component';

const routes: Routes = [
  {
    path:'',component:LoginPermissionComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoginPermissionRoutingModule { }
