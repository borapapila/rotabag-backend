import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: { type: String },
    description: { type: String },
    image: { type: String, required: true }, // Cloudinary URL
    buttonText: { type: String },
    buttonLink: { type: String },
    position: {
        type: String,
        enum: ['left', 'right'],
        required: true
    }, // Sol banner (sabit) veya sağ banner (değişken)
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 }, // Sağ bannerlar için sıralama
    backgroundColor: { type: String, default: '#ffffff' },
    textColor: { type: String, default: '#000000' },
    date: { type: Number, default: Date.now }
})

const bannerModel = mongoose.models.banner || mongoose.model("banner", bannerSchema);

export default bannerModel;
