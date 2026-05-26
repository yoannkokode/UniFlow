const crypto = require("crypto");
const { ApiError } = require("../utils/ApiError");

const MAX_SIGNATURE_AGE_SECONDS = 300;

const verifyFedapaySignature = (req, res, next) => {
  const secret = process.env.FEDAPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new ApiError(500, "Webhook non configure (FEDAPAY_WEBHOOK_SECRET manquant)");
  }

  const sigHeader = req.headers["x-fedapay-signature"];
  if (!sigHeader || typeof sigHeader !== "string") {
    throw new ApiError(401, "Signature webhook manquante");
  }

  const parts = {};
  for (const segment of sigHeader.split(",")) {
    const [key, value] = segment.split("=");
    if (key && value) parts[key.trim()] = value.trim();
  }

  const timestamp = parts.t;
  const signature = parts.s;
  if (!timestamp || !signature) {
    throw new ApiError(401, "Signature webhook malformee");
  }

  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(ageSeconds) || ageSeconds > MAX_SIGNATURE_AGE_SECONDS) {
    throw new ApiError(401, "Signature webhook expiree");
  }

  const rawBody = req.rawBody ? req.rawBody.toString("utf8") : "";
  const payload = timestamp + "." + rawBody;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  const sigBuf = Buffer.from(signature, "hex");
  const expBuf = Buffer.from(expected, "hex");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw new ApiError(401, "Signature webhook invalide");
  }

  next();
};

module.exports = { verifyFedapaySignature };
