import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      default: null,
    },
    avatar: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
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

export const User = mongoose.models.User || mongoose.model('User', userSchema);

export const createUser = async (email, password, name = null, avatar = null) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    name,
    avatar,
    role: 'user',
    created_at: new Date(),
  });
  return user._id.toString();
};

export const findUserByEmail = async (email) => {
  if (!email) return null;
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return null;
  return {
    id: user._id.toString(),
    _id: user._id.toString(),
    email: user.email,
    password: user.password,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
    created_at: user.created_at,
  };
};

export const findUserById = async (id) => {
  if (!id) return null;
  let user = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    user = await User.findById(id);
  }
  if (!user) {
    user = await User.findOne({ _id: id }).catch(() => null);
  }
  if (!user) return null;
  return {
    id: user._id.toString(),
    _id: user._id.toString(),
    email: user.email,
    password: user.password,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
    created_at: user.created_at,
  };
};

export const updateUserProfile = async (id, { name, avatar }) => {
  if (!id) return;
  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (avatar !== undefined) updateData.avatar = avatar;

  if (mongoose.Types.ObjectId.isValid(id)) {
    await User.findByIdAndUpdate(id, { $set: updateData });
  } else {
    await User.updateOne({ _id: id }, { $set: updateData });
  }
};
