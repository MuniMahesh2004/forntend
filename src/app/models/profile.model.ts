// Profile Management Models
export interface UserProfileSetup {
  profilePicture?: File;
  coverPhoto?: File;
  bio?: string;
  location?: string;
  website?: string;
}

export interface UserProfileResponse {
  id: string;
  firstName: string;
  username: string;
  displayName: string;
  email: string;
  bio: string;
  location: string;
  website: string;
  profilePicture: string; // URL
  coverPhoto: string; // URL
  followerCount: number;
  followingCount: number;
  tweetsCount: number;
  createdAt: Date;
  isFollowing?: boolean;
  isFollowedBy?: boolean;
}

export interface ProfileUpdateRequest {
  displayName?: string;
  bio?: string;
  location?: string;
  website?: string;
  profilePictureUrl?: string;
  coverPhotoUrl?: string;
}

export interface PublicUserProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  location: string;
  profilePicture: string;
  coverPhoto: string;
  followerCount: number;
  followingCount: number;
  tweetsCount: number;
  isFollowing: boolean;
  isFollowedBy: boolean;
  joinedDate: Date;
}
