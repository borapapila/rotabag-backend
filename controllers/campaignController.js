import Campaign from '../models/campaign.js';

// Kampanya oluşturma
const createCampaign = async (req, res) => {
    try {
        console.log('📥 Campaign create request received:', req.body);
        const { name, description, code, discountType, discountValue, minOrderAmount, limitType, maxUses, maxUsesPerUser, expiryDate } = req.body;

        // Gerekli alanları kontrol et
        if (!name || !description || !code || !discountType || !discountValue || !limitType || !expiryDate) {
            return res.json({ success: false, message: "Tüm gerekli alanlar doldurulmalıdır." });
        }

        // İndirim değeri kontrolü
        if (discountValue <= 0) {
            return res.json({ success: false, message: "İndirim değeri 0'dan büyük olmalıdır." });
        }

        // Yüzde indirimleri için %100'den fazla olamaz
        if (discountType === 'percentage' && discountValue > 100) {
            return res.json({ success: false, message: "Yüzde indirimi %100'den fazla olamaz." });
        }

        // Son kullanma tarihi kontrolü
        if (new Date(expiryDate) <= new Date()) {
            return res.json({ success: false, message: "Son kullanma tarihi gelecek bir tarih olmalıdır." });
        }

        // Sınır türü kontrolü
        if (limitType === 'global' && (!maxUses || maxUses <= 0)) {
            return res.json({ success: false, message: "Global sınır için maksimum kullanım sayısı belirtmelisiniz." });
        }

        if (limitType === 'perUser' && (!maxUsesPerUser || maxUsesPerUser <= 0)) {
            return res.json({ success: false, message: "Kullanıcı bazlı sınır için kullanıcı başına maksimum kullanım sayısı belirtmelisiniz." });
        }

        // Kupon kodu benzersizlik kontrolü
        const existingCampaign = await Campaign.findOne({ code: code.toUpperCase() });
        if (existingCampaign) {
            return res.json({ success: false, message: "Bu kupon kodu zaten kullanılıyor." });
        }

        const campaignData = {
            name,
            description,
            code: code.toUpperCase(),
            discountType,
            discountValue: Number(discountValue),
            minOrderAmount: Number(minOrderAmount) || 0,
            limitType,
            maxUses: limitType === 'global' ? Number(maxUses) : null,
            maxUsesPerUser: limitType === 'perUser' ? Number(maxUsesPerUser) : 1,
            expiryDate: new Date(expiryDate),
            active: true
        };

        const newCampaign = new Campaign(campaignData);
        await newCampaign.save();

        res.json({ success: true, message: "Kampanya başarıyla eklendi.", campaign: newCampaign });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kampanya eklenemedi." });
    }
};

// Kampanyaları listeleme (Admin için)
const getCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find({}).sort({ createdAt: -1 });
        res.json({ success: true, campaigns });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kampanyalar alınamadı." });
    }
};

// Aktif kampanyaları listeleme (Frontend için - kullanıcı girişi olmadan)
const getActiveCampaigns = async (req, res) => {
    try {
        const now = new Date();
        const campaigns = await Campaign.find({
            active: true,
            expiryDate: { $gte: now } // Süresi dolmamış kampanyalar
        }).sort({ createdAt: -1 });

        console.log('🎪 Active campaigns found:', campaigns.length);
        res.json({ success: true, campaigns });
    } catch (error) {
        console.log('❌ Get active campaigns error:', error);
        res.json({ success: false, message: "Aktif kampanyalar alınamadı." });
    }
};

// Kullanıcıya özel aktif kampanyaları listeleme (Login gerekli)
const getUserActiveCampaigns = async (req, res) => {
    try {
        const userId = req.userId; // Auth middleware'den gelir
        const now = new Date();

        console.log('👤 Getting user-specific campaigns for userId:', userId);

        // Temel aktif kampanyaları bul
        const allActiveCampaigns = await Campaign.find({
            active: true,
            expiryDate: { $gte: now }
        }).sort({ createdAt: -1 });

        console.log(`📋 Found ${allActiveCampaigns.length} active campaigns:`,
            allActiveCampaigns.map(c => ({
                code: c.code,
                limitType: c.limitType,
                usedByCount: c.usedBy?.length || 0,
                userUsagesCount: c.userUsages?.length || 0
            }))
        );

        // Kullanıcı için uygun kampanyaları filtrele
        const userValidCampaigns = allActiveCampaigns.filter(campaign => {
            console.log(`🔍 Checking campaign ${campaign.code} for user ${userId}`, {
                limitType: campaign.limitType,
                maxUses: campaign.maxUses,
                currentUses: campaign.currentUses,
                maxUsesPerUser: campaign.maxUsesPerUser,
                usedByLength: campaign.usedBy?.length || 0,
                userUsagesLength: campaign.userUsages?.length || 0
            });

            if (campaign.limitType === 'global') {
                // 1. Global kampanya toplam sınırına ulaştı mı?
                if (campaign.maxUses && campaign.currentUses >= campaign.maxUses) {
                    console.log(`🚫 Campaign ${campaign.code} - Global limit reached (${campaign.currentUses}/${campaign.maxUses})`);
                    return false;
                }

                // 2. Bu kullanıcı bu global kampanyayı daha önce kullandı mı?
                const hasUserUsed = campaign.usedBy && campaign.usedBy.some(usedUserId => {
                    const isUsed = usedUserId.toString() === userId;
                    if (isUsed) {
                        console.log(`🚫 Campaign ${campaign.code} - User ${userId} already used this global campaign`);
                    }
                    return isUsed;
                });

                if (hasUserUsed) {
                    return false;
                }

            } else if (campaign.limitType === 'perUser') {
                // 3. Kullanıcı bazlı sınır kontrolü
                const userUsage = campaign.userUsages && campaign.userUsages.find(usage =>
                    usage.userId.toString() === userId
                );

                if (userUsage) {
                    const canStillUse = userUsage.usageCount < campaign.maxUsesPerUser;
                    console.log(`🔍 Campaign ${campaign.code} - User usage check:`, {
                        usageCount: userUsage.usageCount,
                        maxUsesPerUser: campaign.maxUsesPerUser,
                        canStillUse
                    });

                    if (!canStillUse) {
                        console.log(`🚫 Campaign ${campaign.code} - User ${userId} reached personal limit (${userUsage.usageCount}/${campaign.maxUsesPerUser})`);
                        return false;
                    }
                }
            }

            console.log(`✅ Campaign ${campaign.code} is available for user ${userId}`);
            return true;
        });

        console.log(`🎯 User valid campaigns: ${userValidCampaigns.length}/${allActiveCampaigns.length}`);
        res.json({ success: true, campaigns: userValidCampaigns });

    } catch (error) {
        console.log('❌ Get user active campaigns error:', error);
        res.json({ success: false, message: "Kullanıcıya özel kampanyalar alınamadı." });
    }
};

// Kampanya güncelleme
const updateCampaign = async (req, res) => {
    try {
        const { id } = req.params;
        const { active } = req.body;

        const campaign = await Campaign.findByIdAndUpdate(id, { active }, { new: true });
        if (!campaign) {
            return res.json({ success: false, message: "Kampanya bulunamadı." });
        }

        res.json({ success: true, message: "Kampanya güncellendi.", campaign });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kampanya güncellenemedi." });
    }
};

// Kampanya silme
const deleteCampaign = async (req, res) => {
    try {
        const { id } = req.params;

        const campaign = await Campaign.findByIdAndDelete(id);
        if (!campaign) {
            return res.json({ success: false, message: "Kampanya bulunamadı." });
        }

        res.json({ success: true, message: "Kampanya silindi." });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kampanya silinemedi." });
    }
};

// Kupon kodu doğrulama (frontend için)
const validateCoupon = async (req, res) => {
    try {
        console.log('🎟️ Coupon validation request received:');
        console.log('Headers token:', req.headers.token);
        console.log('Body:', req.body);
        console.log('User ID from middleware:', req.userId);

        const { code, orderAmount } = req.body;
        const userId = req.userId; // Auth middleware'den gelir

        console.log('🔍 Validating coupon:', { code, userId, orderAmount });

        if (!code) {
            return res.json({ success: false, message: "Kupon kodu giriniz." });
        }

        if (!userId) {
            return res.json({ success: false, message: "Kullanıcı girişi gerekli." });
        }

        // Kampanyayı bul
        const campaign = await Campaign.findOne({ code: code.toUpperCase(), active: true });
        if (!campaign) {
            return res.json({ success: false, message: "Geçersiz kupon kodu." });
        }

        console.log('📋 Campaign found:', { name: campaign.name, usedBy: campaign.usedBy.length });

        // Son kullanma tarihi kontrolü
        if (new Date() > campaign.expiryDate) {
            return res.json({ success: false, message: "Bu kupon kodunun süresi dolmuş." });
        }

        // Minimum sipariş tutarı kontrolü
        if (orderAmount < campaign.minOrderAmount) {
            return res.json({
                success: false,
                message: `Bu kupon için minimum sipariş tutarı ${campaign.minOrderAmount} TL olmalıdır.`
            });
        }

        // Sınır türüne göre kontrol et
        if (campaign.limitType === 'global') {
            // GLOBAL SINIR - Toplam kullanım kontrolü
            if (campaign.maxUses && campaign.currentUses >= campaign.maxUses) {
                return res.json({ success: false, message: "Bu kupon kodunun kullanım limiti dolmuş." });
            }
        } else if (campaign.limitType === 'perUser') {
            // KULLANICI BAZLI SINIR - Bu kullanıcının kaç kez kullandığını kontrol et
            const userUsage = campaign.userUsages.find(usage => usage.userId.toString() === userId);
            const userUsageCount = userUsage ? userUsage.usageCount : 0;

            if (userUsageCount >= campaign.maxUsesPerUser) {
                return res.json({
                    success: false,
                    message: `Bu kuponu en fazla ${campaign.maxUsesPerUser} kez kullanabilirsiniz. (${userUsageCount}/${campaign.maxUsesPerUser})`
                });
            }
        }

        // İndirim miktarını hesapla
        let discountAmount = 0;
        if (campaign.discountType === 'percentage') {
            discountAmount = (orderAmount * campaign.discountValue) / 100;
        } else {
            discountAmount = campaign.discountValue;
        }

        // İndirim tutarı sipariş tutarından fazla olamaz
        discountAmount = Math.min(discountAmount, orderAmount);

        res.json({
            success: true,
            message: "Kupon kodu geçerli!",
            campaign: {
                _id: campaign._id,
                name: campaign.name,
                code: campaign.code,
                discountType: campaign.discountType,
                discountValue: campaign.discountValue,
                discountAmount: Math.round(discountAmount)
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kupon doğrulama hatası." });
    }
};

// Kupon kullanımını kaydet (sipariş tamamlandığında)
const useCoupon = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.userId; // Auth middleware'den gelir

        console.log('💫 Using coupon:', { code, userId });

        if (!userId) {
            return res.json({ success: false, message: "Kullanıcı girişi gerekli." });
        }

        const campaign = await Campaign.findOne({ code: code.toUpperCase() });
        if (!campaign) {
            return res.json({ success: false, message: "Kampanya bulunamadı." });
        }

        // Sınır türüne göre kullanım kaydı
        if (campaign.limitType === 'global') {
            // GLOBAL SINIR - Sadece genel sayacı artır
            campaign.currentUses += 1;

            // İlk kez kullanıyorsa genel listeye ekle
            const hasUserUsed = campaign.usedBy.some(usedUserId => usedUserId.toString() === userId);
            if (!hasUserUsed) {
                campaign.usedBy.push(userId);
                console.log(`➕ Added user ${userId} to global campaign ${campaign.code} usedBy list`);
            } else {
                console.log(`⚠️ User ${userId} already in global campaign ${campaign.code} usedBy list`);
            }
        } else if (campaign.limitType === 'perUser') {
            // KULLANICI BAZLI SINIR - Kullanıcının kullanım sayısını artır
            const userUsageIndex = campaign.userUsages.findIndex(usage => usage.userId.toString() === userId);

            if (userUsageIndex !== -1) {
                // Kullanıcı daha önce kullanmış, sayısını artır
                campaign.userUsages[userUsageIndex].usageCount += 1;
                campaign.userUsages[userUsageIndex].lastUsed = new Date();
            } else {
                // İlk kez kullanıyor, yeni kayıt oluştur
                campaign.userUsages.push({
                    userId: userId,
                    usageCount: 1,
                    lastUsed: new Date()
                });
            }

            // Genel kullanım sayısını da artır
            campaign.currentUses += 1;

            // İlk kez kullanıyorsa genel listeye ekle
            if (!campaign.usedBy.includes(userId)) {
                campaign.usedBy.push(userId);
            }
        }

        await campaign.save();

        console.log('✅ Coupon used successfully:', {
            code,
            userId,
            newUsageCount: campaign.currentUses,
            totalUsers: campaign.usedBy.length
        });

        res.json({ success: true, message: "Kupon kullanıldı." });
    } catch (error) {
        console.log('❌ Use coupon error:', error);
        res.json({ success: false, message: "Kupon kullanım hatası." });
    }
};

// Kampanya detaylarını getir (kullanıcı listesi dahil)
const getCampaignDetails = async (req, res) => {
    try {
        const { id } = req.params;

        const campaign = await Campaign.findById(id)
            .populate('usedBy', 'name email')
            .populate('userUsages.userId', 'name email');

        if (!campaign) {
            return res.json({ success: false, message: "Kampanya bulunamadı." });
        }

        res.json({ success: true, campaign });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kampanya detayları alınamadı." });
    }
};

export { createCampaign, getCampaigns, getActiveCampaigns, getUserActiveCampaigns, updateCampaign, deleteCampaign, validateCoupon, useCoupon, getCampaignDetails };