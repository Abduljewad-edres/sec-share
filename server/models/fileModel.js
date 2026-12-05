import mongoose from 'mongoose';
import { FileShare } from './shareModel.js';

const fileSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      default: 0,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

const shareTokenSchema = new mongoose.Schema(
  {
    file_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expires_at: {
      type: Date,
      default: null,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const File = mongoose.models.File || mongoose.model('File', fileSchema);
export const ShareToken = mongoose.models.ShareToken || mongoose.model('ShareToken', shareTokenSchema);

export const createFile = async (userId, name, filePath, size) => {
  const file = await File.create({
    user_id: userId,
    name,
    path: filePath,
    size: Number(size) || 0,
    created_at: new Date(),
  });
  return file._id.toString();
};

export const getFilesByUser = async (userId) => {
  if (!userId) return [];
  const files = await File.find({ user_id: userId }).sort({ created_at: -1 });
  return files.map((f) => ({
    id: f._id.toString(),
    _id: f._id.toString(),
    name: f.name,
    size: f.size,
    created_at: f.created_at,
  }));
};

export const deleteFile = async (id, userId) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return;
  await File.deleteOne({ _id: id, user_id: userId });
  await ShareToken.deleteMany({ file_id: id });
  await FileShare.deleteMany({ file_id: id });
};

export const findFileById = async (id) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
  const file = await File.findById(id);
  if (!file) return null;
  return {
    id: file._id.toString(),
    _id: file._id.toString(),
    user_id: file.user_id.toString(),
    name: file.name,
    path: file.path,
    size: file.size,
    created_at: file.created_at,
  };
};

// Share token helpers (public link)
export const createShareToken = async (fileId, token, expiresAt) => {
  await ShareToken.create({
    file_id: fileId,
    token,
    expires_at: expiresAt || null,
    created_at: new Date(),
  });
};

export const findShareByToken = async (token) => {
  if (!token) return null;
  const share = await ShareToken.findOne({ token }).populate('file_id');
  if (!share || !share.file_id) return null;
  return {
    id: share._id.toString(),
    _id: share._id.toString(),
    file_id: share.file_id._id.toString(),
    token: share.token,
    expires_at: share.expires_at,
    created_at: share.created_at,
    path: share.file_id.path,
    name: share.file_id.name,
  };
};
