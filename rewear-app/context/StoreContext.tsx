import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ChatOverlay, { ChatThreadItem } from '../components/ChatOverlay';
import api from '../services/api';
import {
  DonationRequest,
  ExchangeRequest,
  NewProductPayload,
  OrderItem,
  Product,
  ProductAvailability,
  TransactionType,
} from '../types/rewear';
import { getApiErrorMessage } from '../utils/errorHelper';

export interface UserAccount {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  city: string;
}

interface FlashMessage {
  text: string;
  type: 'success' | 'error';
}

interface StoreContextType {
  currentUser: UserAccount | null;
  registeredUsers: UserAccount[];
  authReady: boolean;
  loginUser: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  registerUser: (data: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    city: string;
  }) => Promise<{ ok: boolean; message: string }>;
  logoutUser: () => Promise<void>;
  unreadChatCount: number;
  openChatWithProduct: (product: Product) => void;
  openChatWithCounterparty: (params: {
    counterpartyUsername: string;
    productId: number;
    productTitle: string;
    productPrice: number;
    productTxType: TransactionType;
    productImage: string;
    initialNote?: string;
  }) => void;
  openChatInbox: () => void;
  products: Product[];
  allProducts: Product[];
  categories: string[];
  orders: OrderItem[];
  exchangeRequests: ExchangeRequest[];
  donationRequests: DonationRequest[];
  pendingIncomingCount: number;
  savedIds: number[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
  flash: FlashMessage | null;
  editingProduct: Product | null;
  setFlash: (msg: FlashMessage | null) => void;
  showFlash: (text: string, type?: 'success' | 'error') => void;
  toggleSaved: (id: number) => void;
  fetchProducts: (category?: string, signal?: AbortSignal) => Promise<void>;
  createProduct: (data: {
    title: string;
    price: number;
    description: string;
    category: string;
    image?: string;
    txType: TransactionType;
    condition: string;
    size: string;
    location: string;
  }) => Promise<boolean>;
  updateProduct: (
    id: number,
    data: {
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
  ) => Promise<boolean>;
  deleteProduct: (id: number) => Promise<void>;
  startEditing: (item: Product | null) => void;
  addOrder: (product: Product, paymentMethod: string, shippingCost?: number) => OrderItem;
  updateOrderStatus: (id: string, status: OrderItem['status']) => void;
  submitExchangeRequest: (params: {
    targetProduct: Product;
    offeredProduct: Product;
    message: string;
  }) => Promise<{ ok: boolean; message: string }>;
  respondExchangeRequest: (
    requestId: string,
    decision: 'Accepted' | 'Rejected'
  ) => Promise<{ ok: boolean; message: string }>;
  cancelExchangeRequest: (requestId: string) => Promise<{ ok: boolean; message: string }>;
  completeExchangeRequest: (requestId: string) => Promise<{ ok: boolean; message: string }>;
  submitDonationRequest: (params: {
    targetProduct: Product;
    recipientName: string;
    message: string;
    deliveryNote?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  respondDonationRequest: (
    requestId: string,
    decision: 'Accepted' | 'Rejected'
  ) => Promise<{ ok: boolean; message: string }>;
  cancelDonationRequest: (requestId: string) => Promise<{ ok: boolean; message: string }>;
  completeDonationRequest: (requestId: string) => Promise<{ ok: boolean; message: string }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80';
const USERS_STORAGE_KEY = '@rewear_users_v1';
const SESSION_STORAGE_KEY = '@rewear_session_v1';
const CHATS_STORAGE_KEY = '@rewear_chats_v1';
const CUSTOM_PRODUCTS_KEY = '@rewear_custom_products_v1';
const DELETED_PRODUCTS_KEY = '@rewear_deleted_products_v1';
const PRODUCT_AVAILABILITY_KEY = '@rewear_product_availability_v1';
const EXCHANGES_STORAGE_KEY = '@rewear_exchanges_v1';
const DONATIONS_STORAGE_KEY = '@rewear_donations_v1';

const getSavedKey = (userId?: string) => `@rewear_saved_${userId || 'guest'}_v1`;
const getOrdersKey = (userId?: string) => `@rewear_orders_${userId || 'guest'}_v1`;

const DEFAULT_USERS: UserAccount[] = [
  {
    id: 'usr-default-1',
    fullName: 'M. Ihsan',
    username: '@ihsan.archive',
    email: 'ihsan@rewear.id',
    password: 'password123',
    city: 'Banda Aceh',
  },
];

const DEFAULT_ORDERS: OrderItem[] = [
  {
    id: 'RW-2026-8841',
    productTitle: 'Jaket Denim Selvedge 90s',
    seller: '@nadia.wardrobe',
    total: 135000,
    status: 'Diproses',
    image: DEFAULT_IMAGE,
    paymentMethod: 'QRIS Instan',
  },
];

const DEFAULT_CHATS: ChatThreadItem[] = [
  {
    id: 'chat-default-1',
    seller: '@nadia.wardrobe',
    productId: 1,
    productTitle: 'Fjallraven - Foldsack No. 1 Backpack',
    productPrice: 165000,
    productTxType: 'Jual',
    productImage: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
    unread: true,
    messages: [
      {
        id: 'm-1',
        sender: 'seller',
        text: 'Halo! Silakan tanya detail bahan, ukuran, atau kondisi pakaian ya kak.',
        time: '09:40',
      },
    ],
  },
];

const getCurrentTimeLabel = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const getIsoNow = () => new Date().toISOString();

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [registeredUsers, setRegisteredUsers] = useState<UserAccount[]>(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);

  const [chatThreads, setChatThreads] = useState<ChatThreadItem[]>(DEFAULT_CHATS);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);

  const [apiSampleProducts, setApiSampleProducts] = useState<Product[]>([]);
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [deletedProductIds, setDeletedProductIds] = useState<number[]>([]);
  const [availabilityMap, setAvailabilityMap] = useState<Record<number, ProductAvailability>>({});
  const [activeCategory, setActiveCategory] = useState<string>('Semua');

  const [exchangeRequests, setExchangeRequests] = useState<ExchangeRequest[]>([]);
  const [donationRequests, setDonationRequests] = useState<DonationRequest[]>([]);

  const [categories, setCategories] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([1, 2]);
  const [orders, setOrders] = useState<OrderItem[]>(DEFAULT_ORDERS);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<FlashMessage | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const initStorage = async () => {
      try {
        const [
          storedUsersRaw,
          storedSessionRaw,
          storedChatsRaw,
          storedCustomProdsRaw,
          storedDeletedIdsRaw,
          storedAvailabilityRaw,
          storedExchangesRaw,
          storedDonationsRaw,
        ] = await Promise.all([
          AsyncStorage.getItem(USERS_STORAGE_KEY),
          AsyncStorage.getItem(SESSION_STORAGE_KEY),
          AsyncStorage.getItem(CHATS_STORAGE_KEY),
          AsyncStorage.getItem(CUSTOM_PRODUCTS_KEY),
          AsyncStorage.getItem(DELETED_PRODUCTS_KEY),
          AsyncStorage.getItem(PRODUCT_AVAILABILITY_KEY),
          AsyncStorage.getItem(EXCHANGES_STORAGE_KEY),
          AsyncStorage.getItem(DONATIONS_STORAGE_KEY),
        ]);

        if (storedUsersRaw) {
          const parsedUsers: UserAccount[] = JSON.parse(storedUsersRaw);
          if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
            setRegisteredUsers(parsedUsers);
          }
        } else {
          await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
        }

        if (storedSessionRaw) {
          const parsedSession: UserAccount = JSON.parse(storedSessionRaw);
          if (parsedSession?.email) setCurrentUser(parsedSession);
        }

        if (storedChatsRaw) {
          const parsedChats: ChatThreadItem[] = JSON.parse(storedChatsRaw);
          if (Array.isArray(parsedChats) && parsedChats.length > 0) {
            setChatThreads(parsedChats);
          }
        }

        if (storedCustomProdsRaw) {
          const parsedCustom: Product[] = JSON.parse(storedCustomProdsRaw);
          if (Array.isArray(parsedCustom)) setCustomProducts(parsedCustom);
        }

        if (storedDeletedIdsRaw) {
          const parsedDeleted: number[] = JSON.parse(storedDeletedIdsRaw);
          if (Array.isArray(parsedDeleted)) setDeletedProductIds(parsedDeleted);
        }

        if (storedAvailabilityRaw) {
          const parsedAvail: Record<number, ProductAvailability> = JSON.parse(storedAvailabilityRaw);
          if (parsedAvail && typeof parsedAvail === 'object') setAvailabilityMap(parsedAvail);
        }

        if (storedExchangesRaw) {
          const parsedExchanges: ExchangeRequest[] = JSON.parse(storedExchangesRaw);
          if (Array.isArray(parsedExchanges)) setExchangeRequests(parsedExchanges);
        }

        if (storedDonationsRaw) {
          const parsedDonations: DonationRequest[] = JSON.parse(storedDonationsRaw);
          if (Array.isArray(parsedDonations)) setDonationRequests(parsedDonations);
        }
      } catch {
      } finally {
        setAuthReady(true);
      }
    };

    initStorage();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const loadUserPersonalData = async () => {
      try {
        const [savedRaw, ordersRaw] = await Promise.all([
          AsyncStorage.getItem(getSavedKey(currentUser?.id)),
          AsyncStorage.getItem(getOrdersKey(currentUser?.id)),
        ]);
        setSavedIds(savedRaw ? JSON.parse(savedRaw) : [1, 2]);
        setOrders(ordersRaw ? JSON.parse(ordersRaw) : DEFAULT_ORDERS);
      } catch {
        setSavedIds([1, 2]);
        setOrders(DEFAULT_ORDERS);
      }
    };
    loadUserPersonalData();
  }, [authReady, currentUser?.id]);

  const allProducts = useMemo(() => {
    const customMap = new Map<number, Product>();
    customProducts.forEach((item) => customMap.set(item.id, item));

    const mergedCustom = customProducts
      .filter((item) => !deletedProductIds.includes(item.id))
      .map((item) => ({
        ...item,
        availability: availabilityMap[item.id] || item.availability || 'available',
      }));

    const mergedApi = apiSampleProducts
      .filter((item) => !deletedProductIds.includes(item.id) && !customMap.has(item.id))
      .map((item) => ({
        ...item,
        availability: availabilityMap[item.id] || item.availability || 'available',
      }));

    return [...mergedCustom, ...mergedApi];
  }, [apiSampleProducts, customProducts, deletedProductIds, availabilityMap]);

  const products = useMemo(() => {
    return allProducts.filter(
      (item) =>
        item.availability !== 'completed' &&
        (activeCategory === 'Semua' || item.category === activeCategory)
    );
  }, [allProducts, activeCategory]);

  const persistCustomProducts = async (nextProducts: Product[]) => {
    await AsyncStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(nextProducts));
  };

  const persistDeletedIds = async (nextDeleted: number[]) => {
    try {
      await AsyncStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(nextDeleted));
    } catch {}
  };

  const updateProductAvailability = async (updates: Record<number, ProductAvailability>) => {
    const nextMap = { ...availabilityMap, ...updates };
    setAvailabilityMap(nextMap);
    try {
      await AsyncStorage.setItem(PRODUCT_AVAILABILITY_KEY, JSON.stringify(nextMap));
    } catch {}
  };

  const persistExchanges = async (nextList: ExchangeRequest[]) => {
    setExchangeRequests(nextList);
    try {
      await AsyncStorage.setItem(EXCHANGES_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
  };

  const persistDonations = async (nextList: DonationRequest[]) => {
    setDonationRequests(nextList);
    try {
      await AsyncStorage.setItem(DONATIONS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
  };

  const persistChats = async (nextThreads: ChatThreadItem[]) => {
    try {
      await AsyncStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(nextThreads));
    } catch {}
  };

  const openChatWithCounterparty = (params: {
    counterpartyUsername: string;
    productId: number;
    productTitle: string;
    productPrice: number;
    productTxType: TransactionType;
    productImage: string;
    initialNote?: string;
  }) => {
    const existing = chatThreads.find(
      (t) => t.seller === params.counterpartyUsername && t.productId === params.productId
    );

    if (existing) {
      const updated = chatThreads.map((t) =>
        t.id === existing.id ? { ...t, unread: false } : t
      );
      setChatThreads(updated);
      setActiveChatId(existing.id);
      setChatOpen(true);
      persistChats(updated);
      return;
    }

    const introText =
      params.initialNote ||
      `Halo ${params.counterpartyUsername}! Mari diskusikan detail dan lokasi penyerahan untuk "${params.productTitle}".`;

    const newThread: ChatThreadItem = {
      id: `chat-${Date.now()}`,
      seller: params.counterpartyUsername,
      productId: params.productId,
      productTitle: params.productTitle,
      productPrice: params.productPrice,
      productTxType: params.productTxType,
      productImage: params.productImage,
      unread: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'seller',
          text: introText,
          time: getCurrentTimeLabel(),
        },
      ],
    };

    const updated = [newThread, ...chatThreads];
    setChatThreads(updated);
    setActiveChatId(newThread.id);
    setChatOpen(true);
    persistChats(updated);
  };

  const openChatWithProduct = (product: Product) => {
    openChatWithCounterparty({
      counterpartyUsername: product.seller,
      productId: product.id,
      productTitle: product.title,
      productPrice: product.price,
      productTxType: product.txType,
      productImage: product.image,
      initialNote: `Halo! Saya pemilik etalase ${product.seller}. Ada yang ingin ditanyakan mengenai "${product.title}"?`,
    });
  };

  const openChatInbox = () => {
    setChatOpen(true);
  };

  const selectChatThread = (id: string) => {
    setActiveChatId(id);
    const updated = chatThreads.map((t) => (t.id === id ? { ...t, unread: false } : t));
    setChatThreads(updated);
    persistChats(updated);
  };

  const sendChatMessage = (threadId: string, text: string) => {
    const timeNow = getCurrentTimeLabel();
    const buyerMsg = {
      id: `msg-${Date.now()}`,
      sender: 'buyer' as const,
      text,
      time: timeNow,
    };

    const withBuyerMsg = chatThreads.map((t) =>
      t.id === threadId
        ? { ...t, unread: false, messages: [...t.messages, buyerMsg] }
        : t
    );
    setChatThreads(withBuyerMsg);
    persistChats(withBuyerMsg);

    // Simulasi balasan otomatis lokal (belum terhubung ke server PHP/WebSocket)
    setTypingThreadId(threadId);
    setTimeout(() => {
      const lower = text.toLowerCase();
      let replyText =
        'Baik kak, siap! Kita bisa atur titik temu atau pengiriman sesuai kesepakatan ya.';
      if (lower.includes('nego')) {
        replyText = 'Boleh kak, silakan ajukan penawaran tipisnya ya. Kondisi bahan masih sangat bagus.';
      } else if (lower.includes('ukuran') || lower.includes('ld')) {
        replyText = 'Untuk detail ukurannya cutting standar lokal ya kak, jahitan rapi dan nyaman dipakai harian.';
      } else if (lower.includes('tukar') || lower.includes('barter')) {
        replyText = 'Siap kak, pengajuan tukarnya bisa langsung kita koordinasikan untuk lokasi penyerahannya.';
      } else if (lower.includes('donasi') || lower.includes('ambil') || lower.includes('lokasi')) {
        replyText = 'Lokasi penyerahan sesuai yang tertera di detail pakaian ya kak, kabari saja jadwalnya.';
      }

      const sellerReply = {
        id: `msg-rep-${Date.now()}`,
        sender: 'seller' as const,
        text: replyText,
        time: getCurrentTimeLabel(),
      };

      setChatThreads((prev) => {
        const next = prev.map((t) =>
          t.id === threadId ? { ...t, messages: [...t.messages, sellerReply] } : t
        );
        persistChats(next);
        return next;
      });
      setTypingThreadId((curr) => (curr === threadId ? null : curr));
    }, 1100);
  };

  const unreadChatCount = chatThreads.filter((t) => t.unread).length;

  const pendingIncomingCount = useMemo(() => {
    if (!currentUser) return 0;
    const uname = currentUser.username;
    const pendingEx = exchangeRequests.filter(
      (r) => r.owner_id === uname && r.status === 'Pending'
    ).length;
    const pendingDon = donationRequests.filter(
      (r) => r.owner_id === uname && r.status === 'Pending'
    ).length;
    return pendingEx + pendingDon;
  }, [currentUser, exchangeRequests, donationRequests]);

  const showFlash = (text: string, type: 'success' | 'error' = 'success') => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlash({ text, type });
    flashTimer.current = setTimeout(() => setFlash(null), 3800);
  };

  const loginUser = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const matched = registeredUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );

    if (!matched) {
      return { ok: false, message: 'Email atau kata sandi tidak sesuai.' };
    }

    setCurrentUser(matched);
    try {
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matched));
    } catch {}
    showFlash(`Selamat datang kembali, ${matched.fullName}!`);
    return { ok: true, message: 'Login berhasil.' };
  };

  const registerUser = async (data: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    city: string;
  }) => {
    const cleanEmail = data.email.trim().toLowerCase();
    const rawUser = data.username.trim().replace(/^@+/, '').toLowerCase();
    const formattedUsername = `@${rawUser || 'member.rewear'}`;

    const emailTaken = registeredUsers.some((u) => u.email.toLowerCase() === cleanEmail);
    if (emailTaken) {
      return { ok: false, message: 'Email ini sudah terdaftar. Silakan masuk.' };
    }

    const usernameTaken = registeredUsers.some((u) => u.username.toLowerCase() === formattedUsername);
    if (usernameTaken) {
      return { ok: false, message: 'Username sudah digunakan akun lain.' };
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: data.fullName.trim(),
      username: formattedUsername,
      email: cleanEmail,
      password: data.password,
      city: data.city.trim() || 'Banda Aceh',
    };

    const updatedList = [newUser, ...registeredUsers];
    setRegisteredUsers(updatedList);
    setCurrentUser(newUser);

    try {
      await Promise.all([
        AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedList)),
        AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newUser)),
      ]);
    } catch {}

    showFlash(`Akun ${newUser.username} berhasil dibuat!`);
    return { ok: true, message: 'Registrasi berhasil.' };
  };

  const logoutUser = async () => {
    setCurrentUser(null);
    setEditingProduct(null);
    setChatOpen(false);
    try {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
  };

  const toggleSaved = (id: number) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showFlash(exists ? 'Dihapus dari daftar simpan.' : 'Disimpan ke lemari favorit.');
      AsyncStorage.setItem(getSavedKey(currentUser?.id), JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const mapApiToRewear = (item: any, idx: number): Product => {
    const txModes: TransactionType[] = ['Jual', 'Jual', 'Tukar', 'Donasi'];
    const txType = txModes[idx % txModes.length];
    const conditions = ['Seperti Baru', 'Sangat Baik', 'Terawat Baik'];
    const sizes = ['S', 'M', 'L', 'XL', 'All Size'];
    const locations = ['Banda Aceh', 'Jakarta Selatan', 'Bandung', 'Yogyakarta', 'Surabaya'];
    const eras = ['90s Vintage', 'Daily Minimal', 'Archive Cut', 'Workwear', 'Casual Fit'];
    const sellers = ['@nadia.wardrobe', '@raka.archive', '@tari.curated', '@dimas.thrift', '@sari.closet'];

    return {
      id: item.id,
      title: item.title,
      price: txType === 'Jual' ? Math.max(45000, Math.round(item.price * 1500)) : 0,
      description: item.description,
      category: item.category,
      image: item.image,
      rating: item.rating || { rate: 4.9, count: 24 },
      txType,
      condition: conditions[idx % conditions.length],
      size: sizes[idx % sizes.length],
      location: locations[idx % locations.length],
      seller: sellers[idx % sellers.length],
      era: eras[idx % eras.length],
      isUserCreated: false,
      availability: 'available',
    };
  };

  const fetchProducts = async (category?: string, signal?: AbortSignal) => {
    const targetCategory = category || 'Semua';
    setActiveCategory(targetCategory);
    setLoading(true);
    setError(null);
    try {
      if (targetCategory === 'Semua') {
        const [menRes, womenRes, catRes] = await Promise.all([
          api.get<any[]>(`/products/category/${encodeURIComponent("men's clothing")}`, { signal }),
          api.get<any[]>(`/products/category/${encodeURIComponent("women's clothing")}`, { signal }),
          categories.length === 0 ? api.get<string[]>('/products/categories', { signal }) : Promise.resolve(null),
        ]);

        const apparelItems = [...menRes.data, ...womenRes.data];
        setApiSampleProducts(apparelItems.map(mapApiToRewear));

        if (catRes) {
          const clothingCategories = catRes.data.filter((c) => c.includes('clothing'));
          setCategories(['Semua', ...clothingCategories]);
        }
      } else {
        const prodRes = await api.get<any[]>(`/products/category/${encodeURIComponent(targetCategory)}`, { signal });
        setApiSampleProducts(prodRes.data.map(mapApiToRewear));
      }
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg) {
        setError(msg);
        showFlash(msg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts('Semua', controller.signal);
    return () => {
      controller.abort();
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  const createProduct: StoreContextType['createProduct'] = async (data) => {
    setSubmitting(true);
    try {
      const chosenImage = data.image?.trim() || DEFAULT_IMAGE;
      const safeApiImage = chosenImage.startsWith('data:') ? DEFAULT_IMAGE : chosenImage;

      const apiPayload: NewProductPayload = {
        title: data.title,
        price: data.txType === 'Jual' ? data.price : 0,
        description: data.description,
        category: data.category,
        image: safeApiImage,
      };

      // Kirim ke endpoint REST API contoh tanpa mengirim string base64 besar
      try {
        await api.post<{ id: number }>('/products', apiPayload);
      } catch {
        // Tetap lanjut simpan ke penyimpanan lokal jika server contoh sedang lambat/offline
      }

      const uniqueId = Date.now();
      const created: Product = {
        title: data.title,
        price: data.txType === 'Jual' ? data.price : 0,
        description: data.description,
        category: data.category,
        image: chosenImage,
        id: uniqueId,
        txType: data.txType,
        condition: data.condition,
        size: data.size,
        location: data.location,
        seller: currentUser?.username || '@ihsan.archive',
        era: 'Kurasi Baru',
        rating: { rate: 5.0, count: 1 },
        isUserCreated: true,
        availability: 'available',
      };

      const nextCustom = [created, ...customProducts];
      await persistCustomProducts(nextCustom);
      setCustomProducts(nextCustom);

      showFlash('Koleksi pakaian baru berhasil diterbitkan ke katalog!');
      return true;
    } catch {
      showFlash(
        'Gagal menyimpan ke memori browser (ukuran foto terlalu besar). Gunakan foto lain atau Tautan URL.',
        'error'
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const updateProduct: StoreContextType['updateProduct'] = async (id, data) => {
    const activeUsername = currentUser?.username || '@ihsan.archive';
    const existing = allProducts.find((p) => p.id === id);

    if (existing && existing.seller !== activeUsername) {
      showFlash('Akses ditolak: Anda hanya dapat mengubah pakaian milik akun Anda.', 'error');
      return false;
    }

    setSubmitting(true);
    try {
      const chosenImage = data.image?.trim() || existing?.image || DEFAULT_IMAGE;
      const safeApiImage = chosenImage.startsWith('data:') ? DEFAULT_IMAGE : chosenImage;

      const apiPayload: NewProductPayload = {
        title: data.title,
        price: data.txType === 'Jual' ? data.price : 0,
        description: data.description,
        category: data.category,
        image: safeApiImage,
      };

      try {
        await api.put(`/products/${id}`, apiPayload);
      } catch {}

      const updatedItem: Product = {
        ...(existing || {
          id,
          seller: activeUsername,
          era: 'Kurasi Baru',
          rating: { rate: 5.0, count: 1 },
          availability: 'available',
        }),
        title: data.title,
        price: data.txType === 'Jual' ? data.price : 0,
        description: data.description,
        category: data.category,
        image: chosenImage,
        id,
        txType: data.txType,
        condition: data.condition,
        size: data.size,
        location: data.location,
        isUserCreated: true,
      };

      const existsInCustom = customProducts.some((item) => item.id === id);
      const nextCustom = existsInCustom
        ? customProducts.map((item) => (item.id === id ? updatedItem : item))
        : [updatedItem, ...customProducts];

      await persistCustomProducts(nextCustom);
      setCustomProducts(nextCustom);

      setEditingProduct(null);
      showFlash(`Perubahan pada "${updatedItem.title}" berhasil disimpan!`);
      return true;
    } catch {
      showFlash('Gagal menyimpan perubahan produk. Coba ganti foto dengan ukuran lebih kecil.', 'error');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProduct = async (id: number) => {
    const activeUsername = currentUser?.username || '@ihsan.archive';
    const existing = allProducts.find((p) => p.id === id);

    if (existing && existing.seller !== activeUsername) {
      showFlash('Akses ditolak: Anda hanya dapat menghapus pakaian milik akun Anda.', 'error');
      return;
    }

    try {
      try {
        await api.delete(`/products/${id}`);
      } catch {}

      const nextCustom = customProducts.filter((item) => item.id !== id);
      const nextDeleted = deletedProductIds.includes(id)
        ? deletedProductIds
        : [...deletedProductIds, id];

      await Promise.all([
        persistCustomProducts(nextCustom),
        persistDeletedIds(nextDeleted),
      ]);
      setCustomProducts(nextCustom);
      setDeletedProductIds(nextDeleted);

      setSavedIds((prev) => {
        const nextSaved = prev.filter((sid) => sid !== id);
        AsyncStorage.setItem(getSavedKey(currentUser?.id), JSON.stringify(nextSaved)).catch(() => {});
        return nextSaved;
      });

      if (editingProduct?.id === id) setEditingProduct(null);
      showFlash(`Item #${id} berhasil dihapus dari etalase.`);
    } catch {
      showFlash('Gagal menghapus item.', 'error');
    }
  };

  const addOrder = (product: Product, paymentMethod: string, shippingCost = 15000): OrderItem => {
    const newOrder: OrderItem = {
      id: `RW-${Math.floor(1000 + Math.random() * 9000)}`,
      productTitle: product.title,
      seller: product.seller,
      total: product.price + shippingCost,
      status: 'Menunggu Pembayaran',
      image: product.image,
      paymentMethod,
      buyer: currentUser?.username || '@ihsan.archive',
    };
    setOrders((prev) => {
      const next = [newOrder, ...prev];
      AsyncStorage.setItem(getOrdersKey(currentUser?.id), JSON.stringify(next)).catch(() => {});
      return next;
    });
    return newOrder;
  };

  const updateOrderStatus = (id: string, status: OrderItem['status']) => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
      AsyncStorage.setItem(getOrdersKey(currentUser?.id), JSON.stringify(next)).catch(() => {});
      return next;
    });
    showFlash(`Status pesanan ${id} diperbarui menjadi ${status}.`);
  };

  // ==========================================
  // LOGIKA TRANSAKSI TUKAR PAKAIAN (BARTER)
  // ==========================================

  const submitExchangeRequest: StoreContextType['submitExchangeRequest'] = async ({
    targetProduct,
    offeredProduct,
    message,
  }) => {
    if (!currentUser) {
      return { ok: false, message: 'Silakan masuk terlebih dahulu untuk mengajukan tukar.' };
    }
    if (targetProduct.txType !== 'Tukar') {
      return { ok: false, message: 'Pakaian ini tidak tersedia untuk transaksi tukar.' };
    }
    if (targetProduct.seller === currentUser.username) {
      return { ok: false, message: 'Anda tidak dapat mengajukan tukar ke pakaian milik Anda sendiri.' };
    }
    if (offeredProduct.seller !== currentUser.username) {
      return { ok: false, message: 'Anda hanya dapat menawarkan pakaian dari etalase Anda sendiri.' };
    }
    if ((targetProduct.availability || 'available') !== 'available') {
      return { ok: false, message: 'Pakaian tujuan sedang dalam proses transaksi lain.' };
    }
    if ((offeredProduct.availability || 'available') !== 'available') {
      return { ok: false, message: 'Pakaian yang Anda tawarkan sedang terlibat transaksi aktif.' };
    }

    const duplicatePending = exchangeRequests.some(
      (r) =>
        r.requester_id === currentUser.username &&
        r.product_id === targetProduct.id &&
        r.offered_product_id === offeredProduct.id &&
        (r.status === 'Pending' || r.status === 'Accepted')
    );
    if (duplicatePending) {
      return { ok: false, message: 'Anda sudah memiliki pengajuan aktif untuk kombinasi pakaian ini.' };
    }

    const now = getIsoNow();
    const newReq: ExchangeRequest = {
      id: `EX-${Math.floor(10000 + Math.random() * 90000)}`,
      product_id: targetProduct.id,
      requester_id: currentUser.username,
      owner_id: targetProduct.seller,
      offered_product_id: offeredProduct.id,
      message: message.trim() || `Halo ${targetProduct.seller}, saya ingin menukar dengan ${offeredProduct.title}.`,
      status: 'Pending',
      created_at: now,
      updated_at: now,
      productTitle: targetProduct.title,
      productImage: targetProduct.image,
      productLocation: targetProduct.location,
      offeredProductTitle: offeredProduct.title,
      offeredProductImage: offeredProduct.image,
      requesterName: currentUser.fullName,
      ownerName: targetProduct.seller,
    };

    await persistExchanges([newReq, ...exchangeRequests]);
    showFlash('Pengajuan tukar pakaian berhasil dikirim (Menunggu Persetujuan).');
    return { ok: true, message: 'Pengajuan tukar berhasil dikirim.' };
  };

  const respondExchangeRequest: StoreContextType['respondExchangeRequest'] = async (
    requestId,
    decision
  ) => {
    const req = exchangeRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data pengajuan tukar tidak ditemukan.' };
    if (!currentUser || req.owner_id !== currentUser.username) {
      return { ok: false, message: 'Hanya pemilik pakaian yang dapat merespons pengajuan ini.' };
    }
    if (req.status !== 'Pending') {
      return { ok: false, message: 'Pengajuan ini sudah diproses sebelumnya.' };
    }

    const now = getIsoNow();

    if (decision === 'Accepted') {
      const targetAvail = availabilityMap[req.product_id] || 'available';
      const offeredAvail = availabilityMap[req.offered_product_id] || 'available';
      if (targetAvail !== 'available' || offeredAvail !== 'available') {
        return {
          ok: false,
          message: 'Salah satu pakaian sudah terkunci dalam transaksi lain yang disetujui.',
        };
      }

      await updateProductAvailability({
        [req.product_id]: 'reserved',
        [req.offered_product_id]: 'reserved',
      });

      const nextList = exchangeRequests.map((item) => {
        if (item.id === requestId) {
          return { ...item, status: 'Accepted' as const, updated_at: now };
        }
        if (
          item.status === 'Pending' &&
          (item.product_id === req.product_id ||
            item.offered_product_id === req.offered_product_id ||
            item.product_id === req.offered_product_id ||
            item.offered_product_id === req.product_id)
        ) {
          return { ...item, status: 'Rejected' as const, updated_at: now };
        }
        return item;
      });

      await persistExchanges(nextList);
      showFlash(`Pengajuan tukar ${req.id} diterima! Kedua pakaian kini berstatus dalam proses.`);
      return { ok: true, message: 'Pengajuan tukar diterima.' };
    }

    const nextList = exchangeRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Rejected' as const, updated_at: now } : item
    );
    await persistExchanges(nextList);
    showFlash(`Pengajuan tukar ${req.id} ditolak.`);
    return { ok: true, message: 'Pengajuan tukar ditolak.' };
  };

  const cancelExchangeRequest: StoreContextType['cancelExchangeRequest'] = async (requestId) => {
    const req = exchangeRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data pengajuan tidak ditemukan.' };
    if (req.status === 'Completed' || req.status === 'Rejected' || req.status === 'Cancelled') {
      return { ok: false, message: 'Pengajuan ini tidak dapat dibatalkan.' };
    }

    const now = getIsoNow();
    if (req.status === 'Accepted') {
      await updateProductAvailability({
        [req.product_id]: 'available',
        [req.offered_product_id]: 'available',
      });
    }

    const nextList = exchangeRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Cancelled' as const, updated_at: now } : item
    );
    await persistExchanges(nextList);
    showFlash(`Pengajuan tukar ${req.id} dibatalkan.`);
    return { ok: true, message: 'Pengajuan tukar dibatalkan.' };
  };

  const completeExchangeRequest: StoreContextType['completeExchangeRequest'] = async (requestId) => {
    const req = exchangeRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data pengajuan tidak ditemukan.' };
    if (req.status !== 'Accepted') {
      return { ok: false, message: 'Hanya transaksi yang sudah diterima yang dapat diselesaikan.' };
    }

    const now = getIsoNow();
    await updateProductAvailability({
      [req.product_id]: 'completed',
      [req.offered_product_id]: 'completed',
    });

    const nextList = exchangeRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Completed' as const, updated_at: now } : item
    );
    await persistExchanges(nextList);
    showFlash(`Pertukaran ${req.id} selesai! Kedua pakaian ditandai selesai.`);
    return { ok: true, message: 'Pertukaran pakaian selesai.' };
  };

  // ==========================================
  // LOGIKA TRANSAKSI DONASI PAKAIAN
  // ==========================================

  const submitDonationRequest: StoreContextType['submitDonationRequest'] = async ({
    targetProduct,
    recipientName,
    message,
    deliveryNote,
  }) => {
    if (!currentUser) {
      return { ok: false, message: 'Silakan masuk terlebih dahulu untuk mengajukan donasi.' };
    }
    if (targetProduct.txType !== 'Donasi') {
      return { ok: false, message: 'Pakaian ini tidak termasuk program donasi.' };
    }
    if (targetProduct.seller === currentUser.username) {
      return { ok: false, message: 'Anda tidak dapat mengajukan donasi untuk pakaian milik sendiri.' };
    }
    if ((targetProduct.availability || 'available') !== 'available') {
      return { ok: false, message: 'Pakaian donasi ini sedang diproses untuk penerima lain.' };
    }

    const duplicatePending = donationRequests.some(
      (r) =>
        r.requester_id === currentUser.username &&
        r.product_id === targetProduct.id &&
        (r.status === 'Pending' || r.status === 'Accepted')
    );
    if (duplicatePending) {
      return { ok: false, message: 'Anda sudah mengajukan permintaan donasi untuk pakaian ini.' };
    }

    const now = getIsoNow();
    const newReq: DonationRequest = {
      id: `DN-${Math.floor(10000 + Math.random() * 90000)}`,
      product_id: targetProduct.id,
      requester_id: currentUser.username,
      owner_id: targetProduct.seller,
      recipient_name: recipientName.trim() || currentUser.fullName,
      delivery_note: deliveryNote?.trim() || '',
      message: message.trim() || 'Saya membutuhkan pakaian ini dan siap mengatur pengambilan/pengiriman.',
      status: 'Pending',
      created_at: now,
      updated_at: now,
      productTitle: targetProduct.title,
      productImage: targetProduct.image,
      productLocation: targetProduct.location,
      requesterName: currentUser.fullName,
      ownerName: targetProduct.seller,
    };

    await persistDonations([newReq, ...donationRequests]);
    showFlash('Permintaan donasi berhasil dikirim (Menunggu Persetujuan).');
    return { ok: true, message: 'Permintaan donasi berhasil dikirim.' };
  };

  const respondDonationRequest: StoreContextType['respondDonationRequest'] = async (
    requestId,
    decision
  ) => {
    const req = donationRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data permintaan donasi tidak ditemukan.' };
    if (!currentUser || req.owner_id !== currentUser.username) {
      return { ok: false, message: 'Hanya pemberi donasi yang dapat merespons permintaan ini.' };
    }
    if (req.status !== 'Pending') {
      return { ok: false, message: 'Permintaan donasi ini sudah diproses sebelumnya.' };
    }

    const now = getIsoNow();

    if (decision === 'Accepted') {
      const targetAvail = availabilityMap[req.product_id] || 'available';
      if (targetAvail !== 'available') {
        return { ok: false, message: 'Pakaian donasi ini sudah disetujui untuk penerima lain.' };
      }

      await updateProductAvailability({ [req.product_id]: 'reserved' });

      const nextList = donationRequests.map((item) => {
        if (item.id === requestId) {
          return { ...item, status: 'Accepted' as const, updated_at: now };
        }
        if (item.status === 'Pending' && item.product_id === req.product_id) {
          return { ...item, status: 'Rejected' as const, updated_at: now };
        }
        return item;
      });

      await persistDonations(nextList);
      showFlash(`Permintaan donasi ${req.id} diterima! Pakaian dikunci untuk ${req.recipient_name}.`);
      return { ok: true, message: 'Permintaan donasi diterima.' };
    }

    const nextList = donationRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Rejected' as const, updated_at: now } : item
    );
    await persistDonations(nextList);
    showFlash(`Permintaan donasi ${req.id} ditolak.`);
    return { ok: true, message: 'Permintaan donasi ditolak.' };
  };

  const cancelDonationRequest: StoreContextType['cancelDonationRequest'] = async (requestId) => {
    const req = donationRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data permintaan tidak ditemukan.' };
    if (req.status === 'Completed' || req.status === 'Rejected' || req.status === 'Cancelled') {
      return { ok: false, message: 'Permintaan ini tidak dapat dibatalkan.' };
    }

    const now = getIsoNow();
    if (req.status === 'Accepted') {
      await updateProductAvailability({ [req.product_id]: 'available' });
    }

    const nextList = donationRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Cancelled' as const, updated_at: now } : item
    );
    await persistDonations(nextList);
    showFlash(`Permintaan donasi ${req.id} dibatalkan.`);
    return { ok: true, message: 'Permintaan donasi dibatalkan.' };
  };

  const completeDonationRequest: StoreContextType['completeDonationRequest'] = async (requestId) => {
    const req = donationRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Data permintaan tidak ditemukan.' };
    if (req.status !== 'Accepted') {
      return { ok: false, message: 'Hanya donasi yang sudah disetujui yang dapat diselesaikan.' };
    }

    const now = getIsoNow();
    await updateProductAvailability({ [req.product_id]: 'completed' });

    const nextList = donationRequests.map((item) =>
      item.id === requestId ? { ...item, status: 'Completed' as const, updated_at: now } : item
    );
    await persistDonations(nextList);
    showFlash(`Donasi ${req.id} selesai diserahkan! Pakaian otomatis dihapus dari katalog tersedia.`);
    return { ok: true, message: 'Donasi selesai diserahkan.' };
  };

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        registeredUsers,
        authReady,
        loginUser,
        registerUser,
        logoutUser,
        unreadChatCount,
        openChatWithProduct,
        openChatWithCounterparty,
        openChatInbox,
        products,
        allProducts,
        categories,
        orders,
        exchangeRequests,
        donationRequests,
        pendingIncomingCount,
        savedIds,
        loading,
        submitting,
        error,
        flash,
        editingProduct,
        setFlash,
        showFlash,
        toggleSaved,
        fetchProducts,
        createProduct,
        updateProduct,
        deleteProduct,
        startEditing: setEditingProduct,
        addOrder,
        updateOrderStatus,
        submitExchangeRequest,
        respondExchangeRequest,
        cancelExchangeRequest,
        completeExchangeRequest,
        submitDonationRequest,
        respondDonationRequest,
        cancelDonationRequest,
        completeDonationRequest,
      }}
    >
      {children}
      <ChatOverlay
        visible={chatOpen}
        threads={chatThreads}
        activeThreadId={activeChatId}
        typingThreadId={typingThreadId}
        onSelectThread={selectChatThread}
        onBackToList={() => setActiveChatId(null)}
        onClose={() => setChatOpen(false)}
        onSendMessage={sendChatMessage}
      />
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus berada di dalam StoreProvider');
  return ctx;
};