const express=require('express');
const router=express.Router();

const {
    registerUser,
    loginUser,
    verifyEmail,
    resendOTP,
    forgotPassword,
    verifyResetOTP,
    resetPassword
} = require("../controllers/authController");

router.post("/register",registerUser);
router.post("/verify-email",verifyEmail);
router.post("/login",loginUser);
router.post("/resend-otp",resendOTP);
router.post("/forgot-password", forgotPassword);

router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

module.exports = router;