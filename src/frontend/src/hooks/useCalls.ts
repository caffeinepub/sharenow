import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Call, CallId, ChatId, CallType } from '../backend';

export function useGetCall(callId: CallId) {
  const { actor, isFetching } = useActor();

  return useQuery<Call>({
    queryKey: ['call', callId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCall(callId);
    },
    enabled: !!actor && !isFetching && !!callId,
    refetchInterval: 2000, // Poll every 2 seconds for call status updates
  });
}

export function useInitiateCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      chatId,
      callType,
    }: {
      id: CallId;
      chatId: ChatId;
      callType: CallType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.initiateCall(id, chatId, callType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['call'] });
    },
  });
}

export function useJoinCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (callId: CallId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.joinCall(callId);
    },
    onSuccess: (_, callId) => {
      queryClient.invalidateQueries({ queryKey: ['call', callId] });
    },
  });
}

export function useEndCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (callId: CallId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.endCall(callId);
    },
    onSuccess: (_, callId) => {
      queryClient.invalidateQueries({ queryKey: ['call', callId] });
    },
  });
}
