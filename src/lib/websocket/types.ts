export type SocketState = 'connecting' | 'connected' | 'disconnected' | 'error';
export type StatusSocketState =
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export type MessageType = 'text' | 'image' | 'video';

export type OutgoingMessage = {
  event_type: 'send_message';
  sender_id: number;
  message_type: MessageType;
  message: string;
  reply_to?: number;
  attachment_ids?: number[];
};

export type Sender = {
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

export type ChatMessageData = {
  id: number;
  text: string;
  created_at: string;
  is_seen: boolean;
  is_sent_by_me: boolean;
  reply_to: number | null;
  sender: Sender;
  shared_post: any | null;
  message_type: 'text' | 'image' | 'video';
  attachments: ChatMessageAttachment[];
};

export type IncomingMessage = {
  type: 'chat_message';
  message: ChatMessageData;
};

export type ConnectionEstablished = {
  type: 'connection_established';
  message: string;
};

export type SocketEvent =
  | IncomingMessage
  | ConnectionEstablished
  | { type: string; [key: string]: any };

export type MessageCallback = (message: IncomingMessage) => void;
export type ErrorCallback = (error: string) => void;
export type StateChangeCallback = (state: SocketState) => void;

// Status Socket Types
export type UserStatus = 'online' | 'offline' | 'away';

export type StatusEvent = {
  type: 'user_status_update' | 'chat_status_update' | 'connection_established';
  user_id?: number;
  status?: UserStatus;
  message?: string;
  timestamp?: string;
  data?: {
    user: {
      id: number;
      name: string;
      username: string;
      profile_image: string;
    };
    status: UserStatus;
    room_id: number;
    last_message: string;
    last_message_time: string;
    unseen_count: number;
    is_seen: boolean;
  };
};

export type StatusCallback = (event: StatusEvent) => void;
