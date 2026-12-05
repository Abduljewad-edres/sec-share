import express from 'express';
import { register, login, getMe, updateProfile, avatarUpload } from '../controllers/authController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/register', avatarUpload.single('avatar'), register);
router.post('/login', login);
router.get('/me', auth, getMe);
router.patch('/profile', auth, avatarUpload.single('avatar'), updateProfile);

export default router;
