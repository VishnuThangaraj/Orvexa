import type { Server as SocketIOServer, Socket } from "socket.io";
import type { Role } from "../common/types/roles.js";

export interface SocketUser {
  id: string;
  role: Role;
}

export interface SocketData {
  user: SocketUser;
}

export interface ClientToServerEvents {
  "chat:join": (
    data: { conversationId: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "chat:leave": (
    data: { conversationId: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "chat:send": (
    data: {
      conversationId: string;
      content: string;
      messageType?: string;
      parentMessageId?: string;
      attachmentIds?: string[];
      clientMessageId?: string;
    },
    callback?: (res: { success: boolean; data?: any; error?: string }) => void,
  ) => void;
  "typing:start": (data: { conversationId: string }) => void;
  "typing:stop": (data: { conversationId: string }) => void;
  "message:read": (
    data: { conversationId: string; messageId: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "presence:update": (
    data: { status: "ACTIVE" | "AWAY" | "DND" },
    callback?: (res: { success: boolean }) => void,
  ) => void;
  // Meet Events
  "meet:join_room": (
    data: { meetingCode: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:leave_room": (
    data: { meetingCode: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:knock": (
    data: { meetingCode: string; displayName?: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:cancel_knock": (data: { meetingCode: string }) => void;
  "meet:admit": (
    data: { meetingCode: string; userId: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:deny": (
    data: { meetingCode: string; userId: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:admit_all": (
    data: { meetingCode: string },
    callback?: (res: { success: boolean; error?: string }) => void,
  ) => void;
  "meet:send_chat": (
    data: { meetingCode: string; content: string },
    callback?: (res: { success: boolean; data?: any; error?: string }) => void,
  ) => void;
}

export interface ServerToClientEvents {
  "message:received": (message: any) => void;
  "message:updated": (message: any) => void;
  "message:deleted": (data: {
    conversationId: string;
    messageId: string;
  }) => void;
  "typing:user_typing": (data: {
    conversationId: string;
    userId: string;
    isTyping: boolean;
  }) => void;
  "message:read_receipt": (data: {
    conversationId: string;
    userId: string;
    messageId: string;
    readAt: string;
  }) => void;
  "message:reaction_updated": (data: {
    conversationId: string;
    messageId: string;
    reactions: any[];
  }) => void;
  "message:pinned_updated": (data: {
    conversationId: string;
    messageId: string;
    isPinned: boolean;
    pinnedBy?: string;
  }) => void;
  "presence:state": (data: {
    userId: string;
    isOnline: boolean;
    status?: "ACTIVE" | "AWAY" | "DND";
    lastSeen?: string;
  }) => void;
  // Meet Events
  "meet:knock_received": (data: {
    meetingCode: string;
    userId: string;
    displayName: string;
    avatarUrl?: string;
  }) => void;
  "meet:knock_cancelled": (data: {
    meetingCode: string;
    userId: string;
  }) => void;
  "meet:admitted": (data: { meetingCode: string }) => void;
  "meet:denied": (data: { meetingCode: string }) => void;
  "meet:chat_message": (message: any) => void;
  "meet:settings_updated": (data: {
    meetingCode: string;
    settings: any;
  }) => void;
  "meet:ended": (data: { meetingCode: string }) => void;
  "meet:participants_updated": (data: { meetingCode: string }) => void;
  "meet:signal": (data: {
    id: string;
    fromUserId: string;
    fromName: string;
    avatarUrl: string | null;
    toUserId: string | null;
    kind: string;
    payload: Record<string, unknown>;
    createdAt: string;
  }) => void;
  error: (err: { message: string; code?: string | number }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export type TypedServer = SocketIOServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export type AuthenticatedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;
