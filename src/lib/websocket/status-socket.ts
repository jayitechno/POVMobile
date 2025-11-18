import type {
  ErrorCallback,
  StateChangeCallback,
  StatusEvent,
  StatusSocketState,
} from './types';

class StatusSocketManager {
  private static instance: StatusSocketManager | null = null;
  private ws: WebSocket | null = null;
  private state: StatusSocketState = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private token: string | null = null;
  private reconnectTimeoutId: NodeJS.Timeout | null = null;

  // Callbacks
  private errorCallbacks: Set<ErrorCallback> = new Set();
  private stateChangeCallbacks: Set<StateChangeCallback> = new Set();
  private statusCallbacks: Set<(event: StatusEvent) => void> = new Set();

  private constructor() {
    // Private constructor for singleton
  }

  static getInstance(): StatusSocketManager {
    if (!StatusSocketManager.instance) {
      StatusSocketManager.instance = new StatusSocketManager();
    }
    return StatusSocketManager.instance;
  }

  connect(token: string): void {
    // If already connected with the same token, just return
    if (this.state === 'connected' && this.token === token) {
      console.log('✅ Status socket already connected');
      return;
    }

    // If connecting with a different token, disconnect first
    if (this.state === 'connected' || this.state === 'connecting') {
      console.log('🔄 Reconnecting status socket');
      this.disconnect();
    }

    this.token = token;
    this.setState('connecting');

    try {
      const wsUrl = `wss://api-pov.itechnolabs.tech/ws/status/?token=${token}`;
      console.log('🔌 Connecting to Status WebSocket:', wsUrl);
      this.ws = new WebSocket(wsUrl);

      this.setupEventHandlers();
    } catch (error) {
      console.error('❌ Failed to create Status WebSocket:', error);
      this.handleError('Failed to connect to status server');
      this.setState('error');
    }
  }

  private setupEventHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('✅ Status WebSocket connected successfully');
      this.setState('connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const data: StatusEvent = JSON.parse(event.data);
        console.log('📨 Received status event:', data);
        this.handleStatusEvent(data);
      } catch (error) {
        console.error('❌ Failed to parse Status WebSocket message:', error);
        this.handleError('Failed to parse status message from server');
      }
    };

    this.ws.onerror = (error) => {
      console.error('❌ Status WebSocket error:', error);
      this.handleError('Status connection error occurred');
    };

    this.ws.onclose = (event) => {
      console.log(
        '🔌 Status WebSocket closed - Code:',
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

  private handleStatusEvent(data: StatusEvent): void {
    // Handle chat status updates (the actual event type from server)
    if (data.type === 'chat_status_update') {
      console.log('👤 Chat status update:', data);
      this.statusCallbacks.forEach((callback) => callback(data));
      return;
    }

    // Handle user status updates (fallback)
    if (data.type === 'user_status_update') {
      console.log('👤 User status update:', data);
      this.statusCallbacks.forEach((callback) => callback(data));
      return;
    }

    // Handle connection established event
    if (data.type === 'connection_established') {
      console.log('✅ Status connection established:', data.message);
      return;
    }

    // Log any other unhandled events for debugging
    console.log('⚠️ Unhandled status event:', data);
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeoutId) {
      clearTimeout(this.reconnectTimeoutId);
    }

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(
      `Scheduling status reconnect attempt ${this.reconnectAttempts} in ${delay}ms`
    );

    this.reconnectTimeoutId = setTimeout(() => {
      if (this.token) {
        this.connect(this.token);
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
  }

  private setState(newState: StatusSocketState): void {
    if (this.state !== newState) {
      this.state = newState;
      this.stateChangeCallbacks.forEach((callback) => callback(newState));
    }
  }

  private handleError(error: string): void {
    this.errorCallbacks.forEach((callback) => callback(error));
  }

  // Public methods for registering callbacks
  onStatusUpdate(callback: (event: StatusEvent) => void): () => void {
    this.statusCallbacks.add(callback);
    console.log(
      `📝 Registered status callback. Total callbacks: ${this.statusCallbacks.size}`
    );
    return () => {
      this.statusCallbacks.delete(callback);
      console.log(
        `🗑️ Unregistered status callback. Total callbacks: ${this.statusCallbacks.size}`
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

  getState(): StatusSocketState {
    return this.state;
  }

  isConnected(): boolean {
    return this.state === 'connected';
  }
}

export const statusSocket = StatusSocketManager.getInstance();
