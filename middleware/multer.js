import multer from "multer";

const storage = multer.diskStorage({
    filename: function (req, file, callback) {
        const timestamp = Date.now()

        // PDF dosyaları için özel isimlendirme
        if (file.mimetype === 'application/pdf') {
            const originalName = file.originalname.replace('.pdf', '')
            callback(null, `pdf_${timestamp}_${originalName}.pdf`)
        }
        // DXF dosyaları için özel isimlendirme
        else if (file.mimetype === 'application/dxf' || file.originalname.toLowerCase().endsWith('.dxf')) {
            const originalName = file.originalname.replace(/\.dxf$/i, '')
            callback(null, `dxf_${timestamp}_${originalName}.dxf`)
        }
        else {
            callback(null, file.originalname)
        }
    }
})

const fileFilter = (req, file, callback) => {
    console.log('🔍 Multer fileFilter - File info:', {
        fieldname: file.fieldname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size
    })

    // PDF dosyaları için boyut kontrolü
    if (file.mimetype === 'application/pdf') {
        if (file.size > 10 * 1024 * 1024) {
            console.log('❌ PDF file too large:', file.size)
            return callback(new Error('PDF file size must be less than 10MB'), false)
        }
    }
    // DXF dosyaları için boyut kontrolü - daha esnek kontrol
    else if (file.fieldname === 'dxfFile' || file.originalname.toLowerCase().endsWith('.dxf')) {
        if (file.size > 5 * 1024 * 1024) {
            console.log('❌ DXF file too large:', file.size)
            return callback(new Error('DXF file size must be less than 5MB'), false)
        }
        console.log('✅ DXF file accepted by multer')
    }

    callback(null, true)
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
})

export default upload