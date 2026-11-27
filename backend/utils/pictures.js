const fs = require('fs/promises');
const path = require('path');

const uploadDir = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');

function picturePath(filename) {
  if (!/^[a-f0-9-]{36}\.(jpg|png)$/.test(filename)) {
    throw new Error('Invalid stored picture filename');
  }
  return path.join(uploadDir, filename);
}

async function removePicture(filename) {
  if (filename) {
    await fs.unlink(picturePath(filename));
  }
}

module.exports = { uploadDir, picturePath, removePicture };
