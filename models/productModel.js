import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: Array, required: true },
    category: { type: String, required: true },
    subCategory: { type: String, required: true },
    displayArea: { type: String, enum: ['collection', 'design'], default: 'collection' }, // Ürünün hangi alanda gösterileceği
    date: { type: Number, required: true },
    videoLink: { type: String }, // Ürün yapım videosu linki
    pdfFile: { type: String }, // PDF dosyası linki
    dxfFile: { type: String } // DXF dosyası linki
})

const productModel = mongoose.models.product || mongoose.model("product", productSchema);

export default productModel