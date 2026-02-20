import Map "mo:core/Map";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Array "mo:core/Array";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";



actor {
  include MixinStorage();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  /*************** Types ***************/

  type PostId = Text;
  type UserId = Principal;
  type ReelId = Text;
  type ChatId = Text;
  type MessageId = Text;
  type CallId = Text;

  type Post = {
    id : PostId;
    authorId : UserId;
    content : Text;
    media : ?Storage.ExternalBlob;
    language : Text;
    timestamp : Int;
  };

  type Reel = {
    id : ReelId;
    authorId : UserId;
    videoBlob : Storage.ExternalBlob;
    caption : Text;
    likes : [UserId];
    timestamp : Int;
  };

  type ChatType = {
    #individual;
    #group;
  };

  type Chat = {
    id : ChatId;
    chatType : ChatType;
    participants : [UserId];
    groupName : ?Text;
    groupAvatar : ?Storage.ExternalBlob;
    createdBy : UserId;
    createdAt : Int;
  };

  type MessageType = {
    #text : Text;
    #voice : Storage.ExternalBlob;
    #video : Storage.ExternalBlob;
  };

  type Message = {
    id : MessageId;
    chatId : ChatId;
    senderId : UserId;
    messageType : MessageType;
    timestamp : Int;
    readBy : [UserId];
  };

  type PrivacySettings = {
    allowMessagesFrom : { #everyone; #contacts; #nobody };
    showOnlineStatus : Bool;
    showReadReceipts : Bool;
    showTypingIndicator : Bool;
  };

  type CallType = {
    #voice;
    #video;
  };

  type CallStatus = {
    #ringing;
    #active;
    #ended;
  };

  type Call = {
    id : CallId;
    chatId : ChatId;
    callType : CallType;
    initiator : UserId;
    participants : [UserId];
    status : CallStatus;
    startTime : Int;
    endTime : ?Int;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    languagePreference : Text;
    avatar : ?Storage.ExternalBlob;
    bio : ?Text;
    privacySettings : PrivacySettings;
  };

  type SupportTicket = {
    id : Text;
    userId : UserId;
    subject : Text;
    message : Text;
    status : { #open; #inProgress; #resolved };
    createdAt : Int;
    resolvedAt : ?Int;
  };

  /*************** State ***************/

  let posts = Map.empty<PostId, Post>();
  let userProfiles = Map.empty<UserId, UserProfile>();
  let reels = Map.empty<ReelId, Reel>();
  let chats = Map.empty<ChatId, Chat>();
  let messages = Map.empty<MessageId, Message>();
  let calls = Map.empty<CallId, Call>();
  let supportTickets = Map.empty<Text, SupportTicket>();

  /*************** Helper Functions ***************/

  func isParticipantInChat(caller : Principal, chatId : ChatId) : Bool {
    switch (chats.get(chatId)) {
      case (null) { false };
      case (?chat) {
        chat.participants.find<UserId>(func(p) { p == caller }) != null;
      };
    };
  };

  func canAccessMessage(caller : Principal, message : Message) : Bool {
    isParticipantInChat(caller, message.chatId);
  };

  /*************** User Profiles ***************/

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin access required");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getAllUsersByLanguagePreference(language : Text) : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search profiles");
    };
    let filteredUsers = userProfiles.values().toList<UserProfile>().filter(
      func(user : UserProfile) : Bool { user.languagePreference == language }
    );
    filteredUsers.toArray();
  };

  /*************** Posts ***************/

  public query ({ caller }) func getPost(id : PostId) : async Post {
    // Any authenticated user including guests can view posts
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?post) { post };
    };
  };

  public shared ({ caller }) func createPost(id : PostId, content : Text, media : ?Storage.ExternalBlob, language : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let post : Post = {
      id = id;
      authorId = caller;
      content = content;
      media = media;
      language = language;
      timestamp = Time.now();
    };
    posts.add(id, post);
  };

  public shared ({ caller }) func deletePost(id : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?post) {
        if (post.authorId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own posts");
        };
        posts.remove(id);
      };
    };
  };

  public query ({ caller }) func getAllPostsByAuthor(authorId : UserId) : async [Post] {
    // Any user including guests can view posts
    let filteredPosts = posts.values().toList<Post>().filter(
      func(post : Post) : Bool { post.authorId == authorId }
    );
    filteredPosts.toArray();
  };

  public query ({ caller }) func getAllPostsByLanguage(language : Text) : async [Post] {
    // Any user including guests can view posts
    let filteredPosts = posts.values().toList<Post>().filter(
      func(post : Post) : Bool { post.language == language }
    );
    filteredPosts.toArray();
  };

  /*************** Reels ***************/

  public shared ({ caller }) func createReel(id : ReelId, videoBlob : Storage.ExternalBlob, caption : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reels");
    };
    let reel : Reel = {
      id = id;
      authorId = caller;
      videoBlob = videoBlob;
      caption = caption;
      likes = [];
      timestamp = Time.now();
    };
    reels.add(id, reel);
  };

  public query ({ caller }) func getReel(id : ReelId) : async Reel {
    // Any user including guests can view reels
    switch (reels.get(id)) {
      case (null) { Runtime.trap("Reel does not exist") };
      case (?reel) { reel };
    };
  };

  public query ({ caller }) func getAllReels() : async [Reel] {
    // Any user including guests can view reels
    reels.values().toArray();
  };

  public shared ({ caller }) func likeReel(id : ReelId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like reels");
    };
    switch (reels.get(id)) {
      case (null) { Runtime.trap("Reel does not exist") };
      case (?reel) {
        let alreadyLiked = reel.likes.find<UserId>(func(u) { u == caller }) != null;
        if (not alreadyLiked) {
          let updatedReel = {
            id = reel.id;
            authorId = reel.authorId;
            videoBlob = reel.videoBlob;
            caption = reel.caption;
            likes = reel.likes.concat([caller]);
            timestamp = reel.timestamp;
          };
          reels.add(id, updatedReel);
        };
      };
    };
  };

  public shared ({ caller }) func deleteReel(id : ReelId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete reels");
    };
    switch (reels.get(id)) {
      case (null) { Runtime.trap("Reel does not exist") };
      case (?reel) {
        if (reel.authorId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own reels");
        };
        reels.remove(id);
      };
    };
  };

  /*************** Chats ***************/

  public shared ({ caller }) func createChat(id : ChatId, chatType : ChatType, participants : [UserId], groupName : ?Text, groupAvatar : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create chats");
    };
    // Verify caller is in participants
    let callerInParticipants = participants.find<UserId>(func(p) { p == caller }) != null;
    if (not callerInParticipants) {
      Runtime.trap("Unauthorized: Creator must be a participant");
    };
    let chat : Chat = {
      id = id;
      chatType = chatType;
      participants = participants;
      groupName = groupName;
      groupAvatar = groupAvatar;
      createdBy = caller;
      createdAt = Time.now();
    };
    chats.add(id, chat);
  };

  public query ({ caller }) func getChat(id : ChatId) : async Chat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access chats");
    };
    switch (chats.get(id)) {
      case (null) { Runtime.trap("Chat does not exist") };
      case (?chat) {
        if (not isParticipantInChat(caller, id)) {
          Runtime.trap("Unauthorized: Not a participant in this chat");
        };
        chat;
      };
    };
  };

  public query ({ caller }) func getUserChats() : async [Chat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access chats");
    };
    let userChats = chats.values().toList<Chat>().filter(
      func(chat : Chat) : Bool {
        chat.participants.find<UserId>(func(p) { p == caller }) != null;
      }
    );
    userChats.toArray();
  };

  public shared ({ caller }) func addChatParticipant(chatId : ChatId, participant : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add participants");
    };
    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat does not exist") };
      case (?chat) {
        if (not isParticipantInChat(caller, chatId)) {
          Runtime.trap("Unauthorized: Not a participant in this chat");
        };
        switch (chat.chatType) {
          case (#individual) { Runtime.trap("Cannot add participants to individual chats") };
          case (#group) {
            let alreadyParticipant = chat.participants.find<UserId>(func(p) { p == participant }) != null;
            if (not alreadyParticipant) {
              let updatedChat = {
                id = chat.id;
                chatType = chat.chatType;
                participants = chat.participants.concat([participant]);
                groupName = chat.groupName;
                groupAvatar = chat.groupAvatar;
                createdBy = chat.createdBy;
                createdAt = chat.createdAt;
              };
              chats.add(chatId, updatedChat);
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func removeChatParticipant(chatId : ChatId, participant : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove participants");
    };
    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat does not exist") };
      case (?chat) {
        if (chat.createdBy != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only chat creator can remove participants");
        };
        switch (chat.chatType) {
          case (#individual) { Runtime.trap("Cannot remove participants from individual chats") };
          case (#group) {
            let updatedParticipants = chat.participants.filter(func(p) { p != participant });
            let updatedChat = {
              id = chat.id;
              chatType = chat.chatType;
              participants = updatedParticipants;
              groupName = chat.groupName;
              groupAvatar = chat.groupAvatar;
              createdBy = chat.createdBy;
              createdAt = chat.createdAt;
            };
            chats.add(chatId, updatedChat);
          };
        };
      };
    };
  };

  /*************** Messages ***************/

  public shared ({ caller }) func sendMessage(id : MessageId, chatId : ChatId, messageType : MessageType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    if (not isParticipantInChat(caller, chatId)) {
      Runtime.trap("Unauthorized: Not a participant in this chat");
    };
    let message : Message = {
      id = id;
      chatId = chatId;
      senderId = caller;
      messageType = messageType;
      timestamp = Time.now();
      readBy = [caller];
    };
    messages.add(id, message);
  };

  public query ({ caller }) func getChatMessages(chatId : ChatId) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access messages");
    };
    if (not isParticipantInChat(caller, chatId)) {
      Runtime.trap("Unauthorized: Not a participant in this chat");
    };
    let chatMessages = messages.values().toList<Message>().filter(
      func(msg : Message) : Bool { msg.chatId == chatId }
    );
    chatMessages.toArray();
  };

  public shared ({ caller }) func markMessageAsRead(messageId : MessageId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };
    switch (messages.get(messageId)) {
      case (null) { Runtime.trap("Message does not exist") };
      case (?message) {
        if (not canAccessMessage(caller, message)) {
          Runtime.trap("Unauthorized: Cannot access this message");
        };
        let alreadyRead = message.readBy.find<UserId>(func(u) { u == caller }) != null;
        if (not alreadyRead) {
          let updatedMessage = {
            id = message.id;
            chatId = message.chatId;
            senderId = message.senderId;
            messageType = message.messageType;
            timestamp = message.timestamp;
            readBy = message.readBy.concat([caller]);
          };
          messages.add(messageId, updatedMessage);
        };
      };
    };
  };

  /*************** Calls ***************/

  public shared ({ caller }) func initiateCall(id : CallId, chatId : ChatId, callType : CallType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can initiate calls");
    };
    if (not isParticipantInChat(caller, chatId)) {
      Runtime.trap("Unauthorized: Not a participant in this chat");
    };
    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat does not exist") };
      case (?chat) {
        let call : Call = {
          id = id;
          chatId = chatId;
          callType = callType;
          initiator = caller;
          participants = [caller];
          status = #ringing;
          startTime = Time.now();
          endTime = null;
        };
        calls.add(id, call);
      };
    };
  };

  public shared ({ caller }) func joinCall(callId : CallId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join calls");
    };
    switch (calls.get(callId)) {
      case (null) { Runtime.trap("Call does not exist") };
      case (?call) {
        if (not isParticipantInChat(caller, call.chatId)) {
          Runtime.trap("Unauthorized: Not a participant in this chat");
        };
        let alreadyInCall = call.participants.find<UserId>(func(p) { p == caller }) != null;
        if (not alreadyInCall) {
          let updatedCall = {
            id = call.id;
            chatId = call.chatId;
            callType = call.callType;
            initiator = call.initiator;
            participants = call.participants.concat([caller]);
            status = #active;
            startTime = call.startTime;
            endTime = call.endTime;
          };
          calls.add(callId, updatedCall);
        };
      };
    };
  };

  public shared ({ caller }) func endCall(callId : CallId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can end calls");
    };
    switch (calls.get(callId)) {
      case (null) { Runtime.trap("Call does not exist") };
      case (?call) {
        if (call.initiator != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only call initiator can end the call");
        };
        let updatedCall = {
          id = call.id;
          chatId = call.chatId;
          callType = call.callType;
          initiator = call.initiator;
          participants = call.participants;
          status = #ended;
          startTime = call.startTime;
          endTime = ?Time.now();
        };
        calls.add(callId, updatedCall);
      };
    };
  };

  public query ({ caller }) func getCall(callId : CallId) : async Call {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access calls");
    };
    switch (calls.get(callId)) {
      case (null) { Runtime.trap("Call does not exist") };
      case (?call) {
        if (not isParticipantInChat(caller, call.chatId)) {
          Runtime.trap("Unauthorized: Not a participant in this chat");
        };
        call;
      };
    };
  };

  /*************** Support ***************/

  public shared ({ caller }) func createSupportTicket(id : Text, subject : Text, message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create support tickets");
    };
    let ticket : SupportTicket = {
      id = id;
      userId = caller;
      subject = subject;
      message = message;
      status = #open;
      createdAt = Time.now();
      resolvedAt = null;
    };
    supportTickets.add(id, ticket);
  };

  public query ({ caller }) func getSupportTicket(id : Text) : async SupportTicket {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access support tickets");
    };
    switch (supportTickets.get(id)) {
      case (null) { Runtime.trap("Support ticket does not exist") };
      case (?ticket) {
        if (ticket.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own tickets");
        };
        ticket;
      };
    };
  };

  public query ({ caller }) func getUserSupportTickets() : async [SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access support tickets");
    };
    let userTickets = supportTickets.values().toList<SupportTicket>().filter(
      func(ticket : SupportTicket) : Bool { ticket.userId == caller }
    );
    userTickets.toArray();
  };

  public query ({ caller }) func getAllSupportTickets() : async [SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all support tickets");
    };
    supportTickets.values().toArray();
  };

  public shared ({ caller }) func updateSupportTicketStatus(id : Text, status : { #open; #inProgress; #resolved }) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update ticket status");
    };
    switch (supportTickets.get(id)) {
      case (null) { Runtime.trap("Support ticket does not exist") };
      case (?ticket) {
        let updatedTicket = {
          id = ticket.id;
          userId = ticket.userId;
          subject = ticket.subject;
          message = ticket.message;
          status = status;
          createdAt = ticket.createdAt;
          resolvedAt = if (status == #resolved) { ?Time.now() } else { ticket.resolvedAt };
        };
        supportTickets.add(id, updatedTicket);
      };
    };
  };
};

