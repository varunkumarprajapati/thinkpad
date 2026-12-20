const { Schema, model } = require("mongoose");
const { Unauthorized } = require("http-errors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../config/env.ts");

const { v4: uuid4 } = require("uuid");

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      required: true,
    },

    password: {
      type: String,
      trim: true,
      required: true,
    },

    avatar: {
      type: String,
      default: "none",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    resetPassword: {
      token: String,
      expiry: Date,
    },
  },

  { timestamps: true },
);

userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.token;
  delete user.password;
  delete user.__v;
  return user;
};

userSchema.statics.findByCredentials = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user || !user.isVerified) {
    throw new Unauthorized("Email & password are invalid.");
  }

  const isEqual = await bcrypt.compare(password, user.password);
  if (!isEqual) throw new Unauthorized("Email & password are invalid.");

  return user;
};

userSchema.methods.generateAuthToken = async function () {
  const jti = uuid4();
  const _id = this._id.toString();
  const token = jwt.sign({ sub: _id, jti }, env.SECRET_KEY);
  return { token, jti };
};

userSchema.methods.generateVerifyMailToken = async function () {
  const _id = this._id.toString();
  const token = jwt.sign({ _id }, env.SECRET_KEY);

  return token;
};

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 8);
  }
  next();
});

userSchema.pre("updateOne", async function (next) {
  const update = this.getUpdate();
  if (update.password) {
    update.password = await bcrypt.hash(update.password, 8);
    this.setUpdate(update);
  }
  next();
});

const User = model("User", userSchema);

module.exports = User;
