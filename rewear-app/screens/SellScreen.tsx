import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { TransactionType } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;
const PREVIEW_IMG = 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80';

const compressWebImage = (dataUrl: string, maxWidth = 640, quality = 0.72): Promise<string> => {
  return new Promise((resolve) => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      resolve(dataUrl);
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / (img.width || maxWidth));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((img.width || maxWidth) * scale);
      canvas.height = Math.round((img.height || maxWidth) * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
};

export default function SellScreen({ navigation }: { navigation: any }) {
  const {
    createProduct,
    updateProduct,
    submitting,
    editingProduct,
    startEditing,
    flash,
    setFlash,
    showFlash,
    currentUser,
  } = useStore();
  const { isWide } = useResponsive();

  const [imageUri, setImageUri] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [txType, setTxType] = useState<TransactionType>('Jual');
  const [category, setCategory] = useState("women's clothing");
  const [condition, setCondition] = useState('Sangat Baik');
  const [size, setSize] = useState('M');
  const [location, setLocation] = useState(currentUser?.city || 'Banda Aceh');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (editingProduct) {
      if (currentUser && editingProduct.seller !== currentUser.username) {
        showFlash('Anda hanya dapat mengedit pakaian milik akun Anda sendiri.', 'error');
        startEditing(null);
        return;
      }
      setImageUri(editingProduct.image || '');
      setTitle(editingProduct.title);
      setPrice(String(editingProduct.price));
      setDescription(editingProduct.description);
      setTxType(editingProduct.txType);
      setCategory(editingProduct.category);
      setCondition(editingProduct.condition);
      setSize(editingProduct.size || 'M');
      setLocation(editingProduct.location);
      setFormError(null);
    }
  }, [editingProduct, currentUser]);

  const resetForm = () => {
    setImageUri('');
    setShowUrlInput(false);
    setTitle('');
    setPrice('');
    setDescription('');
    setTxType('Jual');
    setSize('M');
    setLocation(currentUser?.city || 'Banda Aceh');
    setFormError(null);
    startEditing(null);
  };

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      const msg = 'Izin akses galeri/file diperlukan untuk mengunggah foto.';
      setFormError(msg);
      showFlash(msg, 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.7,
      base64: Platform.OS === 'web',
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (Platform.OS === 'web' && asset.base64) {
        const mime = asset.mimeType || 'image/jpeg';
        const rawDataUrl = `data:${mime};base64,${asset.base64}`;
        const compressed = await compressWebImage(rawDataUrl);
        setImageUri(compressed);
      } else if (asset.uri) {
        setImageUri(asset.uri);
      }
      setFormError(null);
      showFlash('Foto pakaian berhasil dipilih!');
    }
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      const msg = 'Izin kamera diperlukan untuk mengambil foto pakaian.';
      setFormError(msg);
      showFlash(msg, 'error');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.75,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setImageUri(result.assets[0].uri);
      setFormError(null);
      showFlash('Foto pakaian berhasil diambil!');
    }
  };

  const cleanNumericPrice = Number(price.replace(/[^0-9]/g, ''));

  const handleSubmit = async () => {
    setFormError(null);

    if (!title.trim()) {
      const msg = 'Nama pakaian belum diisi. Silakan isi kolom Nama Pakaian terlebih dahulu.';
      setFormError(msg);
      showFlash(msg, 'error');
      return;
    }

    if (txType === 'Jual' && (isNaN(cleanNumericPrice) || cleanNumericPrice <= 0)) {
      const msg = 'Harga jual wajib diisi (contoh: 85000). Jika gratis/tukar, pilih mode Donasi atau Tukar.';
      setFormError(msg);
      showFlash(msg, 'error');
      return;
    }

    if (!description.trim()) {
      const msg = 'Deskripsi pakaian belum diisi. Tuliskan keterangan singkat bahan atau kondisi.';
      setFormError(msg);
      showFlash(msg, 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      price: txType === 'Jual' ? cleanNumericPrice : 0,
      description: description.trim(),
      category,
      image: imageUri.trim() || PREVIEW_IMG,
      txType,
      condition,
      size,
      location: location.trim() || currentUser?.city || 'Banda Aceh',
    };

    const ok = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await createProduct(payload);

    if (ok) {
      resetForm();
      try {
        navigation.navigate('Home', { screen: 'HomeList' });
      } catch {
        navigation.navigate('Home');
      }
    } else {
      setFormError('Gagal menerbitkan produk. Periksa koneksi atau ganti foto dengan ukuran lebih kecil.');
    }
  };

  const activePreviewImage = imageUri.trim() || PREVIEW_IMG;

  return (
    <SmoothView style={styles.container}>
      <Container style={{ flex: 1, minHeight: 0, paddingTop: Platform.OS === 'web' ? 0 : StatusBarInset }}>
        {isWide && <WebNavbar navigation={navigation} activeRoute="Sell" />}

        {flash && (
          <View
            style={[
              styles.floatingFlash,
              { top: isWide ? 82 : 12 },
              flash.type === 'error' ? styles.flashError : styles.flashSuccess,
            ]}
          >
            <Text
              style={[
                styles.flashText,
                { color: flash.type === 'error' ? Colors.errorText : Colors.successText },
              ]}
            >
              {flash.text}
            </Text>
            <TouchableOpacity onPress={() => setFlash(null)}>
              <Ionicons name="close" size={16} color={Colors.ink} />
            </TouchableOpacity>
          </View>
        )}

        <ScrollView
          style={Platform.OS === 'web' ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any) : { flex: 1 }}
          contentContainerStyle={{
            padding: isWide ? 28 : 16,
            paddingTop: isWide ? 90 : 16,
            paddingBottom: isWide ? 44 : 104,
          }}
          showsVerticalScrollIndicator={true}
        >
          <View style={[styles.formContainer, isWide && styles.webFormLayout]}>
            <View style={[styles.formCard, isWide && { flex: 1.4 }]}>
              <View style={styles.headerBlock}>
                <Text style={styles.pageTitle}>
                  {editingProduct ? `Edit Produk #${editingProduct.id}` : 'Unggah Pakaian'}
                </Text>
                <Text style={styles.pageSub}>
                  Dipublikasikan sebagai {currentUser?.username || '@ihsan.archive'} di katalog ReWear.
                </Text>
              </View>

              {editingProduct && (
                <View style={styles.editBanner}>
                  <Text style={styles.editBannerText}>Sedang mengedit item #{editingProduct.id}</Text>
                  <TouchableOpacity onPress={resetForm}>
                    <Text style={styles.cancelLink}>Batal Edit</Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.label}>Foto Pakaian (Opsional)</Text>
              <View style={styles.uploadBox}>
                {imageUri ? (
                  <View style={styles.uploadedRow}>
                    <Image source={{ uri: imageUri }} style={styles.uploadedThumb} resizeMode="cover" />
                    <View style={{ flex: 1, gap: 8 }}>
                      <Text style={styles.uploadedStatus}>Foto terpilih siap diterbitkan</Text>
                      <View style={styles.uploadBtnGroup}>
                        <TouchableOpacity style={styles.uploadBtnPrimary} onPress={handlePickImage}>
                          <Ionicons name="image-outline" size={15} color={Colors.surface} />
                          <Text style={styles.uploadBtnPrimaryText}>Ganti Foto</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.uploadBtnOutline} onPress={() => setImageUri('')}>
                          <Text style={styles.uploadBtnOutlineText}>Reset</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={styles.emptyUploadArea}>
                    <Ionicons name="cloud-upload-outline" size={28} color={Colors.primary} />
                    <Text style={styles.uploadHint}>Unggah foto pakaian jelas (format JPG atau PNG)</Text>
                    <View style={styles.uploadBtnGroup}>
                      <TouchableOpacity style={styles.uploadBtnPrimary} onPress={handlePickImage}>
                        <Ionicons name="folder-open-outline" size={15} color={Colors.surface} />
                        <Text style={styles.uploadBtnPrimaryText}>
                          {Platform.OS === 'web' ? 'Pilih File Gambar' : 'Pilih dari Galeri'}
                        </Text>
                      </TouchableOpacity>

                      {Platform.OS !== 'web' && (
                        <TouchableOpacity style={styles.uploadBtnOutline} onPress={handleTakePhoto}>
                          <Ionicons name="camera-outline" size={15} color={Colors.primary} />
                          <Text style={styles.uploadBtnOutlineText}>Kamera</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.uploadBtnOutline}
                        onPress={() => setShowUrlInput(!showUrlInput)}
                      >
                        <Ionicons name="link-outline" size={15} color={Colors.primary} />
                        <Text style={styles.uploadBtnOutlineText}>Tautan URL</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {showUrlInput && (
                  <TextInput
                    style={[styles.input, { marginTop: 10, backgroundColor: Colors.surface }]}
                    placeholder="Tempel tautan foto (https://...)"
                    value={imageUri}
                    onChangeText={setImageUri}
                    autoCapitalize="none"
                  />
                )}
              </View>

              <Text style={styles.label}>Nama Pakaian *</Text>
              <TextInput
                style={[styles.input, formError && !title.trim() && styles.inputError]}
                placeholder="Contoh: Jaket Denim Vintage"
                value={title}
                onChangeText={(val) => {
                  setTitle(val);
                  if (formError) setFormError(null);
                }}
              />

              <Text style={styles.label}>Mode Transaksi</Text>
              <View style={styles.rowGap}>
                {(['Jual', 'Tukar', 'Donasi'] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.choiceBtn, txType === t && styles.choiceBtnActive]}
                    onPress={() => {
                      setTxType(t);
                      if (formError) setFormError(null);
                    }}
                  >
                    <Text style={[styles.choiceText, txType === t && styles.choiceTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {txType === 'Jual' && (
                <>
                  <Text style={styles.label}>Harga (Rp) *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      formError && (!cleanNumericPrice || cleanNumericPrice <= 0) && styles.inputError,
                    ]}
                    placeholder="Contoh: 85000"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={(val) => {
                      setPrice(val);
                      if (formError) setFormError(null);
                    }}
                  />
                </>
              )}

              <Text style={styles.label}>Ukuran</Text>
              <View style={styles.wrapRow}>
                {['S', 'M', 'L', 'XL', 'All Size'].map((sz) => (
                  <TouchableOpacity
                    key={sz}
                    style={[styles.chip, size === sz && styles.choiceBtnActive]}
                    onPress={() => setSize(sz)}
                  >
                    <Text style={[styles.choiceText, size === sz && styles.choiceTextActive]}>{sz}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Kategori</Text>
              <View style={styles.wrapRow}>
                {["men's clothing", "women's clothing"].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, category === c && styles.choiceBtnActive]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[styles.choiceText, category === c && styles.choiceTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Kondisi</Text>
              <View style={styles.wrapRow}>
                {['Seperti Baru', 'Sangat Baik', 'Terawat Baik'].map((cond) => (
                  <TouchableOpacity
                    key={cond}
                    style={[styles.chip, condition === cond && styles.choiceBtnActive]}
                    onPress={() => setCondition(cond)}
                  >
                    <Text style={[styles.choiceText, condition === cond && styles.choiceTextActive]}>{cond}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Lokasi Penyerahan</Text>
              <TextInput style={styles.input} value={location} onChangeText={setLocation} />

              <Text style={styles.label}>Deskripsi *</Text>
              <TextInput
                style={[
                  styles.input,
                  { height: 90, textAlignVertical: 'top' },
                  formError && !description.trim() && styles.inputError,
                ]}
                placeholder="Jelaskan bahan, ukuran detail, dan kondisi pakaian..."
                multiline
                value={description}
                onChangeText={(val) => {
                  setDescription(val);
                  if (formError) setFormError(null);
                }}
              />

              {formError && (
                <View style={styles.inlineErrorBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={Colors.errorText} />
                  <Text style={styles.inlineErrorText}>{formError}</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={Colors.surface} />
                ) : (
                  <Text style={styles.submitText}>
                    {editingProduct ? 'Simpan Perubahan' : 'Terbitkan ke Katalog'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={[styles.previewPanel, isWide && { flex: 0.75 }]}>
              <Text style={styles.previewEyebrow}>PRATINJAU TAMPILAN KARTU</Text>
              <View style={styles.previewCard}>
                <View style={styles.previewImgBox}>
                  <Image source={{ uri: activePreviewImage }} style={styles.previewImg} resizeMode="contain" />
                  <View style={styles.previewBadge}>
                    <Text style={styles.previewBadgeText}>{txType}</Text>
                  </View>
                </View>
                <Text style={styles.previewMeta}>{category} · Size {size}</Text>
                <Text style={styles.previewTitle} numberOfLines={1}>
                  {title.trim() || 'Nama Pakaian'}
                </Text>
                <Text style={styles.previewPrice}>
                  {txType === 'Jual'
                    ? `Rp${(cleanNumericPrice || 0).toLocaleString('id-ID')}`
                    : txType === 'Donasi'
                    ? 'Gratis (Donasi)'
                    : 'Barter (Tukar)'}
                </Text>
                <Text style={styles.previewSub}>{condition} · {location || 'Banda Aceh'}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  floatingFlash: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
    maxWidth: 1080,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  flashSuccess: { backgroundColor: Colors.successBg, borderColor: Colors.successBorder },
  flashError: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  flashText: { fontSize: 13, fontWeight: '600', flex: 1, marginRight: 8 },
  formContainer: { width: '100%', gap: 18 },
  webFormLayout: { flexDirection: 'row', maxWidth: 1080, alignSelf: 'center', alignItems: 'flex-start', gap: 28 },
  formCard: { backgroundColor: Colors.surface, padding: 20, borderRadius: 8, borderWidth: 1, borderColor: Colors.hairline },
  headerBlock: { borderBottomWidth: 1, borderBottomColor: Colors.hairline, paddingBottom: 12, marginBottom: 8 },
  pageTitle: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: Colors.primary },
  pageSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 3 },
  editBanner: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: Colors.primarySoft, padding: 11, borderRadius: 6, marginBottom: 8 },
  editBannerText: { color: Colors.primary, fontWeight: '700', fontSize: 12.5 },
  cancelLink: { color: Colors.errorText, fontWeight: '700', fontSize: 12.5, textDecorationLine: 'underline' },
  label: { fontSize: 12.5, fontWeight: '700', color: Colors.ink, marginTop: 12, marginBottom: 6 },
  uploadBox: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    borderRadius: 8,
    padding: 14,
  },
  emptyUploadArea: { alignItems: 'center', gap: 8, paddingVertical: 6 },
  uploadHint: { fontSize: 12.5, color: Colors.inkMuted, textAlign: 'center' },
  uploadedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  uploadedThumb: { width: 68, height: 80, borderRadius: 6, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.hairline },
  uploadedStatus: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  uploadBtnGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  uploadBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 6,
  },
  uploadBtnPrimaryText: { color: Colors.surface, fontSize: 12, fontWeight: '700' },
  uploadBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  uploadBtnOutlineText: { color: Colors.primary, fontSize: 12, fontWeight: '700' },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.hairline, borderRadius: 6, padding: 12, fontSize: 14, color: Colors.ink },
  inputError: { borderColor: Colors.errorText, borderWidth: 1.5 },
  rowGap: { flexDirection: 'row', gap: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, borderWidth: 1, borderColor: Colors.hairline, backgroundColor: Colors.background, alignItems: 'center' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: Colors.hairline, backgroundColor: Colors.background },
  choiceBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  choiceText: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  choiceTextActive: { color: Colors.surface },
  inlineErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 11,
    borderRadius: 6,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  inlineErrorText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: Colors.errorText },
  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 6, alignItems: 'center', marginTop: 16 },
  submitText: { color: Colors.surface, fontWeight: '700', fontSize: 14.5 },
  previewPanel: { backgroundColor: Colors.surface, padding: 18, borderRadius: 8, borderWidth: 1, borderColor: Colors.hairline },
  previewEyebrow: { fontSize: 10.5, letterSpacing: 1.2, fontWeight: '700', color: Colors.inkMuted, marginBottom: 12 },
  previewCard: { width: '100%' },
  previewImgBox: { backgroundColor: Colors.surface, height: 180, borderRadius: 6, borderWidth: 1, borderColor: Colors.hairline, padding: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  previewImg: { width: '100%', height: '100%' },
  previewBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  previewBadgeText: { color: Colors.surface, fontSize: 10, fontWeight: '700' },
  previewMeta: { fontSize: 11, color: Colors.inkMuted, textTransform: 'capitalize' },
  previewTitle: { fontSize: 15, fontWeight: '700', color: Colors.ink, marginTop: 2 },
  previewPrice: { fontSize: 14.5, fontWeight: '800', color: Colors.primary, marginTop: 3 },
  previewSub: { fontSize: 12, color: Colors.inkMuted, marginTop: 2 },
});