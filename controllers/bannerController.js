import { v2 as cloudinary } from "cloudinary"
import bannerModel from "../models/bannerModel.js"

// Banner ekleme
const addBanner = async (req, res) => {
    try {
        const { title, subtitle, description, buttonText, buttonLink, position, backgroundColor, textColor, order } = req.body
        const image = req.file

        if (!image) {
            return res.json({ success: false, message: "Image is required" })
        }

        // Cloudinary'ye resim yükleme
        const imageUpload = await cloudinary.uploader.upload(image.path, { resource_type: 'image' })

        const bannerData = {
            title,
            subtitle: subtitle || '',
            description: description || '',
            image: imageUpload.secure_url,
            buttonText: buttonText || '',
            buttonLink: buttonLink || '',
            position,
            backgroundColor: backgroundColor || '#ffffff',
            textColor: textColor || '#000000',
            order: position === 'right' ? (parseInt(order) || 0) : 0,
            active: true,
            date: Date.now()
        }

        const banner = new bannerModel(bannerData)
        await banner.save()

        res.json({ success: true, message: "Banner added successfully" })

    } catch (error) {
        console.log("Banner add error:", error)
        res.json({ success: false, message: error.message })
    }
}

// Banner listesi
const listBanners = async (req, res) => {
    try {
        const banners = await bannerModel.find({}).sort({ position: 1, order: 1 })
        res.json({ success: true, banners })
    } catch (error) {
        console.log("List banners error:", error)
        res.json({ success: false, message: error.message })
    }
}

// Aktif bannerları getir (frontend için)
const getActiveBanners = async (req, res) => {
    try {
        const leftBanner = await bannerModel.findOne({ position: 'left', active: true })
        const rightBanners = await bannerModel.find({ position: 'right', active: true }).sort({ order: 1 })

        res.json({
            success: true,
            leftBanner: leftBanner || null,
            rightBanners: rightBanners || []
        })
    } catch (error) {
        console.log("Get active banners error:", error)
        res.json({ success: false, message: error.message })
    }
}

// Banner silme
const removeBanner = async (req, res) => {
    try {
        const { id } = req.body
        await bannerModel.findByIdAndDelete(id)
        res.json({ success: true, message: "Banner removed successfully" })
    } catch (error) {
        console.log("Remove banner error:", error)
        res.json({ success: false, message: error.message })
    }
}

// Banner güncelleme
const updateBanner = async (req, res) => {
    try {
        const { id, title, subtitle, description, buttonText, buttonLink, position, backgroundColor, textColor, order, active } = req.body
        const image = req.file

        const updateData = {
            title,
            subtitle: subtitle || '',
            description: description || '',
            buttonText: buttonText || '',
            buttonLink: buttonLink || '',
            position,
            backgroundColor: backgroundColor || '#ffffff',
            textColor: textColor || '#000000',
            order: position === 'right' ? (parseInt(order) || 0) : 0,
            active: active === 'true' || active === true
        }

        // Eğer yeni resim yüklendiyse
        if (image) {
            const imageUpload = await cloudinary.uploader.upload(image.path, { resource_type: 'image' })
            updateData.image = imageUpload.secure_url
        }

        await bannerModel.findByIdAndUpdate(id, updateData)
        res.json({ success: true, message: "Banner updated successfully" })

    } catch (error) {
        console.log("Update banner error:", error)
        res.json({ success: false, message: error.message })
    }
}

export { addBanner, listBanners, getActiveBanners, removeBanner, updateBanner }
