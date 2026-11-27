const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 0 }
}).single('picture');

module.exports = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({
        status: false,
        message: error.code === 'LIMIT_FILE_SIZE' ? 'Picture must be 2 MB or smaller.' : error.message
      });
    }
    if (error && [
      'Malformed content type',
      'Multipart: Boundary not found',
      'Malformed part header',
      'Unexpected end of file',
      'Unexpected end of form'
    ].includes(error.message)) {
      return res.status(400).json({ status: false, message: 'Malformed multipart upload.' });
    }
    if (error) return next(error);
    next();
  });
};
