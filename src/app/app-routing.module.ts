import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegisterComponent } from './user-microservice/register/register.component';
import { LoginComponent } from './user-microservice/login/login.component';
import { ProfileComponent } from './user-microservice/profile/profile.component';
import { ProfileSetupComponent } from './user-microservice/profile-setup/profile-setup.component';
import { TweetLayoutComponent } from './tweet-microservice/tweet-layout/tweet-layout.component';
import { SearchMicroserviceComponent } from './search-microservice/search-microservice.component';
import { FollowManagementComponent } from './follow-management/follow-management.component';
import { TweetFeedComponent } from './tweet-microservice/tweet-feed/tweet-feed.component';
import { HomeComponent } from './home/home.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  // Home landing page (public, first route)
  {
    path: '',
    component: HomeComponent
  },

  // Profile setup after registration
  {
    path: 'profile-setup',
    component: ProfileSetupComponent
  },

  // Protected routes - require authentication
  // All /app routes are protected and redirect to home if not authenticated
  {
    path: 'app',
    component: TweetLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      // Home feed
      {
        path: '',
        component: TweetFeedComponent
      },
      {
        path: 'home',
        component: TweetFeedComponent
      },
      // Search/Explore page
      {
        path: 'search',
        component: SearchMicroserviceComponent
      },
      {
        path: 'explore',
        component: SearchMicroserviceComponent
      },
      // Profile page
      {
        path: 'profile',
        component: ProfileComponent
      },
      // Follow management
      {
        path: 'follows',
        component: FollowManagementComponent
      },
      {
        path: 'following',
        component: FollowManagementComponent
      },
      // Legacy tweet route
      {
        path: 'tweet',
        component: TweetFeedComponent
      },
      {
        path: 'feed',
        component: TweetFeedComponent
      }
    ]
  },

  // Catch-all - redirect to home
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
