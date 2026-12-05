const User=require("../models/User");
const bcrypt = require("bcryptjs");
const jwt=require("jsonwebtoken");
const crypto=require("crypto");
const transporter=require("../config/mailer");


const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
) {
    return res.status(400).json({
        message: "Please provide valid name, email and password"
    });
}

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

      
        const hashedPassword = await bcrypt.hash(password, 10);

   
        const otp = crypto.randomInt(100000, 1000000);

      
        const otpHash = crypto
            .createHash("sha256")
            .update(otp.toString())
            .digest("hex");

  
        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            isVerified: false,
            otpHash,
            otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

       
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: normalizedEmail,
                subject: "Verify Your Task Management Account",
                html: `
                    <h2>Email Verification</h2>
                    <p>Hello ${name},</p>
                    <p>Your verification OTP is:</p>
                    <h1>${otp}</h1>
                    <p>This OTP expires in 5 minutes.</p>
                `
            });
        } catch (emailError) {
            await User.findByIdAndDelete(user._id);
            throw emailError;
        }

        return res.status(201).json({
            message: "Registration successful. Please verify your email using the OTP sent to your inbox."
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Server error during registration"
        });
    }
};


const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
    return res.status(400).json({
        message: "OTP must contain exactly 6 digits"
    });
}

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

       
        if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP has expired. Please request a new OTP."
            });
        }

      
        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(otp.toString())
            .digest("hex");

       
        if (enteredOtpHash !== user.otpHash) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

    
        user.isVerified = true;
        user.otpHash = null;
        user.otpExpiresAt = null;

        await user.save();

        return res.status(200).json({
            message: "Email verified successfully. You can now log in."
        });

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(500).json({
            message: "Server error during email verification"
        });
    }
};


const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        // Generate a new six-digit OTP
        const otp = crypto.randomInt(100000, 1000000);

        // Hash the OTP
        const otpHash = crypto
            .createHash("sha256")
            .update(otp.toString())
            .digest("hex");

        // Send the new OTP
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: normalizedEmail,
            subject: "Your New Verification OTP",
            text: `Your new OTP is ${otp}. It expires in 5 minutes.`
        });

        // Save the new OTP and expiry
        user.otpHash = otpHash;
        user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await user.save();

        return res.status(200).json({
            message: "A new OTP has been sent to your email."
        });

    } catch (error) {
        console.error("Resend OTP error:", error);

        return res.status(500).json({
            message: "Failed to resend OTP"
        });
    }
};


const forgotPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(200).json({
                message: "If the account exists, a reset OTP has been sent."
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.resetOtpHash = otpHash;
        user.resetOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
        user.isResetOtpVerified = false;

        await user.save();

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "Password Reset OTP",
            text: `Your password reset OTP is ${otp}. It expires in 5 minutes.`
        });

        res.status(200).json({
            message: "If the account exists, a reset OTP has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        res.status(500).json({
            message: "Unable to process password reset request."
        });
    }
};






const verifyResetOTP = async (req, res) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const otp = typeof req.body.otp === "string"
            ? req.body.otp.trim()
            : "";

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "OTP must contain exactly 6 digits"
            });
        }
  

        const user = await User.findOne({ email });

        if (!user || !user.resetOtpHash) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        if (
            !user.resetOtpExpiresAt ||
            user.resetOtpExpiresAt < new Date()
        ) {
            return res.status(400).json({
                message: "OTP has expired"
            });
        }

        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (enteredOtpHash !== user.resetOtpHash) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        user.isResetOtpVerified = true;
        user.resetOtpHash = null;
        user.resetOtpExpiresAt = null;

        await user.save();

        res.status(200).json({
            message: "OTP verified successfully. You can reset your password."
        });

    } catch (error) {
        console.error("Reset OTP verification error:", error);

        res.status(500).json({
            message: "Unable to verify OTP."
        });
    }
};




const resetPassword = async (req, res) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const newPassword = req.body.newPassword;

        if (!email || typeof newPassword !== "string" || !newPassword) {
            return res.status(400).json({
                message: "Email and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        // Find the user
        const user = await User.findOne({ email });

        if (!user || !user.isResetOtpVerified) {
            return res.status(403).json({
                message: "Please verify your reset OTP first"
            });
        }

        // Hash the new password
        user.password = await bcrypt.hash(newPassword, 10);

        // Clear reset OTP verification data
        user.isResetOtpVerified = false;
        user.resetOtpHash = null;
        user.resetOtpExpiresAt = null;

        // Save updated user
        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. Please log in."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            message: "Unable to reset password."
        });
    }
};



const loginUser = async (req, res) => {
    try{
        const email = req.body.email?.trim().toLowerCase();
const password = req.body.password;

        if(!email || !password){
            return res.status(400).json({
                message:"Please provide email and password"
            });
        }

        const user=await User.findOne({email});
        
        if(!user){
            return res.status(401).json({
                message:"Invalid email or password"
            });
        }

        if(!user.isVerified){
            return res.status(403).json({
                message:"Please verify your email before logging in"
            });
        }

        const isPasswordValid=await bcrypt.compare(
            password,
            user.password
        );

        if(!isPasswordValid){
            return res.status(401).json({
                message:"Invalid email or Password"
            });
        }

        const token=jwt.sign(
            {
                id:user._id,
                role:user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn:"1d"
            }
        );

        res.status(200).json({
            message:"Login successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        });

    }catch(error){
        console.error("Login error",error);

        res.status(500).json({
            message:"Server error during login"
        });
    }
}

module.exports = {
    registerUser,
    loginUser,
    verifyEmail,
    resendOTP,
    forgotPassword,
    verifyResetOTP,
    resetPassword
};