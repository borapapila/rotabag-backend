import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  code: { type: String, required: true, unique: true }, // Kupon kodu
  discountType: { type: String, enum: ['percentage', 'fixed'], required: true }, // Yüzde veya sabit tutar
  discountValue: { type: Number, required: true }, // İndirim miktarı
  minOrderAmount: { type: Number, default: 0 }, // Minimum sipariş tutarı

  // Kullanım Sınır Türü
  limitType: { type: String, enum: ['global', 'perUser'], required: true }, // 'global' = toplam sınır, 'perUser' = kullanıcı başına sınır

  // Global sınır için
  maxUses: { type: Number, default: null }, // Maksimum kullanım sayısı (null = sınırsız) - global için
  currentUses: { type: Number, default: 0 }, // Şu ana kadar kullanım sayısı - global için

  // Kullanıcı bazlı sınır için
  maxUsesPerUser: { type: Number, default: 1 }, // Kullanıcı başına max kullanım sayısı
  userUsages: [{ // Kullanıcı bazlı kullanım takibi
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    usageCount: { type: Number, default: 0 },
    lastUsed: { type: Date, default: Date.now }
  }],

  expiryDate: { type: Date, required: true }, // Son kullanma tarihi
  active: { type: Boolean, default: true },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }] // Kullanan kullanıcılar (genel liste)
}, { timestamps: true });

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
