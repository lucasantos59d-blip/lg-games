import { supabase } from './supabase';
import type { Customer, Order, OrderItem, OrderStatus, Product, StockMovement } from './types';
import { formatBRL } from './types';

// Products (admin: all, including inactive)
export async function adminListProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export interface ProductInput {
  name: string;
  description: string;
  image_url: string;
  platform: 'pc' | 'ps5' | 'xbox';
  edition: string;
  price: number;
  discount: number;
  stock: number;
  is_featured: boolean;
  is_best_seller: boolean;
  is_on_offer: boolean;
  is_active: boolean;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function adminCreateProduct(input: ProductInput): Promise<Product> {
  const slug = `${slugify(input.name)}-${Date.now().toString(36)}`;
  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, slug })
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function adminUpdateProduct(id: string, input: Partial<ProductInput>): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

// Orders
export async function adminListOrders(): Promise<(Order & { items?: OrderItem[] })[]> {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  const { data: items, error: itemsErr } = await supabase
    .from('order_items')
    .select('*');
  if (itemsErr) throw itemsErr;
  const byOrder = new Map<string, OrderItem[]>();
  for (const it of (items ?? []) as OrderItem[]) {
    const list = byOrder.get(it.order_id) ?? [];
    list.push(it);
    byOrder.set(it.order_id, list);
  }
  return ((orders ?? []) as Order[]).map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] }));
}

export async function adminUpdateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const patch: Partial<Order> = { status };
  if (status === 'paid') patch.paid_at = new Date().toISOString();
  const { error } = await supabase.from('orders').update(patch).eq('id', id);
  if (error) throw error;
}

// Customers
export async function adminListCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('total_spent', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Customer[];
}

export async function adminDeleteCustomer(id: string): Promise<void> {
  const { error } = await supabase.from('customers').delete().eq('id', id);
  if (error) throw error;
}

// Stock
export async function adminListStockMovements(): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as StockMovement[];
}

export async function adminAdjustStock(productId: string, change: number, reason: string): Promise<void> {
  const { data: product } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .maybeSingle();
  if (!product) throw new Error('Produto não encontrado');
  if (product.stock !== -1) {
    const next = product.stock + change;
    if (next < 0) throw new Error('Estoque não pode ficar negativo');
    const { error: upErr } = await supabase
      .from('products')
      .update({ stock: next, updated_at: new Date().toISOString() })
      .eq('id', productId);
    if (upErr) throw upErr;
  }
  const { error } = await supabase
    .from('stock_movements')
    .insert({ product_id: productId, change, reason });
  if (error) throw error;
}

export interface DashboardStats {
  revenue: number;
  pendingCount: number;
  paidCount: number;
  canceledCount: number;
  orderCount: number;
  productCount: number;
  customerCount: number;
  lowStock: { id: string; name: string; stock: number }[];
}

export async function adminDashboardStats(): Promise<DashboardStats> {
  const [ordersRes, productsRes, customersRes] = await Promise.all([
    supabase.from('orders').select('status, total'),
    supabase.from('products').select('id, name, stock, is_active'),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
  ]);
  if (ordersRes.error) throw ordersRes.error;
  if (productsRes.error) throw productsRes.error;

  const orders = (ordersRes.data ?? []) as { status: string; total: number }[];
  const products = (productsRes.data ?? []) as { id: string; name: string; stock: number; is_active: boolean }[];

  const paid = orders.filter((o) => o.status === 'paid' || o.status === 'delivered');
  const revenue = paid.reduce((sum, o) => sum + Number(o.total), 0);

  return {
    revenue,
    pendingCount: orders.filter((o) => o.status === 'pending').length,
    paidCount: paid.length,
    canceledCount: orders.filter((o) => o.status === 'canceled').length,
    orderCount: orders.length,
    productCount: products.filter((p) => p.is_active).length,
    customerCount: customersRes.count ?? 0,
    lowStock: products
      .filter((p) => p.stock >= 0 && p.stock <= 5)
      .map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
  };
}

export { formatBRL };
