import { v2 as cloudinary } from "cloudinary"
import productModel from "../models/productModel.js"
import orderModel from "../models/orderModel.js"
import { ensureCategory } from "./categoryController.js"

// function for add product
const addProduct = async (req, res) => {
    try {

        const { name, description, price, category, subCategory, displayArea, videoLink } = req.body

        // Debug: Gelen veriyi logla
        console.log('🔍 Product Controller - Received data:');
        console.log('📝 name:', name);
        console.log('📄 description:', description);
        console.log('💰 price:', price);
        console.log('📂 category:', category);
        console.log('🏷️ subCategory:', subCategory);
        console.log('🎨 displayArea:', displayArea);
        console.log('🎬 videoLink:', videoLink);

        const image1 = req.files?.image1 && req.files.image1[0]
        const image2 = req.files?.image2 && req.files.image2[0]
        const image3 = req.files?.image3 && req.files.image3[0]
        const image4 = req.files?.image4 && req.files.image4[0]
        const pdfFile = req.files?.pdfFile && req.files.pdfFile[0]
        const dxfFile = req.files?.dxfFile && req.files.dxfFile[0]

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined)

        let imagesUrl = []
        if (images.length > 0) {
            imagesUrl = await Promise.all(
                images.map(async (item) => {
                    const result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                    return result.secure_url
                })
            )
        }

        // PDF upload (Cloudinary ile özel ayarlar)
        let pdfUrl = null
        if (pdfFile) {
            try {
                console.log('📄 PDF upload başlatılıyor:', pdfFile.originalname)

                // PDF'i raw olarak yükle ama daha iyi ayarlarla
                const pdfResult = await cloudinary.uploader.upload(pdfFile.path, {
                    resource_type: 'raw',
                    public_id: `product-pdfs/${Date.now()}_${pdfFile.originalname?.replace('.pdf', '')}`,
                    use_filename: true,
                    unique_filename: false,
                    type: 'upload',
                    access_mode: 'public'
                })

                // URL'i kontrol et ve düzenle
                pdfUrl = pdfResult.secure_url

                // PDF URL'i fl_attachment parametresi ekle (download için)
                if (pdfUrl) {
                    pdfUrl = pdfUrl.replace('/upload/', '/upload/fl_attachment/')
                }

                console.log('✅ PDF upload başarılı:', pdfUrl)
            } catch (err) {
                console.log('❌ PDF upload error:', err?.message || err)
            }
        }

        // DXF upload (PDF ile aynı metod)
        let dxfUrl = null
        if (dxfFile) {
            try {
                console.log('📐 DXF upload başlatılıyor:', dxfFile.originalname)

                // DXF'i PDF ile aynı ayarlarla yükle
                const dxfResult = await cloudinary.uploader.upload(dxfFile.path, {
                    resource_type: 'raw',
                    public_id: `product-dxfs/${Date.now()}_${dxfFile.originalname?.replace(/\.[^/.]+$/, '')}`,
                    use_filename: true,
                    unique_filename: false,
                    type: 'upload',
                    access_mode: 'public'
                })

                // URL'i kontrol et ve düzenle
                dxfUrl = dxfResult.secure_url

                // DXF URL'i fl_attachment parametresi ekle (download için)
                if (dxfUrl) {
                    dxfUrl = dxfUrl.replace('/upload/', '/upload/fl_attachment/')
                }

                console.log('✅ DXF upload başarılı:', dxfUrl)
            } catch (err) {
                console.log('❌ DXF upload error:', err?.message || err)
            }
        }

        // Design ürünleri için default değerler
        const finalCategory = displayArea === 'design' ? 'Design' : category;
        const finalSubCategory = displayArea === 'design' ? 'Tasarım' : subCategory;

        console.log('🔄 After processing:');
        console.log('📂 finalCategory:', finalCategory);
        console.log('🏷️ finalSubCategory:', finalSubCategory);
        console.log('🎨 displayArea (final):', displayArea || 'collection');

        // Kategori ve alt kategoriyi otomatik ekle
        await ensureCategory(finalCategory, 'category');
        await ensureCategory(finalSubCategory, 'subCategory');

        const productData = {
            name,
            description,
            category: finalCategory,
            price: Number(price),
            subCategory: finalSubCategory,
            displayArea: displayArea || 'collection',
            image: imagesUrl,
            videoLink: videoLink || null,
            pdfFile: pdfUrl,
            dxfFile: dxfUrl,
            date: Date.now()
        }

        const product = new productModel(productData);
        await product.save()

        res.json({ success: true, message: "Product Added" })

    } catch (error) {
        console.log("❌ Product add error:", error)
        console.log("❌ Error message:", error.message)
        console.log("❌ Error stack:", error.stack)
        res.status(500).json({ success: false, message: error.message, error: error.toString() })
    }
}

// function for list product
const listProducts = async (req, res) => {
    try {

        const products = await productModel.find({});
        res.json({ success: true, products })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for removing product
const removeProduct = async (req, res) => {
    try {

        await productModel.findByIdAndDelete(req.body.id)
        res.json({ success: true, message: "Product Removed" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for single product info
const singleProduct = async (req, res) => {
    try {

        const { productId } = req.body
        const product = await productModel.findById(productId)
        res.json({ success: true, product })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for updating product
const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, subCategory, displayArea, videoLink, productId } = req.body

        const image1 = req.files?.image1 && req.files.image1[0]
        const image2 = req.files?.image2 && req.files.image2[0]
        const image3 = req.files?.image3 && req.files.image3[0]
        const image4 = req.files?.image4 && req.files.image4[0]
        const pdfFile = req.files?.pdfFile && req.files.pdfFile[0]
        const dxfFile = req.files?.dxfFile && req.files.dxfFile[0]

        const existingProduct = await productModel.findById(productId)
        if (!existingProduct) {
            return res.json({ success: false, message: "Product not found" })
        }

        let imagesUrl = existingProduct.image || []
        const images = [image1, image2, image3, image4].filter(Boolean)
        if (images.length > 0) {
            const newImagesUrl = await Promise.all(
                images.map(async (item) => {
                    const result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                    return result.secure_url
                })
            )
            imagesUrl = [...imagesUrl, ...newImagesUrl]
        }

        let pdfUrl = existingProduct.pdfFile || null
        if (pdfFile) {
            try {
                console.log('📄 PDF update başlatılıyor:', pdfFile.originalname)

                const pdfResult = await cloudinary.uploader.upload(pdfFile.path, {
                    resource_type: 'raw',
                    public_id: `product-pdfs/${Date.now()}_${pdfFile.originalname?.replace('.pdf', '')}`,
                    use_filename: true,
                    unique_filename: false,
                    type: 'upload',
                    access_mode: 'public'
                })

                pdfUrl = pdfResult.secure_url

                // PDF URL'i fl_attachment parametresi ekle
                if (pdfUrl) {
                    pdfUrl = pdfUrl.replace('/upload/', '/upload/fl_attachment/')
                }

                console.log('✅ PDF update başarılı:', pdfUrl)
            } catch (err) {
                console.log('❌ PDF update error:', err?.message || err)
            }
        }

        let dxfUrl = existingProduct.dxfFile || null
        if (dxfFile) {
            try {
                console.log('📐 DXF update başlatılıyor:', dxfFile.originalname)

                const dxfResult = await cloudinary.uploader.upload(dxfFile.path, {
                    resource_type: 'raw',
                    public_id: `product-dxfs/${Date.now()}_${dxfFile.originalname?.replace(/\.[^/.]+$/, '')}`,
                    use_filename: true,
                    unique_filename: false,
                    type: 'upload',
                    access_mode: 'public'
                })

                dxfUrl = dxfResult.secure_url

                // DXF URL'i fl_attachment parametresi ekle
                if (dxfUrl) {
                    dxfUrl = dxfUrl.replace('/upload/', '/upload/fl_attachment/')
                }

                console.log('✅ DXF update başarılı:', dxfUrl)
            } catch (err) {
                console.log('❌ DXF update error:', err?.message || err)
            }
        }

        // Design ürünleri için default değerler
        const finalCategory = displayArea === 'design' ? 'Design' : category;
        const finalSubCategory = displayArea === 'design' ? 'Tasarım' : subCategory;

        const updateData = {
            name,
            description,
            category: finalCategory,
            price: Number(price),
            subCategory: finalSubCategory,
            displayArea: displayArea || 'collection',
            image: imagesUrl,
            videoLink: videoLink || null,
            pdfFile: pdfUrl,
            dxfFile: dxfUrl
        }

        await productModel.findByIdAndUpdate(productId, updateData)
        res.json({ success: true, message: "Product Updated" })
    } catch (error) {
        console.log("Update product error:", error)
        res.status(500).json({ success: false, message: error.message })
    }
}

// simple test endpoint
const testEndpoint = async (req, res) => {
    try {
        res.json({ success: true, message: "Backend is working!" })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}


// Kullanıcının satın alıp almadığını kontrol ederek ürün kaynaklarını döndür
const getProductResources = async (req, res) => {
    try {
        const userId = req.userId // Auth middleware'den gelir
        const { productId } = req.body

        console.log('🔍 getProductResources called:', { userId, productId })

        if (!productId) {
            return res.status(400).json({ success: false, message: 'productId gerekli' })
        }

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Kullanıcı kimlik doğrulaması gerekli' })
        }

        // GEÇİCİ: Test için erişim kontrolünü kaldır
        console.log('📝 Erişim kontrolü geçici olarak devre dışı (test için)')

        // Yalnızca status'u Delivered olan siparişler erişim sağlar
        // const paidOrders = await orderModel.find({ userId, status: 'Delivered' }).lean()
        // let isPurchased = false
        // for (const order of paidOrders) {
        //     for (const item of order.items || []) {
        //         const rawId = item?._id || item?.id || item?.productId
        //         if (rawId && rawId.toString() === productId) {
        //             isPurchased = true
        //             break
        //         }
        //     }
        //     if (isPurchased) break
        // }

        // if (!isPurchased) {
        //     return res.status(403).json({ success: false, message: 'Bu ürüne erişim için satın alma gerekli' })
        // }

        const product = await productModel.findById(productId).select('name videoLink pdfFile dxfFile')
        if (!product) {
            return res.status(404).json({ success: false, message: 'Ürün bulunamadı' })
        }

        res.json({ success: true, product })
    } catch (error) {
        console.log('getProductResources error:', error)
        res.status(500).json({ success: false, message: error.message })
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, updateProduct, testEndpoint, getProductResources }
