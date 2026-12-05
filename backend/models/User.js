const mongoose=require("mongoose");

const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    otpHash:{
        type:String,
        default:null
    },
    otpExpiresAt:{
        type:Date,
        default:null
    },
    resetOtpHash: {
    type: String,
    default: null
},

resetOtpExpiresAt: {
    type: Date,
    default: null
},

isResetOtpVerified: {
    type: Boolean,
    default: false
}
},
{
    timestamps:true
});

const User=mongoose.model("User",userSchema);

module.exports=User;