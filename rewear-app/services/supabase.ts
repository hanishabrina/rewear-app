import { createClient } from '@supabase/supabase-js';
import { Product, ProductAvailability, TransactionType } from '../types/rewear';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);


const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80';

const mapRowToProduct = (row: any): Product => ({
  id: Number(row.id),
  title: row.title || '',
  price: Number(row.price) || 0,
  description: row.description || '',
  category: row.category || "men's clothing",
  image: row.image || DEFAULT_IMAGE,
  rating: { rate: 4.9, count: 12 },
  txType: (row.tx_type as TransactionType) || 'Jual',
  condition: row.condition || 'Sangat Baik',
  size: row.size || 'L',
  location: row.location || 'Banda Aceh',
  seller: row.seller || '@ihsan.archive',
  era: row.era || '90s Vintage',
  isUserCreated: row.is_user_created ?? true,
  availability: (row.availability as ProductAvailability) || 'available',
});

export async function fetchProductsFromSupabase(category?: string): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (category && category !== 'Semua') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapRowToProduct);
}

export async function createProductInSupabase(input: {
  title: string;
  price: number;
  description: string;
  category: string;
  image?: string;
  txType: TransactionType;
  condition: string;
  size: string;
  location: string;
  seller: string;
}): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      title: input.title,
      price: input.txType === 'Jual' ? input.price : 0,
      description: input.description,
      category: input.category,
      image: input.image?.trim() || DEFAULT_IMAGE,
      tx_type: input.txType,
      condition: input.condition,
      size: input.size,
      location: input.location,
      seller: input.seller,
      era: 'Kurasi Baru',
      is_user_created: true,
      availability: 'available',
    })
    .select()
    .single();

  if (error) throw error;
  return mapRowToProduct(data);
}

export async function updateProductInSupabase(
  id: number,
  input: {
    title: string;
    price: number;
    description: string;
    category: string;
    image?: string;
    txType: TransactionType;
    condition: string;
    size: string;
    location: string;
  }
): Promise<Product | null> {
  const payload: Record<string, any> = {
    title: input.title,
    price: input.txType === 'Jual' ? input.price : 0,
    description: input.description,
    category: input.category,
    tx_type: input.txType,
    condition: input.condition,
    size: input.size,
    location: input.location,
  };
  if (input.image?.trim()) {
    payload.image = input.image.trim();
  }

  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data ? mapRowToProduct(data) : null;
}

export async function deleteProductFromSupabase(id: number): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}
