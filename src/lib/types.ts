export type Platform = 'pc' | 'ps5' | 'xbox';
export type OrderStatus = 'pending' | 'paid' | 'canceled' | 'delivered';
export type PaymentMethod = 'pix' | 'credit_card';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  platform: Platform;
  edition: string;
  license_type: string;
  price: number;
  discount: number;
  stock: number; // -1 = digital ilimitado
  is_featured: boolean;
  is_best_seller: boolean;
  is_on_offer: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  document: string;
  orders_count: number;
  total_spent: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_id: string;
  notes: string;
  created_at: string;
  paid_at: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface StockMovement {
  id: string;
  product_id: string;
  change: number;
  reason: string;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type TicketCategory = 'tecnico' | 'pagamentos' | 'conta' | 'jogos' | 'outros';
export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  requester_email: string;
  requester_name: string;
  category: TicketCategory;
  subject: string;
  message: string;
  order_number: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface SupportReply {
  id: string;
  ticket_id: string;
  author_role: 'user' | 'support';
  author_name: string;
  message: string;
  created_at: string;
}

export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  tecnico: 'Problemas técnicos',
  pagamentos: 'Pagamentos',
  conta: 'Acesso à conta',
  jogos: 'Jogos',
  outros: 'Outros',
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  open: 'Aberto',
  in_progress: 'Em andamento',
  resolved: 'Resolvido',
};

export const PLATFORM_LABEL: Record<Platform, string> = {
  pc: 'PC',
  ps5: 'PlayStation 5',
  xbox: 'Xbox',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  canceled: 'Cancelado',
  delivered: 'Entregue',
};

export function discountedPrice(p: Product): number {
  const final = p.price * (1 - p.discount / 100);
  return Math.round(final * 100) / 100;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
