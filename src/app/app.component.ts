
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { timer, Subscription, EMPTY } from 'rxjs';
import { exhaustMap, catchError } from 'rxjs/operators';

import { AllApiService } from './_service/all-api.service';
import { ApiUrl } from './_core/apiUrl';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {

  private autoLogoutSubscription?: Subscription;

  constructor(private http: AllApiService) {}

  ngOnInit(): void {

    console.log('AppComponent Started');

    this.autoLogoutSubscription = timer(0, 60000)
      .pipe(
        exhaustMap(() =>
          this.http.getPost(ApiUrl.autoLogoutUser).pipe(
            catchError(error => {
              console.error('Auto Logout API Error:', error);
              return EMPTY;
            })
          )
        )
      )
      .subscribe({
        next: (res) => {
          console.log('Auto Logout API Response:', res);
        },
        error: (err) => {
          console.error(err);
        }
      });
  }

  ngOnDestroy(): void {
    this.autoLogoutSubscription?.unsubscribe();
  }
}
