import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from both project root and server directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  process.env.MONGODB_URL ||
  process.env.MONGO_URL ||
  process.env.MONGODB_LINK ||
  process.env.MONGO_LINK ||
  process.env.DB_LINK ||
  process.env.DATABASE_URL ||
  process.env.DB_URI ||
  process.env.MONGODB_CONNECTION_STRING ||
  process.env.MONGO_CONNECTION_STRING ||
  'mongodb://127.0.0.1:27017/secureshare';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    await seedAdmin();
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
  }
};

const seedAdmin = async () => {
  try {
    const { User } = await import('../models/userModel.js');
    const bcrypt = (await import('bcrypt')).default;
    const adminEmail = 'admin@gmail.com';
    const adminPassword = '123456';

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const existing = await User.findOne({ email: adminEmail });

    if (!existing) {
      await User.create({
        email: adminEmail,
        password: hashedPassword,
        name: 'Admin',
        role: 'admin',
        created_at: new Date(),
      });
      console.log('✅ Default admin user (admin@gmail.com) created');
    } else {
      existing.password = hashedPassword;
      existing.role = 'admin';
      await existing.save();
      console.log('✅ Default admin user (admin@gmail.com) password updated');
    }
  } catch (err) {
    console.error('Admin seeding error:', err.message);
  }
};

export default mongoose;
