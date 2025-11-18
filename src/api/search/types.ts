// Search Types for Global Search

// Story types for search results
export type SearchStory = {
  id: number;
  user_id: number;
  media_type: 'image' | 'video';
  media: string;
  created_at: string;
  music: any | null;
  location: string | null;
  tagged_users: any[] | null;
  text_fields: string | null;
  hashtag: string | null;
  is_seen: boolean;
  is_liked: boolean;
  is_expired: boolean;
};

// Highlight types for search results
export type SearchHighlight = {
  id: number;
  name: string;
  cover_story: string;
  thumbnail: string;
  stories: SearchStory[];
};

// User types for search results
export type SearchUser = {
  id: number;
  name: string;
  username: string;
  profile_image: string;
  website_link: string | null;
  bio: string | null;
  has_active_stories: boolean;
  is_follow: boolean;
  follower_count: number;
  following_count: number;
  highlights: SearchHighlight[];
  stories: SearchStory[];
};

// Post media types for search results
export type SearchPostMedia = {
  id: number;
  file: string;
  media_type: 'image' | 'video';
  thumbnail: string;
  order: number;
  music: string;
  text_fields: string | null;
  tagged_users: any[];
  caption: string;
  location: string;
  post_id: number;
};

// Post user types for search results
export type SearchPostUser = {
  id: number;
  username: string;
  profile_image: string;
  name: string;
  created_at: string;
};

// Liked by text types for search results
export type SearchLikedByText = {
  users: any[];
  text: string;
};

// Post types for search results
export type SearchPost = {
  id: number;
  caption: string;
  location: string;
  is_pinned: boolean;
  created_at: string;
  media: SearchPostMedia[];
  total_likes: number;
  total_comments: number;
  is_liked_by_current_user: boolean;
  is_liked: boolean;
  liked_by_text: SearchLikedByText;
  user: SearchPostUser;
  is_saved_collection: boolean;
  post_type: string;
};

// Global Search Response (includes users and hashtags only)
export type GlobalSearchResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    users: SearchUser[];
    hashtags: string[];
  };
};

// Global Search Request
export type GlobalSearchRequest = {
  search: string;
};
