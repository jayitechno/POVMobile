export type Story = {
  id: string;
  type: 'image' | 'video';
  uri: string;
  duration: number;
  timestamp: string;
  views?: number;
};

export type StoryUser = {
  id: string;
  username: string;
  avatar: string;
  isViewed: boolean;
  stories: Story[];
};

export type StoryThumbnail = {
  id: string;
  username: string;
  avatar: string;
  isViewed: boolean;
  hasStory: boolean;
  name: string;
};
