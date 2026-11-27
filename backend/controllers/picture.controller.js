const fs = require('fs/promises');
const { randomUUID } = require('crypto');
const sharp = require('sharp');
const Employee = require('../models/Employee');
const logger = require('../config/logger');
const { uploadDir, picturePath, removePicture } = require('../utils/pictures');

exports.requireOwner = async (req, res, next) => {
  try {
    const employee = await Employee.exists({ _id: req.params.eid, user: req.user.userId });
    if (!employee) {
      return res.status(404).json({ status: false, message: 'Employee not found or unauthorized access.' });
    }
    next();
  } catch (error) {
    next(error);
  }
};

exports.uploadPicture = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ status: false, message: 'A picture file is required.' });
  }

  const buffer = req.file.buffer;
  const isPng = buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  const isJpeg = buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'));
  const format = isPng && req.file.mimetype === 'image/png' ? 'png'
    : isJpeg && req.file.mimetype === 'image/jpeg' ? 'jpeg' : null;
  if (!format) {
    return res.status(400).json({ status: false, message: 'Picture must be a JPEG or PNG with a matching content type.' });
  }

  let data;
  try {
    const image = sharp(buffer, { failOn: 'error', limitInputPixels: 16000000 });
    const metadata = await image.metadata();
    if (metadata.format !== format) {
      return res.status(400).json({ status: false, message: 'Picture must be a JPEG or PNG with a matching content type.' });
    }
    data = await image.rotate().toFormat(format).toBuffer();
  } catch (error) {
    logger.warn(`Invalid picture upload: ${error.message}`);
    return res.status(400).json({ status: false, message: 'Picture is invalid or exceeds the image dimensions limit.' });
  }

  if (data.length > 8 * 1024 * 1024) {
    return res.status(400).json({ status: false, message: 'Processed picture is too large.' });
  }

  const filename = `${randomUUID()}.${format === 'jpeg' ? 'jpg' : 'png'}`;
  const filePath = picturePath(filename);
  let fileCreated = false;
  try {
    await fs.mkdir(uploadDir, { recursive: true });
    const file = await fs.open(filePath, 'wx');
    fileCreated = true;
    try {
      await file.writeFile(data);
    } finally {
      await file.close();
    }
  } catch (error) {
    if (fileCreated) {
      try {
        await fs.unlink(filePath);
      } catch (cleanupError) {
        if (cleanupError.code !== 'ENOENT') {
          logger.error(`Could not clean up failed picture upload ${filename}: ${cleanupError.message}`);
        }
      }
    }
    return next(error);
  }

  let previous;
  try {
    previous = await Employee.findOneAndUpdate(
      { _id: req.params.eid, user: req.user.userId },
      { picture: filename },
      { returnDocument: 'before' }
    );
  } catch (error) {
    logger.error(`Picture upload ${filename} may need manual cleanup after database error: ${error.message}`);
    return next(error);
  }

  if (!previous) {
    try {
      await removePicture(filename);
    } catch (error) {
      logger.error(`Could not clean up picture ${filename}: ${error.message}`);
      return next(error);
    }
    return res.status(404).json({ status: false, message: 'Employee not found or unauthorized access.' });
  }

  try {
    await removePicture(previous.picture);
  } catch (error) {
    logger.error(`Could not remove replaced picture ${previous.picture}: ${error.message}`);
    return res.status(500).json({ status: false, message: 'Picture was updated, but the previous picture could not be removed.' });
  }

  logger.info('Employee picture updated', { employeeId: req.params.eid });
  return res.status(200).json({ status: true, message: 'Picture updated successfully.' });
};

exports.getPicture = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.eid, user: req.user.userId });
    if (!employee || !employee.picture) {
      return res.status(404).json({ status: false, message: 'Picture not found or unauthorized access.' });
    }

    const data = await fs.readFile(picturePath(employee.picture));
    res.set('Cache-Control', 'no-store');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.type(employee.picture.endsWith('.png') ? 'image/png' : 'image/jpeg');
    return res.send(data);
  } catch (error) {
    return next(error);
  }
};
