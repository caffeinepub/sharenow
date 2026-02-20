import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Reel {
    id: ReelId;
    authorId: UserId;
    videoBlob: ExternalBlob;
    likes: Array<UserId>;
    timestamp: bigint;
    caption: string;
}
export type ReelId = string;
export interface UserProfile {
    bio?: string;
    languagePreference: string;
    privacySettings: PrivacySettings;
    name: string;
    email: string;
    avatar?: ExternalBlob;
}
export interface SupportTicket {
    id: string;
    status: Variant_resolved_open_inProgress;
    subject: string;
    userId: UserId;
    createdAt: bigint;
    message: string;
    resolvedAt?: bigint;
}
export type ChatId = string;
export type PostId = string;
export type MessageType = {
    __kind__: "video";
    video: ExternalBlob;
} | {
    __kind__: "voice";
    voice: ExternalBlob;
} | {
    __kind__: "text";
    text: string;
};
export type UserId = Principal;
export interface Chat {
    id: ChatId;
    participants: Array<UserId>;
    createdAt: bigint;
    createdBy: UserId;
    groupAvatar?: ExternalBlob;
    chatType: ChatType;
    groupName?: string;
}
export interface Call {
    id: CallId;
    startTime: bigint;
    status: CallStatus;
    participants: Array<UserId>;
    endTime?: bigint;
    initiator: UserId;
    callType: CallType;
    chatId: ChatId;
}
export type MessageId = string;
export interface Post {
    id: PostId;
    media?: ExternalBlob;
    content: string;
    authorId: UserId;
    language: string;
    timestamp: bigint;
}
export interface Message {
    id: MessageId;
    messageType: MessageType;
    timestamp: bigint;
    chatId: ChatId;
    senderId: UserId;
    readBy: Array<UserId>;
}
export type CallId = string;
export interface PrivacySettings {
    allowMessagesFrom: Variant_everyone_nobody_contacts;
    showOnlineStatus: boolean;
    showTypingIndicator: boolean;
    showReadReceipts: boolean;
}
export enum CallStatus {
    active = "active",
    ringing = "ringing",
    ended = "ended"
}
export enum CallType {
    video = "video",
    voice = "voice"
}
export enum ChatType {
    group = "group",
    individual = "individual"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_everyone_nobody_contacts {
    everyone = "everyone",
    nobody = "nobody",
    contacts = "contacts"
}
export enum Variant_resolved_open_inProgress {
    resolved = "resolved",
    open = "open",
    inProgress = "inProgress"
}
export interface backendInterface {
    addChatParticipant(chatId: ChatId, participant: UserId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    /**
     * / ************* Chats **************
     */
    createChat(id: ChatId, chatType: ChatType, participants: Array<UserId>, groupName: string | null, groupAvatar: ExternalBlob | null): Promise<void>;
    createPost(id: PostId, content: string, media: ExternalBlob | null, language: string): Promise<void>;
    /**
     * / ************* Reels **************
     */
    createReel(id: ReelId, videoBlob: ExternalBlob, caption: string): Promise<void>;
    /**
     * / ************* Support **************
     */
    createSupportTicket(id: string, subject: string, message: string): Promise<void>;
    deletePost(id: PostId): Promise<void>;
    deleteReel(id: ReelId): Promise<void>;
    endCall(callId: CallId): Promise<void>;
    getAllPostsByAuthor(authorId: UserId): Promise<Array<Post>>;
    getAllPostsByLanguage(language: string): Promise<Array<Post>>;
    getAllReels(): Promise<Array<Reel>>;
    getAllSupportTickets(): Promise<Array<SupportTicket>>;
    getAllUsersByLanguagePreference(language: string): Promise<Array<UserProfile>>;
    getCall(callId: CallId): Promise<Call>;
    /**
     * / ************* User Profiles **************
     */
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChat(id: ChatId): Promise<Chat>;
    getChatMessages(chatId: ChatId): Promise<Array<Message>>;
    /**
     * / ************* Posts **************
     */
    getPost(id: PostId): Promise<Post>;
    getReel(id: ReelId): Promise<Reel>;
    getSupportTicket(id: string): Promise<SupportTicket>;
    getUserChats(): Promise<Array<Chat>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSupportTickets(): Promise<Array<SupportTicket>>;
    /**
     * / ************* Calls **************
     */
    initiateCall(id: CallId, chatId: ChatId, callType: CallType): Promise<void>;
    /**
     * / ************* Types **************
     */
    isCallerAdmin(): Promise<boolean>;
    joinCall(callId: CallId): Promise<void>;
    likeReel(id: ReelId): Promise<void>;
    markMessageAsRead(messageId: MessageId): Promise<void>;
    removeChatParticipant(chatId: ChatId, participant: UserId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    /**
     * / ************* Messages **************
     */
    sendMessage(id: MessageId, chatId: ChatId, messageType: MessageType): Promise<void>;
    updateSupportTicketStatus(id: string, status: Variant_resolved_open_inProgress): Promise<void>;
}
