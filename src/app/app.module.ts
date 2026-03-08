import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SearchMicroserviceComponent } from './search-microservice/search-microservice.component';
import { FollowMicroserviceComponent } from './follow-microservice/follow-microservice.component';
import { MediaMicroserviceComponent } from './media-microservice/media-microservice.component';
import { TweetMicroserviceComponent } from './tweet-microservice/tweet-microservice.component';
import { UserMicroserviceComponent } from './user-microservice/user-microservice.component';
import { LoginComponent } from './user-microservice/login/login.component';
import { ProfileComponent } from './user-microservice/profile/profile.component';
import { ProfileSetupComponent } from './user-microservice/profile-setup/profile-setup.component';
import { RegisterComponent } from './user-microservice/register/register.component';
import { HomeComponent } from './home/home.component';
import { TweetLayoutComponent } from './tweet-microservice/tweet-layout/tweet-layout.component';
import { SidebarComponent } from './tweet-microservice/sidebar/sidebar.component';
import { TweetFeedComponent } from './tweet-microservice/tweet-feed/tweet-feed.component';
import { TweetCardComponent } from './tweet-microservice/tweet-card/tweet-card.component';
import { TrendsComponent } from './tweet-microservice/trends/trends.component';
import { TweetComposerComponent } from './tweet-microservice/tweet-composer/tweet-composer.component';
import { FollowManagementComponent } from './follow-management/follow-management.component';

// Interceptors
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Guards
import { AuthGuard, PublicGuard } from './guards/auth.guard';

@NgModule({
  declarations: [
    AppComponent,
    SearchMicroserviceComponent,
    FollowMicroserviceComponent,
    MediaMicroserviceComponent,
    TweetMicroserviceComponent,
    UserMicroserviceComponent,
    LoginComponent,
    ProfileComponent,
    ProfileSetupComponent,
    RegisterComponent,
    HomeComponent,
    TweetLayoutComponent,
    SidebarComponent,
    TweetFeedComponent,
    TweetCardComponent,
    TrendsComponent,
    TweetComposerComponent,
    FollowManagementComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    AuthGuard,
    PublicGuard
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
