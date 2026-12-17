import express from 'express';
import {signup,login,logout,getMe} from '../controllers/authController.js'
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

//public routes
router.post('/signup',signup);
router.post('/login',login);

//protected routes
router.post('/logout',logout);
router.get('/me',authMiddleware,getMe);

export default router;