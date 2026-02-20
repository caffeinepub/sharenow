import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Chat, Message, ChatId, MessageId, MessageType, ChatType, UserId } from '../backend';
import { ExternalBlob } from '../backend';

export function useGetUserChats() {
  const { actor, isFetching } = useActor();

  return useQuery<Chat[]>({
    queryKey: ['chats'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserChats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetChat(chatId: ChatId) {
  const { actor, isFetching } = useActor();

  return useQuery<Chat>({
    queryKey: ['chat', chatId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getChat(chatId);
    },
    enabled: !!actor && !isFetching && !!chatId,
    retry: 1,
  });
}

export function useGetChatMessages(chatId: ChatId) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['messages', chatId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getChatMessages(chatId);
    },
    enabled: !!actor && !isFetching && !!chatId,
    refetchInterval: 3000, // Poll for new messages every 3 seconds
  });
}

export function useCreateChat() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      chatType,
      participants,
      groupName,
      groupAvatar,
    }: {
      id: ChatId;
      chatType: ChatType;
      participants: UserId[];
      groupName: string | null;
      groupAvatar: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createChat(id, chatType, participants, groupName, groupAvatar);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      chatId,
      messageType,
    }: {
      id: MessageId;
      chatId: ChatId;
      messageType: MessageType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendMessage(id, chatId, messageType);
      return { id, chatId, messageType };
    },
    onMutate: async (variables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['messages', variables.chatId] });

      // Snapshot the previous value
      const previousMessages = queryClient.getQueryData<Message[]>(['messages', variables.chatId]);

      // Optimistically update to the new value
      if (previousMessages && identity) {
        const optimisticMessage: Message = {
          id: variables.id,
          chatId: variables.chatId,
          senderId: identity.getPrincipal(),
          messageType: variables.messageType,
          timestamp: BigInt(Date.now() * 1000000), // Convert to nanoseconds
          readBy: [identity.getPrincipal()],
        };

        queryClient.setQueryData<Message[]>(
          ['messages', variables.chatId],
          [...previousMessages, optimisticMessage]
        );
      }

      return { previousMessages };
    },
    onError: (err, variables, context) => {
      // Rollback to the previous value on error
      if (context?.previousMessages) {
        queryClient.setQueryData(['messages', variables.chatId], context.previousMessages);
      }
    },
    onSuccess: (_, variables) => {
      // Refetch to get the actual server state
      queryClient.invalidateQueries({ queryKey: ['messages', variables.chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useAddChatParticipant() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatId, participant }: { chatId: ChatId; participant: UserId }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addChatParticipant(chatId, participant);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chat', variables.chatId] });
    },
  });
}

export function useRemoveChatParticipant() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatId, participant }: { chatId: ChatId; participant: UserId }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeChatParticipant(chatId, participant);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chat', variables.chatId] });
    },
  });
}
