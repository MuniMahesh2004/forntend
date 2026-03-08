import { Component } from '@angular/core';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-tweet-layout',
  templateUrl: './tweet-layout.component.html',
  styleUrls: ['./tweet-layout.component.css']
})
export class TweetLayoutComponent {
  
  onTweetCreated(tweet: Tweet): void {
    console.log('New tweet created:', tweet);
    // The tweet-feed component will be updated via the TweetService subject
  }

}
