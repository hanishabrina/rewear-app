export type TransactionType = 'Jual' | 'Tukar' | 'Donasi';

export type ProductAvailability = 'available' | 'reserved' | 'completed';

export type RequestStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number };
  txType: TransactionType;
  condition: string;
  size: string;
  location: string;
  seller: string;
  era?: string;
  isUserCreated?: boolean;
  availability?: ProductAvailability;
}

export interface NewProductPayload {
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export interface OrderItem {
  id: string;
  productTitle: string;
  seller: string;
  total: number;
  status: 'Menunggu Pembayaran' | 'Diproses' | 'Dikirim' | 'Selesai';
  image: string;
  paymentMethod: string;
  buyer?: string;
}

export interface ExchangeRequest {
  id: string;
  product_id: number;
  requester_id: string;
  owner_id: string;
  offered_product_id: number;
  message: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  productTitle: string;
  productImage: string;
  productLocation: string;
  offeredProductTitle: string;
  offeredProductImage: string;
  requesterName: string;
  ownerName: string;
}

export interface DonationRequest {
  id: string;
  product_id: number;
  requester_id: string;
  owner_id: string;
  recipient_name: string;
  delivery_note?: string;
  message: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  productTitle: string;
  productImage: string;
  productLocation: string;
  requesterName: string;
  ownerName: string;
}