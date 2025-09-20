import validator from "validator";
import bcrypt from "bcrypt"
import jwt from 'jsonwebtoken'
import userModel from "../models/userModel.js";


const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET)
}

// Route for user login
const loginUser = async (req, res) => {
    try {

        const { email, password } = req.body;

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User doesn't exists" })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {

            const token = createToken(user._id)
            res.json({ success: true, token })

        }
        else {
            res.json({ success: false, message: 'Invalid credentials' })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// Route for user register
const registerUser = async (req, res) => {
    try {

        const { name, email, password } = req.body;

        // checking user already exists or not
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" })
        }

        // validating email format & strong password
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)

        res.json({ success: true, token })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// Route for admin login
const adminLogin = async (req, res) => {
    try {

        const { email, password } = req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign(email + password, process.env.JWT_SECRET);
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}


// Kullanıcı profil bilgilerini getir
const getUserProfile = async (req, res) => {
    try {
        const { userId } = req.body

        const user = await userModel.findById(userId).select('-password')
        if (!user) {
            return res.json({ success: false, message: "Kullanıcı bulunamadı" })
        }

        res.json({ success: true, user })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Kullanıcı profil bilgilerini güncelle
const updateUserProfile = async (req, res) => {
    try {
        const { userId } = req.body
        const { name, email, phone, address, city, country } = req.body

        // E-posta benzersizlik kontrolü
        if (email) {
            const existingUser = await userModel.findOne({ email, _id: { $ne: userId } })
            if (existingUser) {
                return res.json({ success: false, message: "Bu e-posta adresi zaten kullanılıyor" })
            }
        }

        const updateData = {}
        if (name) updateData.name = name
        if (email) updateData.email = email
        if (phone) updateData.phone = phone
        if (address) updateData.address = address
        if (city) updateData.city = city
        if (country) updateData.country = country

        const user = await userModel.findByIdAndUpdate(userId, updateData, { new: true }).select('-password')
        if (!user) {
            return res.json({ success: false, message: "Kullanıcı bulunamadı" })
        }

        res.json({ success: true, message: "Profil başarıyla güncellendi", user })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Kullanıcı şifresini değiştir
const changeUserPassword = async (req, res) => {
    try {
        const { userId } = req.body
        const { currentPassword, newPassword } = req.body

        const user = await userModel.findById(userId)
        if (!user) {
            return res.json({ success: false, message: "Kullanıcı bulunamadı" })
        }

        // Mevcut şifre kontrolü
        const isMatch = await bcrypt.compare(currentPassword, user.password)
        if (!isMatch) {
            return res.json({ success: false, message: "Mevcut şifre yanlış" })
        }

        // Yeni şifre şifreleme
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, salt)

        await userModel.findByIdAndUpdate(userId, { password: hashedPassword })

        res.json({ success: true, message: "Şifre başarıyla değiştirildi" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { loginUser, registerUser, adminLogin, getUserProfile, updateUserProfile, changeUserPassword }