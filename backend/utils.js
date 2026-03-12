const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
};

exports.createJwtForUser = (userId, expiresIn) => {
  const payload = {
    user_id: userId,
  };
  const secret = process.env.JWT_SECRET;
  return jwt.sign(payload, secret, { expiresIn });
};

exports.getUserIdForJwt = (token) => {
  try {
    const secret = process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secret);

    return decoded.user_id;
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    return null;
  }
};
