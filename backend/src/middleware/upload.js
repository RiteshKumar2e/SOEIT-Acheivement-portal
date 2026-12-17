const multer = require('multer');
const path = require('path');

// Files are kept in memory and stored (compressed) in the database by the controllers.
const storage = multer.memoryStorage();

const ALLOWED_EXT = /^\.(jpeg|jpg|png|gif|pdf|doc|docx)$/;
const ALLOWED_MIME = /^(image\/(jpeg|jpg|png|gif)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document))$/;

const fileFilter = (req, file, cb) => {
    const extOk = ALLOWED_EXT.test(path.extname(file.originalname || '').toLowerCase());
    const mimeOk = ALLOWED_MIME.test(String(file.mimetype).toLowerCase());
    if (extOk && mimeOk) return cb(null, true);

    const err = new Error('Only images (JPG, PNG, GIF), PDFs, and Word documents are allowed');
    err.statusCode = 400;
    cb(err, false);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024,
        files: 5,
        fields: 60,
        fieldSize: 64 * 1024,
        parts: 70,
    },
});

module.exports = upload;
