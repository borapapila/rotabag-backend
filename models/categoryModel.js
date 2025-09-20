import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    type: { type: String, enum: ['category', 'subCategory'], required: true }, // Ana kategori veya alt kategori
    displayName: { type: String, required: true }, // Görüntülenecek isim
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 } // Sıralama için
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);

export default Category;


