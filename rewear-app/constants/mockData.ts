export interface Product {
  id: string;
  title: string;
  price: number;
  type: 'Jual' | 'Tukar' | 'Donasi';
  category: string;
  condition: string;
  size: string;
  location: string;
  seller: string;
  rating: string;
  image: string;
  description: string;
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Jaket Denim Vintage',
    price: 85000,
    type: 'Jual',
    category: 'Outwear',
    condition: 'Sangat Baik',
    size: 'M',
    location: 'Jakarta Selatan',
    seller: "Nadia's Closet",
    rating: '4.9 (28 ulasan)',
    image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80',
    description:
      'Jaket denim vintage dengan bahan tebal dan nyaman. Kondisi terawat, tanpa sobek atau noda. Semua kancing lengkap dan berfungsi baik.',
  },
  {
    id: '2',
    title: 'Kemeja Linen Cream',
    price: 0,
    type: 'Tukar',
    category: 'Atasan',
    condition: 'Seperti Baru',
    size: 'L',
    location: 'Bandung',
    seller: "Nadia's Closet",
    rating: '4.9 (28 ulasan)',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80',
    description:
      'Kemeja bahan linen adem warna cream. Terbuka untuk barter/tukar dengan atasan knitwear atau celana kulot ukuran L.',
  },
  {
    id: '3',
    title: 'Cardigan Rajut Olive',
    price: 0,
    type: 'Donasi',
    category: 'Outwear',
    condition: 'Sangat Baik',
    size: 'All Size',
    location: 'Banda Aceh',
    seller: 'Raka Pratama',
    rating: '4.8 (15 ulasan)',
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&q=80',
    description:
      'Cardigan rajut hangat warna olive. Disediakan gratis untuk donasi bagi yang membutuhkan.',
  },
  {
    id: '4',
    title: 'Kemeja Flanel Kotak',
    price: 65000,
    type: 'Jual',
    category: 'Atasan',
    condition: 'Baik',
    size: 'L',
    location: 'Yogyakarta',
    seller: 'Siti Aisyah',
    rating: '5.0 (12 ulasan)',
    image: 'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=500&q=80',
    description: 'Kemeja flanel motif kotak klasik, cocok untuk gaya kasual harian.',
  },
];

export const CHATS = [
  { id: '1', name: "Nadia's Closet", msg: 'Halo! Jaket denimnya masih ada kok. Mau langsung checkout?', time: '10:30', unread: 2 },
  { id: '2', name: 'Raka Pratama', msg: 'Kak kemeja linennya boleh nego jadi Rp60.000?', time: '09:15', unread: 0 },
  { id: '3', name: 'Siti Aisyah', msg: 'Terima kasih ya sudah diterima. Saya siap mengirim.', time: 'Kemarin', unread: 1 },
  { id: '4', name: 'Dinda Putri', msg: 'Boleh lihat foto detail bagian kerahnya kak?', time: 'Kemarin', unread: 0 },
];

export const ORDERS = [
  { id: 'RW-20261205-1024', title: 'Jaket Denim Vintage', seller: "Nadia's Closet", total: 100000, status: 'Menunggu Pembayaran', image: PRODUCTS[0].image },
  { id: 'RW-20261202-0911', title: 'Kemeja Linen Cream', seller: "Nadia's Closet", total: 80000, status: 'Diproses', image: PRODUCTS[1].image },
  { id: 'RW-20261128-0412', title: 'Kemeja Flanel Kotak', seller: 'Siti Aisyah', total: 70000, status: 'Selesai', image: PRODUCTS[3].image },
];