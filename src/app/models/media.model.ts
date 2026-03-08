// Media Handling Models
export interface MediaUploadRequest {
  files: File[];
  userId: string;
}

export interface MediaUploadResponse {
  success: boolean;
  message: string;
  data?: {
    mediaIds: string[];
    urls: string[];
  };
  errors?: string[];
}

export interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'gif'; // MIME type
  fileName: string;
  fileSize: number; // in bytes
  uploadedAt: Date;
  uploadedBy: string;
}

export interface MediaMetadata {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  duration?: number; // for videos in seconds
  width?: number; // for images/videos
  height?: number; // for images/videos
  uploadedAt: Date;
  uploadedBy: string;
  url: string;
}

export interface MediaConstraints {
  maxFileSize: number; // in bytes
  maxFiles: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
}
