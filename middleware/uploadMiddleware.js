// Unggah bukti pembayaran: JPG/PNG, maksimal 2 MB (REQ-TRX-02)
// Memakai memoryStorage karena Vercel tidak mengizinkan menulis file permanen.
const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (["image/jpeg", "image/png"].includes(file.mimetype)) {
            return cb(null, true);
        }
        const err = new Error("File harus JPG atau PNG");
        err.status = 400;
        cb(err);
    },
});

module.exports = upload;
