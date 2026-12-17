import mongoose from 'mongoose'

const codingProfileSchema = new mongoose.Schema({
    platform: {
      type: String,
      required: true,
      enum: ["LeetCode", "Codeforces", "CodeChef", "GFG", "AtCoder"],
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
  },{ _id: false });

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password:{
        type: String,
        required: true,
        minlength: 8,
        select: false,
    },
    codingProfiles: {
      type: [codingProfileSchema],
      default: [],
    },
    publicProfile: {
      type: Boolean,
      default: true,
    },
},{timestamps:true});

const User = mongoose.model("User", userSchema);
export default User;