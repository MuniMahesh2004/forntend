import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { User, UserProfile } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class FollowService {
  private apiUrl = 'http://localhost:3000/users';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Set current user
  setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Get followers of a user
  getFollowers(userId: string): Observable<UserProfile[]> {
    return new Observable(observer => {
      this.http.get<User>(`${this.apiUrl}/${userId}`).subscribe(
        user => {
          if (user.followers && user.followers.length > 0) {
            this.http.get<User[]>(this.apiUrl).subscribe(
              allUsers => {
                const followerProfiles = allUsers
                  .filter(u => user.followers!.includes(u.id))
                  .map(u => this.mapToUserProfile(u));
                observer.next(followerProfiles);
                observer.complete();
              },
              error => observer.error(error)
            );
          } else {
            observer.next([]);
            observer.complete();
          }
        },
        error => observer.error(error)
      );
    });
  }

  // Get following list of a user
  getFollowing(userId: string): Observable<UserProfile[]> {
    return new Observable(observer => {
      this.http.get<User>(`${this.apiUrl}/${userId}`).subscribe(
        user => {
          if (user.following && user.following.length > 0) {
            this.http.get<User[]>(this.apiUrl).subscribe(
              allUsers => {
                const followingProfiles = allUsers
                  .filter(u => user.following!.includes(u.id))
                  .map(u => this.mapToUserProfile(u));
                observer.next(followingProfiles);
                observer.complete();
              },
              error => observer.error(error)
            );
          } else {
            observer.next([]);
            observer.complete();
          }
        },
        error => observer.error(error)
      );
    });
  }

  // Follow a user
  followUser(currentUserId: string, userToFollowId: string): Observable<User> {
    return new Observable(observer => {
      this.http.get<User>(`${this.apiUrl}/${currentUserId}`).subscribe(
        currentUser => {
          const updatedFollowing = currentUser.following || [];
          if (!updatedFollowing.includes(userToFollowId)) {
            updatedFollowing.push(userToFollowId);
          }

          this.http.patch<User>(
            `${this.apiUrl}/${currentUserId}`,
            { following: updatedFollowing }
          ).subscribe(
            updatedUser => {
              // Also update the followed user's followers list
              this.http.get<User>(`${this.apiUrl}/${userToFollowId}`).subscribe(
                userToFollow => {
                  const updatedFollowers = userToFollow.followers || [];
                  if (!updatedFollowers.includes(currentUserId)) {
                    updatedFollowers.push(currentUserId);
                  }
                  this.http.patch(
                    `${this.apiUrl}/${userToFollowId}`,
                    { followers: updatedFollowers }
                  ).subscribe(
                    () => {
                      observer.next(updatedUser);
                      observer.complete();
                    },
                    error => observer.error(error)
                  );
                },
                error => observer.error(error)
              );
            },
            error => observer.error(error)
          );
        },
        error => observer.error(error)
      );
    });
  }

  // Unfollow a user
  unfollowUser(currentUserId: string, userToUnfollowId: string): Observable<User> {
    return new Observable(observer => {
      this.http.get<User>(`${this.apiUrl}/${currentUserId}`).subscribe(
        currentUser => {
          const updatedFollowing = (currentUser.following || [])
            .filter(id => id !== userToUnfollowId);

          this.http.patch<User>(
            `${this.apiUrl}/${currentUserId}`,
            { following: updatedFollowing }
          ).subscribe(
            updatedUser => {
              // Also update the unfollowed user's followers list
              this.http.get<User>(`${this.apiUrl}/${userToUnfollowId}`).subscribe(
                userToUnfollow => {
                  const updatedFollowers = (userToUnfollow.followers || [])
                    .filter(id => id !== currentUserId);
                  this.http.patch(
                    `${this.apiUrl}/${userToUnfollowId}`,
                    { followers: updatedFollowers }
                  ).subscribe(
                    () => {
                      observer.next(updatedUser);
                      observer.complete();
                    },
                    error => observer.error(error)
                  );
                },
                error => observer.error(error)
              );
            },
            error => observer.error(error)
          );
        },
        error => observer.error(error)
      );
    });
  }

  // Check if current user is following another user
  isFollowing(currentUserId: string, targetUserId: string): Observable<boolean> {
    return new Observable(observer => {
      this.http.get<User>(`${this.apiUrl}/${currentUserId}`).subscribe(
        user => {
          const isFollowing = (user.following || []).includes(targetUserId);
          observer.next(isFollowing);
          observer.complete();
        },
        error => observer.error(error)
      );
    });
  }

  // Map User to UserProfile
  private mapToUserProfile(user: User): UserProfile {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio || '',
      profilePicture: user.profilePicture || 'assets/default-profile.png',
      followerCount: user.followers ? user.followers.length : 0,
      followingCount: user.following ? user.following.length : 0,
      isFollowing: false
    };
  }
}
