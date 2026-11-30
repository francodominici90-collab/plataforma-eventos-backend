import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  first_name: {
    type: String,
    required: function () {
      return !this.googleId;
    },
    trim: true
  },
  last_name: {
    type: String,
    required: function () {
      return !this.googleId;
    },
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true
  },
  password: {
    type: String,
    required: function () {
      return !this.googleId;
    },
    select: false
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  role: {
    type: String,
    enum: ["user", "organizer", "admin"],
    default: "user"
  }
});

const User = mongoose.model("User", userSchema);

export default User;