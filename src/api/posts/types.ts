// React Native file object type
export type ReactNativeFile = {
  uri: string;
  type: string;
  name: string;
};

export type Post = {
  id: number;
  file: string;
  is_real: boolean;
  prediction_status: 'REAL' | 'FAKE';
};

export type UploadedMedia = {
  id: number;
  file: string;
};

export type UploadPostRequest = {
  files: File | ReactNativeFile | string;
};

export type UploadPostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: UploadedMedia[];
};

// Home Feed Types
export type PostMedia = {
  id: number;
  file: string;
  media_type: string;
  thumbnail: string;
  order: number;
  music: Record<string, any>;
  text_fields: string | null;
  tagged_users: any[];
  caption: string;
  location: string | null;
  post_id: number;
  is_liked: boolean;
};

export type LikedByUser = {
  username: string;
  profile_image: string;
};

export type LikedByText = {
  users: LikedByUser[];
  text: string;
};

// User type for posts
export type PostUser = {
  id: number;
  name: string;
  username: string;
  profile_image: string;
  created_at: string;
  is_verified: boolean;
};

export type HomeFeedPost = {
  id: number;
  caption: string;
  location: string;
  is_pinned: boolean;
  created_at: string;
  media: PostMedia[];
  total_likes: number;
  total_comments: number;
  is_liked_by_current_user: boolean;
  is_liked: boolean;
  liked_by_text: LikedByText;
  user: PostUser;
  is_saved_collection: boolean;
  post_type: string;
  emojis: any | null;
};

export type HomeFeedResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    count: number;
    page: number;
    total_pages: number;
    next: string | null;
    previous: string | null;
    results: HomeFeedPost[];
  };
};

// Create Post Types
export type TaggedUser = {
  post_media: number;
  tag_user: number[];
  position_x: number;
  position_y: number;
};

export type CreatePostRequest = {
  id: number[];
  caption?: string;
  music?: {
    url: string;
  };
  tag_users?: TaggedUser[];
};

export type CreatePostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    caption: string;
    post_type: string;
    location: string | null;
    post_media: PostMedia[];
  };
};

// Comment Types
export type CommentUser = {
  id: number;
  name: string;
  username: string;
  email: string;
  profile_image: string | null;
};

export type CommentLikeUser = {
  id: number;
  username: string;
  profile_image: string | null;
  name: string;
  created_at: string;
  is_follow_back: boolean;
};

export type CommentLikeUsers = {
  count: number;
  next: string | null;
  previous: string | null;
  results: CommentLikeUser[];
};

export type Comment = {
  id: number;
  user: CommentUser;
  content: string;
  created_at: string;
  replied_to: string | null;
  parent_id: number | null;
  replies: Comment[];
  total_likes: number;
  get_like_users: CommentLikeUsers;
  is_comment_liked: boolean;
};

export type CommentsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    comments_next: string | null;
    comments_previous: string | null;
    results: Comment[];
  };
};

// Like/Unlike Post Types
export type LikeUnlikePostRequest = {
  postId: number;
  action: 'like' | 'unlike';
};

export type LikeUnlikePostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

// Like/Unlike Comment Types
export type LikeUnlikeCommentRequest = {
  commentId: number;
  action: 'like' | 'unlike';
};

export type LikeUnlikeCommentResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

// Add Comment Types
export type AddCommentRequest = {
  postId: number;
  content: string;
  parent_id?: number;
};

export type AddCommentResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: Comment;
};

// Check Media Types
export type CheckMediaRequest = {
  files: File | ReactNativeFile | string;
  onUploadProgress?: (progress: number) => void;
};

export type CheckMediaResponse = {
  success: boolean;
  status_code: number;
  message: string;
  data: Record<string, 'FAKE' | 'REAL'>;
};
