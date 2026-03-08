import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface Trend {
  category: string;
  hashtag: string;
  postCount: string;
}

interface UserToFollow {
  id: number;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  isFollowing: boolean;
}

@Component({
  selector: 'app-trends',
  templateUrl: './trends.component.html',
  styleUrls: ['./trends.component.css']
})
export class TrendsComponent implements OnInit {
  currentRoute = '';
  isOnSearchPage = false;

  trends: Trend[] = [
    { category: 'Technology', hashtag: '#ReactJS', postCount: '245K Posts' },
    { category: 'Entertainment', hashtag: '#MovieNight', postCount: '189K Posts' },
    { category: 'Sports', hashtag: '#Football', postCount: '532K Posts' },
    { category: 'Trending', hashtag: '#NewFeature', postCount: '98K Posts' },
    { category: 'Tech', hashtag: '#WebDevelopment', postCount: '156K Posts' }
  ];

  usersToFollow: UserToFollow[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      username: '@sarahjohnson',
      avatar: '👩‍💼',
      bio: 'Full Stack Developer | React Enthusiast',
      isFollowing: false
    },
    {
      id: 2,
      name: 'Mike Chen',
      username: '@mikechen',
      avatar: '👨‍💻',
      bio: 'Web Designer | UX Specialist',
      isFollowing: false
    },
    {
      id: 3,
      name: 'Emma Davis',
      username: '@emmadavis',
      avatar: '👩‍🎨',
      bio: 'UI Designer | Creative Coder',
      isFollowing: false
    },
    {
      id: 4,
      name: 'Alex Wilson',
      username: '@alexwilson',
      avatar: '👨‍🔬',
      bio: 'Tech Innovator | Developer Advocate',
      isFollowing: false
    }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.checkCurrentRoute();
    this.router.events.subscribe(() => {
      this.checkCurrentRoute();
    });
  }

  checkCurrentRoute(): void {
    this.currentRoute = this.router.url;
    this.isOnSearchPage = this.currentRoute.includes('/app/search');
  }

  followUser(user: UserToFollow): void {
    user.isFollowing = !user.isFollowing;
  }

  onTrendClick(trend: Trend): void {
    this.router.navigate(['/app/search'], { queryParams: { q: trend.hashtag } });
  }
}
