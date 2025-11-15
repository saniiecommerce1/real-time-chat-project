import express from 'express';
import { signup, login, logout,  updateProfilePic } from '../controllers/auth.controller.js';
import { protectedRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);

router.put('/update-profile-pic', protectedRoute, updateProfilePic);

router.get('/check', protectedRoute, (req, res) => {
    res.status(200).json({ message: "Authorized", user: req.user });
});


export default router;