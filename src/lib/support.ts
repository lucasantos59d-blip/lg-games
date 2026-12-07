import { supabase } from './supabase';
import type { SupportReply, SupportTicket, TicketCategory, TicketStatus } from './types';

function generateTicketNumber(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SUP-${rand}`;
}

export async function createTicket(input: {
  name: string;
  email: string;
  category: TicketCategory;
  subject: string;
  message: string;
  orderNumber?: string;
}): Promise<SupportTicket> {
  const { data, error } = await supabase
    .from('support_tickets')
    .insert({
      ticket_number: generateTicketNumber(),
      requester_name: input.name,
      requester_email: input.email,
      category: input.category,
      subject: input.subject,
      message: input.message,
      order_number: input.orderNumber ?? '',
    })
    .select()
    .single();
  if (error) throw error;
  return data as SupportTicket;
}

export async function fetchTicketsByEmail(email: string): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*')
    .eq('requester_email', email)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as SupportTicket[];
}

export async function fetchRepliesByTicket(ticketId: string): Promise<SupportReply[]> {
  const { data, error } = await supabase
    .from('support_replies')
    .select('*')
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as SupportReply[];
}

export async function addReply(
  ticketId: string,
  authorRole: 'user' | 'support',
  authorName: string,
  message: string,
): Promise<void> {
  const { error } = await supabase.from('support_replies').insert({
    ticket_id: ticketId,
    author_role: authorRole,
    author_name: authorName,
    message,
  });
  if (error) throw error;
}

// Painel de suporte
export async function supportListAllTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as SupportTicket[];
}

export async function supportUpdateTicketStatus(
  id: string,
  status: TicketStatus,
): Promise<void> {
  const { error } = await supabase
    .from('support_tickets')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}
