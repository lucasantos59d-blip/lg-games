import { supabase } from './supabase';
import type { Customer, Order, OrderItem, Product } from './types';
import { discountedPrice } from './types';

export async function fetchActiveProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export interface CheckoutPayload {
  name: string;
  email: string;
  phone: string;
  document: string;
  paymentMethod: 'pix' | 'credit_card';
  items: { product: Product; quantity: number }[];
}

function generateOrderNumber(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LG-${rand}`;
}

export async function createOrder(payload: CheckoutPayload): Promise<Order> {
  const total = payload.items.reduce(
    (sum, it) => sum + discountedPrice(it.product) * it.quantity,
    0,
  );

  // 1. upsert cliente por e-mail
  const { data: existing } = await supabase
    .from('customers')
    .select('id')
    .eq('email', payload.email)
    .maybeSingle();

  let customerId: string;
  if (existing?.id) {
    customerId = existing.id;
  } else {
    const { data: created, error: custErr } = await supabase
      .from('customers')
      .insert({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        document: payload.document,
      })
      .select('id')
      .single();
    if (custErr) throw custErr;
    customerId = created.id;
  }

  // 2. pedido
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      order_number: generateOrderNumber(),
      customer_id: customerId,
      customer_name: payload.name,
      customer_email: payload.email,
      customer_phone: payload.phone,
      total,
      status: 'pending',
      payment_method: payload.paymentMethod,
    })
    .select()
    .single();
  if (orderErr) throw orderErr;

  // 3. itens
  const items = payload.items.map((it) => ({
    order_id: order.id,
    product_id: it.product.id,
    product_name: it.product.name,
    unit_price: discountedPrice(it.product),
    quantity: it.quantity,
    subtotal: discountedPrice(it.product) * it.quantity,
  }));
  const { error: itemsErr } = await supabase.from('order_items').insert(items);
  if (itemsErr) throw itemsErr;

  return order as Order;
}

export async function fetchOrderWithItems(orderId: string) {
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();
  if (error) throw error;
  if (!order) return null;
  const { data: items, error: itemsErr } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);
  if (itemsErr) throw itemsErr;
  return { order: order as Order, items: (items ?? []) as OrderItem[] };
}

export type { Customer, Order, OrderItem, Product };
