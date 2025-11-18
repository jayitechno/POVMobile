import type {
  ErrorCallback,
  IncomingMessage,
  MessageCallback,
  OutgoingMessage,
  SocketEvent,
  SocketState,
  StateChangeCallback,
} from './types';

class ChatSocketManager {
  private static instance: ChatSocketManager | null = null;
  private ws: WebSocket | null = null;
  private state: SocketState = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: OutgoingMessage[] = [];
  private roomId: string | null = null;
  private token: string | null = null;
  private reconnectTimeoutId: NodeJS.Timeout | null = null;

  // Callbacks
  private messageCallbacks: Set<MessageCallback> = new Set();
  private errorCallbacks: Set<ErrorCallback> = new Set();
  private stateChangeCallbacks: Set<StateChangeCallback> = new Set();

  private constructor() {
    // Private constructor for singleton
  }

  static getInstance(): ChatSocketManager {
    if (!ChatSocketManager.instance) {
      ChatSocketManager.instance = new ChatSocketManager();
    }
    return ChatSocketManager.instance;
  }

  connect(roomId: string, token: string): void {
    // If already connected to the same room, just return
    if (this.state === 'connected' && this.roomId === roomId) {
      console.log('✅ Already connected to room:', roomId);
      return;
    }

    // If connecting to a different room, disconnect first
    if (this.state === 'connected' || this.state === 'connecting') {
      console.log('🔄 Reconnecting to room:', roomId);
      this.disconnect();
    }

    this.roomId = roomId;
    this.token = token;
    this.setState('connecting');

    try {
      const wsUrl = `wss://api-pov.itechnolabs.tech/ws/chat/${roomId}/?token=${token}`;
      console.log('🔌 Connecting to WebSocket:', wsUrl);
      this.ws = new WebSocket(wsUrl);

      this.setupEventHandlers();
    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
      this.handleError('Failed to connect to chat server');
      this.setState('error');
    }
  }

  private setupEventHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('✅ WebSocket connected successfully');
      this.setState('connected');
      this.reconnectAttempts = 0;
      this.flushMessageQueue().catch(console.error);
    };

    this.ws.onmessage = (event) => {
      try {
        const data: SocketEvent = JSON.parse(event.data);
        console.log('📨 Received message:', data);
        this.handleMessage(data);
      } catch (error) {
        console.error('❌ Failed to parse WebSocket message:', error);
        this.handleError('Failed to parse message from server');
      }
    };

    this.ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      this.handleError('Connection error occurred');
    };

    this.ws.onclose = (event) => {
      console.log(
        '🔌 WebSocket closed - Code:',
        event.code,
        'Reason:',
        event.reason
      );
      this.ws = null;
      this.setState('disconnected');

      // Attempt to reconnect if not a normal closure
      if (
        event.code !== 1000 &&
        this.reconnectAttempts < this.maxReconnectAttempts
      ) {
        this.scheduleReconnect();
      }
    };
  }

  private handleMessage(data: SocketEvent): void {
    // Handle connection established event
    if ('type' in data && data.type === 'connection_established') {
      console.log('✅ Connection established:', (data as any).message);
      return;
    }

    // Handle chat message event
    if ('type' in data && data.type === 'chat_message') {
      const message = data as IncomingMessage;
      console.log(
        `💬 New message received. Invoking ${this.messageCallbacks.size} callback(s):`,
        message.message.id
      );
      this.messageCallbacks.forEach((callback) => callback(message));
      return;
    }

    // Log any other unhandled events for debugging
    console.log('⚠️ Unhandled socket event:', data);
  }

  sendMessage(message: OutgoingMessage): void {
    if (this.state === 'connected' && this.ws) {
      try {
        console.log('📤 Sending message:', message);
        this.ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('❌ Failed to send message:', error);
        this.handleError('Failed to send message');
        // Add to queue for retry
        this.messageQueue.push(message);
      }
    } else {
      // Add to queue if not connected
      this.messageQueue.push(message);
      console.log(
        '⚠️ Socket not connected, message queued. Current state:',
        this.state
      );
    }
  }

  private async flushMessageQueue(): Promise<void> {
    while (this.messageQueue.length > 0 && this.state === 'connected') {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
        // Add small delay between queued messages to prevent ordering issues
        if (this.messageQueue.length > 0) {
          await new Promise((resolve) => setTimeout(resolve, 25)); // 25ms delay
        }
      }
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeoutId) {
      clearTimeout(this.reconnectTimeoutId);
    }

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(
      `Scheduling reconnect attempt ${this.reconnectAttempts} in ${delay}ms`
    );

    this.reconnectTimeoutId = setTimeout(() => {
      if (this.roomId && this.token) {
        this.connect(this.roomId, this.token);
      }
    }, delay) as unknown as NodeJS.Timeout;
  }

  disconnect(): void {
    if (this.reconnectTimeoutId) {
      clearTimeout(this.reconnectTimeoutId);
      this.reconnectTimeoutId = null;
    }

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }

    this.setState('disconnected');
    this.reconnectAttempts = 0;
    this.messageQueue = [];
  }

  private setState(newState: SocketState): void {
    if (this.state !== newState) {
      this.state = newState;
      this.stateChangeCallbacks.forEach((callback) => callback(newState));
    }
  }

  private handleError(error: string): void {
    this.errorCallbacks.forEach((callback) => callback(error));
  }

  // Public methods for registering callbacks
  onMessage(callback: MessageCallback): () => void {
    this.messageCallbacks.add(callback);
    console.log(
      `📝 Registered message callback. Total callbacks: ${this.messageCallbacks.size}`
    );
    return () => {
      this.messageCallbacks.delete(callback);
      console.log(
        `🗑️ Unregistered message callback. Total callbacks: ${this.messageCallbacks.size}`
      );
    };
  }

  onError(callback: ErrorCallback): () => void {
    this.errorCallbacks.add(callback);
    return () => this.errorCallbacks.delete(callback);
  }

  onStateChange(callback: StateChangeCallback): () => void {
    this.stateChangeCallbacks.add(callback);
    return () => this.stateChangeCallbacks.delete(callback);
  }

  getState(): SocketState {
    return this.state;
  }

  isConnected(): boolean {
    return this.state === 'connected';
  }
}

export const chatSocket = ChatSocketManager.getInstance();
