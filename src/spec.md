# Specification

## Summary
**Goal:** Fix the broken chat messaging functionality so users can send and receive messages in individual and group conversations.

**Planned changes:**
- Investigate and fix backend chat endpoints (createChat, sendMessage) to ensure proper message storage and retrieval
- Fix frontend chat hooks (useChats, useSendMessage) to correctly handle message sending, error states, and cache invalidation
- Ensure ConversationScreen properly displays sent messages, updates in real-time, and handles errors gracefully
- Verify message persistence after page refresh
- Ensure proper authentication validation for all chat operations

**User-visible outcome:** Users can successfully send and receive text messages in both individual and group chats, with messages appearing immediately in the conversation view and persisting after refresh.
