import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import { User } from '../models/userModel.js';
import { File, ShareToken } from '../models/fileModel.js';
import { FileShare } from '../models/shareModel.js';
import { Note } from '../models/noteModel.js';
import { FriendRequest } from '../models/friendModel.js';

// POST /api/admin/login
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await User.findOne({
      email: email?.toLowerCase().trim(),
      role: 'admin',
    });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }
    const token = jwt.sign(
      { id: admin._id.toString(), role: 'admin' },
      process.env.JWT_SECRET || 'secret'
    );
    res.json({ token, email: admin.email, role: 'admin' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ created_at: -1 });

    const fileStats = await File.aggregate([
      {
        $group: {
          _id: '$user_id',
          file_count: { $sum: 1 },
          total_size: { $sum: '$size' },
        },
      },
    ]);

    const statsMap = new Map();
    fileStats.forEach((s) => {
      statsMap.set(s._id.toString(), s);
    });

    const result = users.map((u) => {
      const stats = statsMap.get(u._id.toString()) || { file_count: 0, total_size: 0 };
      return {
        id: u._id.toString(),
        email: u.email,
        role: u.role,
        created_at: u.created_at,
        file_count: stats.file_count,
        total_size: stats.total_size,
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/files
export const getAllFiles = async (req, res) => {
  try {
    const files = await File.find()
      .populate('user_id', 'email')
      .sort({ created_at: -1 });

    const result = files.map((f) => ({
      id: f._id.toString(),
      name: f.name,
      size: f.size,
      created_at: f.created_at,
      owner_email: f.user_id?.email || 'Unknown',
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'user' });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Clean up disk files
    const userFiles = await File.find({ user_id: user._id });
    for (const f of userFiles) {
      if (f.path && !f.path.startsWith('note:') && fs.existsSync(f.path)) {
        try {
          fs.unlinkSync(f.path);
        } catch (e) {
          console.warn('Failed to unlink file:', f.path, e.message);
        }
      }
      await ShareToken.deleteMany({ file_id: f._id });
      await FileShare.deleteMany({ file_id: f._id });
    }

    await File.deleteMany({ user_id: user._id });
    await Note.deleteMany({ user_id: user._id });
    await FriendRequest.deleteMany({
      $or: [{ sender_id: user._id }, { receiver_id: user._id }],
    });
    await FileShare.deleteMany({
      $or: [{ shared_by: user._id }, { shared_with: user._id }],
    });
    await User.deleteOne({ _id: user._id });

    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
