export interface Tweet {
  id: string;
  userId: string;
  username: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
  profilePicture: string;
  content: string;
  media?: Media[];
  likes: string[];
  retweets: string[];
  replies: string[];
  createdAt: Date;
  updatedAt?: Date;
  isScheduled?: boolean;
  scheduledFor?: Date;
}

export interface Media {
  type: 'image' | 'video' | 'gif';
  url: string;
  altText?: string;
}

export interface TweetComposer {
  content: string;
  media: Media[];
  isScheduled: boolean;
  scheduledFor?: Date;
  hashtags: string[];
  mentions: string[];
  urls: string[];
}
