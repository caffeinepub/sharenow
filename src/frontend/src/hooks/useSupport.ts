import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { SupportTicket } from '../backend';

export function useGetUserSupportTickets() {
  const { actor, isFetching } = useActor();

  return useQuery<SupportTicket[]>({
    queryKey: ['supportTickets'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserSupportTickets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSupportTicket(ticketId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<SupportTicket>({
    queryKey: ['supportTicket', ticketId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSupportTicket(ticketId);
    },
    enabled: !!actor && !isFetching && !!ticketId,
  });
}

export function useCreateSupportTicket() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      subject,
      message,
    }: {
      id: string;
      subject: string;
      message: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSupportTicket(id, subject, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supportTickets'] });
    },
  });
}
