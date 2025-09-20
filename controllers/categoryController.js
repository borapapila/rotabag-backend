import Category from '../models/categoryModel.js';

// Kategorileri listele
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ active: true }).sort({ order: 1, name: 1 });
        res.json({ success: true, categories });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kategoriler alınamadı." });
    }
};

// Ana kategorileri getir
const getMainCategories = async (req, res) => {
    try {
        const categories = await Category.find({ type: 'category', active: true }).sort({ order: 1, name: 1 });
        console.log('📊 Main categories found:', categories.length);
        res.json({ success: true, categories });
    } catch (error) {
        console.log('❌ Main categories error:', error);
        res.json({ success: false, message: "Ana kategoriler alınamadı." });
    }
};

// Alt kategorileri getir
const getSubCategories = async (req, res) => {
    try {
        const categories = await Category.find({ type: 'subCategory', active: true }).sort({ order: 1, name: 1 });
        console.log('📊 Sub categories found:', categories.length);
        res.json({ success: true, categories });
    } catch (error) {
        console.log('❌ Sub categories error:', error);
        res.json({ success: false, message: "Alt kategoriler alınamadı." });
    }
};

// Kategori ekle
const addCategory = async (req, res) => {
    try {
        const { name, type, displayName, order } = req.body;

        if (!name || !type || !displayName) {
            return res.json({ success: false, message: "Tüm gerekli alanları doldurun." });
        }

        // Aynı isimde kategori var mı kontrol et
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return res.json({ success: false, message: "Bu kategori zaten mevcut." });
        }

        const newCategory = new Category({
            name,
            type,
            displayName,
            order: order || 0
        });

        await newCategory.save();
        res.json({ success: true, message: "Kategori başarıyla eklendi.", category: newCategory });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kategori eklenemedi." });
    }
};

// Kategori güncelle
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, displayName, active, order } = req.body;

        const category = await Category.findByIdAndUpdate(id, {
            name,
            displayName,
            active,
            order
        }, { new: true });

        if (!category) {
            return res.json({ success: false, message: "Kategori bulunamadı." });
        }

        res.json({ success: true, message: "Kategori güncellendi.", category });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kategori güncellenemedi." });
    }
};

// Kategori sil
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            return res.json({ success: false, message: "Kategori bulunamadı." });
        }

        res.json({ success: true, message: "Kategori silindi." });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Kategori silinemedi." });
    }
};

// Kategori otomatik ekleme (ürün eklerken kullanılır)
const ensureCategory = async (name, type) => {
    try {
        let category = await Category.findOne({ name, type });

        if (!category) {
            category = new Category({
                name,
                type,
                displayName: name,
                active: true,
                order: 0
            });
            await category.save();
            console.log(`✅ Yeni ${type} kategorisi eklendi: ${name}`);
        }

        return category;
    } catch (error) {
        console.log(`❌ Kategori ekleme hatası (${name}):`, error);
        return null;
    }
};

// Başlangıç kategorilerini ekle
const initializeCategories = async () => {
    try {
        // Ana kategorileri kontrol et ve ekle
        const mainCategories = ['Men', 'Women', 'Unisex'];
        for (const catName of mainCategories) {
            await ensureCategory(catName, 'category');
        }

        // Alt kategorileri kontrol et ve ekle
        const subCategories = [
            'Maske', 'Tütsülük', 'Hediyelik Eşya', 'Laptop Çantası',
            'Cam Küre', 'Fener', 'Kemer', 'Kitap', 'El Çantası',
            'Omuz Çantası', 'Pusula', 'Cüzdan'
        ];
        for (const catName of subCategories) {
            await ensureCategory(catName, 'subCategory');
        }

        console.log('✅ Başlangıç kategorileri kontrol edildi/eklendi');
    } catch (error) {
        console.log('❌ Başlangıç kategorileri eklenemedi:', error);
    }
};

export {
    getCategories,
    getMainCategories,
    getSubCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    ensureCategory,
    initializeCategories
};
