export type CreateRoomRequest = {
  other_user_id: number;
};

export type ChatRoomData = {
  room_id: number;
  user1: string;
  user2: string;
  created_at: string;
};

export type CreateRoomResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ChatRoomData;
};

export type DeleteRoomRequest = {
  room_id: number;
};

export type DeleteRoomResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

export type ChatMessageSender = {
  id: number;
  name: string;
  username: string;
  profile_image: string;
};

export type ChatMessageAttachment = {
  id: number;
  type: string;
  file_url: string;
  uploaded_at: string;
};

export type ChatMessage = {
  id: number;
  text: string;
  created_at: string;
  is_seen: boolean;
  sender: ChatMessageSender;
  is_sent_by_me: boolean;
  reply_to: number | null;
  shared_post: number | null;
  message_type: 'text' | 'image' | 'video';
  attachments: ChatMessageAttachment[];
};

export type ChatHeader = {
  room_id: number;
  user: ChatUser;
  last_message: string;
  last_message_time: string;
  unseen_count: number;
  is_seen: boolean;
  status: string;
};

export type ChatMessagesResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    chat_header: ChatHeader;
    chat_data: {
      next: string | null;
      previous: string | null;
      results: ChatMessage[];
    };
  };
};

export type UploadAttachmentRequest = {
  room_id: number;
  files: any; // File object for form-data
};

export type AttachmentData = {
  id: number;
  type: string;
  file_url: string;
  uploaded_at: string;
};

export type UploadAttachmentResponse = {
  success: boolean;
  status_code: number;
  message: string;
  data: AttachmentData[];
};

export type ChatUser = {
  id: number;
  username: string;
  name: string;
  profile_image: string;
};

export type ChatListItem = {
  room_id: number;
  user: ChatUser;
  last_message: string;
  last_message_time: string;
  unseen_count: number;
  is_seen: boolean;
  status: string;
};

export type ListChatUsersResponse = {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    count: number;
    next: string | null;
    previous: string | null;
    results: ChatListItem[];
  };
};
