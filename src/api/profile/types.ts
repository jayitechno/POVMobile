export type StoryInHighlight = {
  id: number;
  user_id: number;
  media_type: 'image' | 'video' | 'unknown';
  media: string;
  created_at: string;
  music: string | null;
  location: string | null;
  tagged_users: any[] | null;
  text_fields: string | null;
  hashtag: string | null;
  is_seen: boolean;
  is_liked: boolean;
  is_expired: boolean;
};

export type Highlight = {
  id: number;
  name: string;
  cover_story: string;
  thumbnail: string;
  stories: StoryInHighlight[];
};

export type Story = {
  id: number;
  media_url: string;
  media_type: 'image' | 'video';
  created_at: string;
  // Add other story properties as needed
};

export type Profile = {
  id: number;
  name: string;
  username: string;
  profile_image: string | null;
  website_link: string | null;
  bio: string | null;
  is_follow: boolean;
  follower_count: number;
  following_count: number;
  is_current_user: boolean;
  has_active_stories: boolean;
  highlights: Highlight[];
  stories: Story[];
};

export type GetProfileResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    data: Profile;
  };
};

// Edit Profile Types
export type EditProfileRequest = {
  name?: string;
  username?: string;
  bio?: string;
  website_link?: string;
  profile_image?: File;
};

export type EditProfileData = {
  name: string;
  username: string;
  bio: string;
  website_link: string | null;
  profile_image: string;
  profile_image_url: string;
};

export type EditProfileResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: EditProfileData;
};

// Particular User Profile Types
export type ParticularUserProfile = {
  id: number;
  name: string;
  username: string;
  profile_image: string | null;
  website_link: string | null;
  bio: string | null;
  has_active_stories: boolean;
  is_follow: boolean;
  follower_count: number;
  following_count: number;
  highlights: Highlight[];
  stories: Story[];
  has_active_story: boolean;
};

export type GetParticularUserProfileResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    data: ParticularUserProfile;
  };
};

// Current User Posts Types
export type CurrentUserPostMedia = {
  id: number;
  file: string;
  media_type: 'image' | 'video';
  thumbnail: string;
  order: number;
  music: Record<string, any>;
  text_fields: string | null;
  tagged_users: any[];
  caption: string;
  location: string | null;
  post_id: number;
};

export type CurrentUserPostLikedByUser = {
  username: string;
  profile_image: string;
};

export type CurrentUserPostLikedByText = {
  users: CurrentUserPostLikedByUser[];
  text: string;
};

export type CurrentUserPostUser = {
  id: number;
  username: string;
  profile_image: string;
  name: string;
  created_at: string;
};

export type CurrentUserPost = {
  id: number;
  caption: string;
  location: string | null;
  is_pinned: boolean;
  created_at: string;
  media: CurrentUserPostMedia[];
  total_likes: number;
  total_comments: number;
  is_liked_by_current_user: boolean;
  is_liked: boolean;
  liked_by_text: CurrentUserPostLikedByText;
  user: CurrentUserPostUser;
  is_saved_collection: boolean;
};

export type GetCurrentUserPostsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    next: string | null;
    previous: string | null;
    results: CurrentUserPost[];
  };
};

// Follow/Unfollow Types
export type FollowUnfollowRequest = {
  userId: number;
  option: 'follow' | 'unfollow';
};

export type FollowUnfollowData = {
  id: number;
  from_user: number;
  to_user: number;
  created_at: string;
  updated_at: string;
};

export type FollowUnfollowResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: FollowUnfollowData;
};

// Followers Types
export type Follower = {
  follow_id: number;
  id: number;
  username: string;
  profile_image: string;
  name: string;
  created_at: string;
  is_follow_back: boolean;
};

export type GetFollowersResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    followers: Follower[];
    followers_next: string | null;
    followers_previous: string | null;
  };
};

// Following Types
export type Following = {
  follow_id: number;
  id: number;
  username: string;
  profile_image: string;
  name: string;
  created_at: string;
  is_follow_back: boolean;
};

export type GetFollowingResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    following: Following[];
    following_next: string | null;
    following_previous: string | null;
  };
};

// Pin/Unpin Post Types
export type PinUnpinPostRequest = {
  is_pinned: boolean;
};

export type PinUnpinPostData = {
  id: number;
  caption: string;
  location: string;
  is_pinned: boolean;
  created_at: string;
  media: CurrentUserPostMedia[];
  total_likes: number;
  total_comments: number;
  is_liked_by_current_user: boolean;
  is_liked: boolean;
  liked_by_text: CurrentUserPostLikedByText;
  user: CurrentUserPostUser;
  is_saved_collection: boolean;
  post_type: string;
};

export type PinUnpinPostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: PinUnpinPostData;
};

// Delete Post Types
export type DeletePostRequest = {
  postId: number;
};

export type DeletePostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

// Tagged Posts Types
export type TaggedUserInPost = {
  id: number;
  post_media: number;
  tag_user: number;
  position_x: number;
  position_y: number;
  name: string;
  username: string;
};

export type TaggedPostMedia = {
  id: number;
  file: string;
  media_type: 'image' | 'video';
  thumbnail: string;
  order: number;
  music: string;
  text_fields: string | null;
  tagged_users: TaggedUserInPost[];
  caption: string;
  location: string;
  post_id: number;
};

export type TaggedPostUser = {
  id: number;
  username: string;
  profile_image: string;
  name: string;
  created_at: string;
};

export type TaggedPost = {
  id: number;
  caption: string;
  location: string;
  is_pinned: boolean;
  created_at: string;
  media: TaggedPostMedia[];
  total_likes: number;
  total_comments: number;
  is_liked_by_current_user: boolean;
  is_liked: boolean;
  liked_by_text: {
    users: any[];
    text: string;
  };
  user: TaggedPostUser;
  is_saved_collection: boolean;
  post_type: string;
};

export type GetTaggedPostsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: TaggedPost[];
};

// Remove Tagged User Types
export type RemoveTaggedUserRequest = {
  taggedUserId: number;
};

export type RemoveTaggedUserResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};
