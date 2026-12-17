const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    console.error('Error:', err && err.message ? `${err.name || 'Error'}: ${err.message}` : err);

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        error.message = 'Resource not found';
        return res.status(404).json({ success: false, message: error.message });
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        error.message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
        return res.status(400).json({ success: false, message: error.message });
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({ success: false, message: messages.join(', ') });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired' });
    }

    // Multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size exceeds limit (5MB)' });
    }
    if (err.name === 'MulterError') {
        const messages = {
            LIMIT_FILE_COUNT: 'You can upload at most 5 files',
            LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
        };
        return res.status(400).json({ success: false, message: messages[err.code] || 'Upload rejected' });
    }

    // Malformed JSON or a body over the size limit
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, message: 'Malformed request body' });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ success: false, message: 'Request body is too large' });
    }

    // SQLite constraint errors (e.g. duplicate e-mail) are client errors, not crashes.
    if (/SQLITE_CONSTRAINT|UNIQUE constraint failed/i.test(err.message || '')) {
        return res.status(409).json({ success: false, message: 'This record already exists' });
    }

    const status = err.statusCode || err.status || 500;
    res.status(status).json({
        success: false,
        // 4xx messages are written for users; 5xx details stay in the server log.
        message: status < 500 ? (error.message || 'Request failed') : 'Internal Server Error',
    });
};

module.exports = errorHandler;
