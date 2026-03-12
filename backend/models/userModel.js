const moongoose = require("mongoose");

const userSchema = new moongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  jwttoken: {
    type: String,
  },
});

exports = module.exports = moongoose.model("User", userSchema);
