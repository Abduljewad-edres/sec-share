import mongoose from 'mongoose';
import { User } from './userModel.js';

const fileShareSchema = new mongoose.Schema(
  {
    file_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File',
      required: true,
    },
    shared_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    shared_with: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      default: null,
    },
    seen: {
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

export const FileShare = mongoose.models.FileShare || mongoose.model('FileShare', fileShareSchema);

// Share a file with a user internally
export const createFileShare = async (fileId, sharedBy, sharedWith, message) => {
  const share = await FileShare.create({
    file_id: fileId,
    shared_by: sharedBy,
    shared_with: sharedWith,
    message: message || null,
    seen: 0,
    created_at: new Date(),
  });
  return share._id.toString();
};

// Get all files shared WITH a user (their inbox)
export const getSharedWithUser = async (userId) => {
  if (!userId) return [];
  const shares = await FileShare.find({ shared_with: userId })
    .populate('file_id')
    .populate('shared_by', 'email')
    .sort({ created_at: -1 });

  return shares
    .filter((s) => s.file_id && s.shared_by)
    .map((s) => ({
      share_id: s._id.toString(),
      message: s.message,
      seen: s.seen ? 1 : 0,
      shared_at: s.created_at,
      file_id: s.file_id._id.toString(),
      name: s.file_id.name,
      size: s.file_id.size,
      shared_by_email: s.shared_by.email,
    }));
};

// Mark a share as seen
export const markShareSeen = async (shareId, userId) => {
  if (!shareId || !mongoose.Types.ObjectId.isValid(shareId)) return;
  await FileShare.updateOne(
    { _id: shareId, shared_with: userId },
    { $set: { seen: 1 } }
  );
};

// Count unseen shares for a user
export const countUnseen = async (userId) => {
  if (!userId) return 0;
  const count = await FileShare.countDocuments({
    shared_with: userId,
    seen: 0,
  });
  return count;
};

// Get all registered users (for share picker) — exclude self
export const getAllUsers = async (excludeId) => {
  const query = {};
  if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
    query._id = { $ne: excludeId };
  }
  const users = await User.find(query).sort({ email: 1 });
  return users.map((u) => ({
    id: u._id.toString(),
    _id: u._id.toString(),
    email: u.email,
    role: u.role,
  }));
};

// Check if a file is shared with a user
export const checkFileShareAccess = async (fileId, userId) => {
  if (!fileId || !userId || !mongoose.Types.ObjectId.isValid(fileId)) return false;
  const share = await FileShare.findOne({ file_id: fileId, shared_with: userId });
  return !!share;
};
