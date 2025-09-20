import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';
import campaignRouter from './routes/campaignRoute.js';  // Kampanya route'u
import bannerRouter from './routes/bannerRoute.js';  // Banner route'u
import categoryRouter from './routes/categoryRoute.js';  // Kategori route'u
import { initializeCategories } from './controllers/categoryController.js';

// App Config
const app = express();
const port = process.env.PORT || 4000;
connectDB();
connectCloudinary();

// Başlangıç kategorilerini ekle
setTimeout(() => {
    initializeCategories();
}, 2000); // Database bağlantısından sonra

// middlewares
app.use(express.json());
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://rotabag.com.tr', 'https://www.rotabag.com.tr', 'https://admin.rotabag.com.tr']
        : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));

// Static file serving for uploads
app.use('/uploads', express.static('uploads'));

// api endpoints
app.use('/api/user', userRouter);   // Kullanıcı yönetimi
app.use('/api/product', productRouter);  // Ürün yönetimi
app.use('/api/carts', cartRouter);  // Sepet yönetimi (path değiştirildi)
app.use('/api/orders', orderRouter);  // Sipariş yönetimi (path değiştirildi)
app.use('/api/campaigns', campaignRouter);  // Kampanya yönetimi (path değiştirildi)
app.use('/api/banners', bannerRouter);  // Banner yönetimi
app.use('/api/categories', categoryRouter);  // Kategori yönetimi

app.get('/', (req, res) => {
    res.send("API Working");
});

app.listen(port, () => console.log('Server started on PORT : ' + port));
