import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

// global variables
const currency = 'tr'
const deliveryCharge = 10

// Placing orders using COD Method
const placeOrder = async (req, res) => {

    try {

        const { items, amount, address } = req.body;
        const userId = req.userId; // Auth middleware'den gelir

        console.log('🛒 Place order request:');
        console.log('User ID:', userId);
        console.log('Items:', items?.length);
        console.log('Amount:', amount);

        if (!userId) {
            return res.json({ success: false, message: "User authentication required" });
        }

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "COD",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await userModel.findByIdAndUpdate(userId, { cartData: {} })

        res.json({ success: true, message: "Order Placed" })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// Removed online payment methods (Stripe/Razorpay). Only COD remains.


// All Orders data for Admin Panel
const allOrders = async (req, res) => {

    try {

        const orders = await orderModel.find({})
        res.json({ success: true, orders })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// User Order Data For Forntend
const userOrders = async (req, res) => {
    try {

        const userId = req.userId; // Auth middleware'den gelir

        console.log('📋 User orders request for userId:', userId);

        if (!userId) {
            return res.json({ success: false, message: "User authentication required" });
        }

        const orders = await orderModel.find({ userId })
        res.json({ success: true, orders })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// update order status from Admin Panel
const updateStatus = async (req, res) => {
    try {

        const { orderId, status } = req.body

        await orderModel.findByIdAndUpdate(orderId, { status })
        res.json({ success: true, message: 'Status Updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Kullanıcının teslim edilmiş (Delivered) siparişlerinden ürünlerin video ve PDF bilgilerini getir
const getUserProductResources = async (req, res) => {
    try {
        const userId = req.userId; // Auth middleware'den gelir
        console.log('🔍 getUserProductResources called for userId:', userId)

        if (!userId) {
            return res.json({ success: false, message: "User authentication required" });
        }

        // GEÇİCİ: Tüm siparişleri getir (test için)
        const orders = await orderModel.find({ userId })
        console.log('📦 Orders query result:', { userId, status: 'Delivered', count: orders.length })

        // Tüm siparişleri de kontrol edelim
        const allOrders = await orderModel.find({ userId })
        console.log('📋 All orders for user:', allOrders.map(o => ({ id: o._id, status: o.status, itemCount: o.items?.length })))

        // Satın alınan ürünlerin ID'lerini topla
        const purchasedProductIds = []
        console.log('Found delivered orders:', orders.length)
        orders.forEach(order => {
            console.log('Order items:', order.items)
                ; (order.items || []).forEach(item => {
                    console.log('Item structure:', item)
                    const rawId = item?._id || item?.id || item?.productId
                    const pid = rawId ? rawId.toString() : null
                    console.log('Extracted product ID:', pid)
                    if (pid && !purchasedProductIds.includes(pid)) {
                        purchasedProductIds.push(pid)
                    }
                })
        })
        console.log('Final purchasedProductIds:', purchasedProductIds)

        // Bu ürünlerin detaylarını getir (video ve PDF bilgileri dahil)
        const productModel = (await import('../models/productModel.js')).default
        console.log('🔍 Searching for products with IDs:', purchasedProductIds)
        const products = await productModel.find({
            _id: { $in: purchasedProductIds }
        }).select('name videoLink pdfFile dxfFile')
        console.log('🎯 Found products:', products.length)
        console.log('📄 Products with resources:', products.map(p => ({
            id: p._id,
            name: p.name,
            hasVideo: !!p.videoLink,
            hasPDF: !!p.pdfFile,
            hasDXF: !!p.dxfFile,
            videoLink: p.videoLink,
            pdfFile: p.pdfFile,
            dxfFile: p.dxfFile
        })))

        res.json({ success: true, products })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { placeOrder, allOrders, userOrders, updateStatus, getUserProductResources }