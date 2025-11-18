export type Story = {
  id: number;
  media: string;
  user_id: number;
  media_type: 'image' | 'video';
};

// React Native file object type
export type ReactNativeFile = {
  uri: string;
  type: string;
  name: string;
};

export type UploadStoryRequest = {
  media: File | ReactNativeFile | string;
  location?: string;
  tagged_users?: string;
  text_fields?: string;
  hashtags?: string;
};

export type UploadStoryResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: Story[];
};
export type CreateStoryItem = {
  id: number;
  tagged_users?: { user_id: number }[];
};

export type CreateStoryRequest = CreateStoryItem[];

export type CreateStoryResponseData = {
  id: number;
  media_type: 'image' | 'video';
  location: string | null;
  tagged_users: string | null;
  text_fields: string | null;
  hashtag: string | null;
  music: string | null;
};

export type CreateStoryResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: CreateStoryResponseData[];
};

export type TaggableUser = {
  user_id: number;
  name: string;
  username: string;
  profile_image: string;
};

export type AllUsersResponse = {
  success: boolean;
  message: string;
  status_code: number;
  next: string | null;
  previous: string | null;
  count: number;
  results: TaggableUser[];
};

// Story Feed Types
export type StoryFeedTaggedUser = {
  user_id: number;
  username?: string;
};

export type StoryFeedMusic = {
  title: string;
  artist: string;
  track_id: string;
};

export type StoryFeedLocation = {
  lat: number;
  lng: number;
  place_name: string;
};

export type StoryFeedTextFields = {
  font: string;
  text: string;
  color: string;
  position: {
    x: number;
    y: number;
  };
};

export type StoryFeedItem = {
  id: number;
  media: string;
  media_type: 'image' | 'video';
  created_at: string;
  is_expired: boolean;
  is_seen: boolean;
  music: StoryFeedMusic | null;
  location: StoryFeedLocation | null;
  tagged_users: StoryFeedTaggedUser[] | null;
  text_fields: StoryFeedTextFields | null;
  hashtag: string[] | null;
  video_duration: number | null;
};

export type StoryFeedUser = {
  user_id: number;
  name: string;
  username: string;
  profile_image: string;
  is_current_user_story: boolean;
  stories: StoryFeedItem[];
};

export type StoryFeedResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    data: StoryFeedUser[];
    message: string;
  };
};

export type DeleteStoryRequest = {
  storyId: number;
};

export type DeleteStoryResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

export type ViewStoryRequest = {
  storyId: number;
};

export type ViewStoryData = {
  id: number;
  media: string;
  music: string | null;
  location: string | null;
  tagged_users: string | null;
  text_fields: string | null;
  hashtag: string | null;
  created_at: string;
  is_seen: boolean;
  video_duration: number | null;
};

export type ViewStoryResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ViewStoryData;
};

export type StoryViewer = {
  id: number;
  viewer_id: number;
  username: string;
  profile_image: string;
  name: string;
  viewed_at: string;
  is_expired: boolean;
  is_liked: boolean;
};

export type StoryViewersData = {
  total_views: number;
  viewers: StoryViewer[];
};

export type StoryViewersResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: StoryViewersData;
};

export type StoryViewersRequest = {
  storyId: number;
};

// Add to Highlight Types
export type AddHighlightRequest = {
  name: string;
  story_id: number[];
  highlight_id?: number;
};

export type AddHighlightResponseData = {
  name: string;
  story_id: number[];
};

export type AddHighlightResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: AddHighlightResponseData;
};
