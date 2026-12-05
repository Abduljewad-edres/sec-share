import mongoose from 'mongoose';
import { User } from './userModel.js';

const friendRequestSchema = new mongoose.Schema(
  {
    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined'],
      default: 'pending',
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

friendRequestSchema.index({ sender_id: 1, receiver_id: 1 }, { unique: true });

export const FriendRequest =
  mongoose.models.FriendRequest || mongoose.model('FriendRequest', friendRequestSchema);

export const sendRequest = async (senderId, receiverId) => {
  if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) return null;

  let req = await FriendRequest.findOne({
    sender_id: senderId,
    receiver_id: receiverId,
  });

  if (req) {
    if (req.status === 'declined') {
      req.status = 'pending';
      req.created_at = new Date();
      await req.save();
    }
    return req._id.toString();
  }

  req = await FriendRequest.create({
    sender_id: senderId,
    receiver_id: receiverId,
    status: 'pending',
    created_at: new Date(),
  });
  return req._id.toString();
};

export const respondRequest = async (id, receiverId, status) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return;
  await FriendRequest.updateOne(
    { _id: id, receiver_id: receiverId },
    { $set: { status } }
  );
};

// Requests received by this user (pending)
export const getIncomingRequests = async (userId) => {
  if (!userId) return [];
  const requests = await FriendRequest.find({ receiver_id: userId, status: 'pending' })
    .populate('sender_id', 'email name avatar')
    .sort({ created_at: -1 });

  return requests
    .filter((r) => r.sender_id)
    .map((r) => ({
      id: r._id.toString(),
      status: r.status,
      created_at: r.created_at,
      sender_id: r.sender_id._id.toString(),
      sender_email: r.sender_id.email,
      sender_name: r.sender_id.name || null,
      sender_avatar: r.sender_id.avatar || null,
    }));
};

// Requests sent by this user
export const getOutgoingRequests = async (userId) => {
  if (!userId) return [];
  const requests = await FriendRequest.find({ sender_id: userId })
    .populate('receiver_id', 'email name')
    .sort({ created_at: -1 });

  return requests
    .filter((r) => r.receiver_id)
    .map((r) => ({
      id: r._id.toString(),
      status: r.status,
      created_at: r.created_at,
      receiver_id: r.receiver_id._id.toString(),
      receiver_email: r.receiver_id.email,
      receiver_name: r.receiver_id.name || null,
    }));
};

// Accepted friends list
export const getFriends = async (userId) => {
  if (!userId) return [];
  const requests = await FriendRequest.find({
    $or: [{ sender_id: userId }, { receiver_id: userId }],
    status: 'accepted',
  })
    .populate('sender_id', 'email name avatar')
    .populate('receiver_id', 'email name avatar');

  return requests
    .map((r) => {
      const isSender = r.sender_id?._id?.toString() === userId.toString();
      const friend = isSender ? r.receiver_id : r.sender_id;
      return {
        id: friend?._id?.toString() || '',
        email: friend?.email || '',
        name: friend?.name || null,
        avatar: friend?.avatar || null,
      };
    })
    .filter((f) => f.id);
};

// All users except self, with friendship status
export const getAllUsersWithStatus = async (userId) => {
  const query = { role: 'user' };
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    query._id = { $ne: userId };
  }

  const users = await User.find(query).sort({ name: 1, email: 1 });

  const requests = await FriendRequest.find({
    $or: [{ sender_id: userId }, { receiver_id: userId }],
  });

  return users.map((u) => {
    const uId = u._id.toString();
    const req = requests.find(
      (r) =>
        (r.sender_id.toString() === userId.toString() && r.receiver_id.toString() === uId) ||
        (r.receiver_id.toString() === userId.toString() && r.sender_id.toString() === uId)
    );

    return {
      id: uId,
      email: u.email,
      name: u.name,
      avatar: u.avatar,
      created_at: u.created_at,
      request_id: req ? req._id.toString() : null,
      friend_status: req ? req.status : null,
      sender_id: req ? req.sender_id.toString() : null,
    };
  });
};
