import { Component, OnInit } from '@angular/core';
import { FollowService } from '../services/follow.service';
import { UserProfile } from '../models/user.model';

@Component({
  selector: 'app-follow-management',
  templateUrl: './follow-management.component.html',
  styleUrls: ['./follow-management.component.css']
})
export class FollowManagementComponent implements OnInit {
  followers: UserProfile[] = [];
  following: UserProfile[] = [];
  filteredFollowers: UserProfile[] = [];
  filteredFollowing: UserProfile[] = [];
  
  activeTab = 'followers'; // 'followers' or 'following'
  searchQuery = '';
  isLoading = false;
  currentUserId = 'user123'; // Should come from auth service

  constructor(private followService: FollowService) {}

  ngOnInit(): void {
    this.loadFollowData();
  }

  loadFollowData(): void {
    this.isLoading = true;
    
    // Load followers
    this.followService.getFollowers(this.currentUserId).subscribe(
      (data: UserProfile[]) => {
        this.followers = data;
        this.filteredFollowers = data;
      },
      error => console.error('Error loading followers:', error)
    );

    // Load following
    this.followService.getFollowing(this.currentUserId).subscribe(
      (data: UserProfile[]) => {
        this.following = data;
        this.filteredFollowing = data;
        this.isLoading = false;
      },
      error => {
        console.error('Error loading following:', error);
        this.isLoading = false;
      }
    );
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.searchQuery = '';
    this.filterResults();
  }

  onSearchChange(): void {
    this.filterResults();
  }

  filterResults(): void {
    const query = this.searchQuery.toLowerCase().trim();

    if (this.activeTab === 'followers') {
      this.filteredFollowers = this.followers.filter(user =>
        user.username.toLowerCase().includes(query) ||
        user.displayName.toLowerCase().includes(query) ||
        user.bio.toLowerCase().includes(query)
      );
    } else {
      this.filteredFollowing = this.following.filter(user =>
        user.username.toLowerCase().includes(query) ||
        user.displayName.toLowerCase().includes(query) ||
        user.bio.toLowerCase().includes(query)
      );
    }
  }

  unfollowUser(userId: string): void {
    if (confirm('Are you sure you want to unfollow this user?')) {
      this.followService.unfollowUser(this.currentUserId, userId).subscribe(
        () => {
          // Remove from following list
          this.following = this.following.filter(user => user.id !== userId);
          this.filteredFollowing = this.filteredFollowing.filter(user => user.id !== userId);
          alert('User unfollowed successfully!');
        },
        error => {
          console.error('Error unfollowing user:', error);
          alert('Error unfollowing user');
        }
      );
    }
  }

  removeFollower(userId: string): void {
    if (confirm('Are you sure you want to remove this follower?')) {
      // In a real app, this would call a backend endpoint to remove follower
      this.followers = this.followers.filter(user => user.id !== userId);
      this.filteredFollowers = this.filteredFollowers.filter(user => user.id !== userId);
      alert('Follower removed successfully!');
    }
  }

  viewUserProfile(username: string): void {
    // Navigate to user profile
    console.log('Navigating to profile:', username);
    // router.navigate(['/profile', username]);
  }

  sendMessage(userId: string): void {
    // Open message dialog or navigate to message
    console.log('Opening message dialog with user:', userId);
  }

  getDisplayList(): UserProfile[] {
    if (this.activeTab === 'followers') {
      return this.filteredFollowers;
    } else {
      return this.filteredFollowing;
    }
  }

  getEmptyMessage(): string {
    if (this.activeTab === 'followers') {
      return this.searchQuery ? 'No followers found' : 'You have no followers yet';
    } else {
      return this.searchQuery ? 'No users found' : 'You are not following anyone yet';
    }
  }
}
