export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  password?: string;
  bio?: string;
  profilePicture?: string;
  followers?: string[];
  following?: string[];
  createdAt?: Date;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  profilePicture: string;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}
