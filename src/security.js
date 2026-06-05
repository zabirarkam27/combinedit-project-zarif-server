const MUTATION_WINDOW_MS = 60 * 1000;
const MUTATION_LIMIT = 90;
const buckets = new Map();

function applySecurityHeaders(_, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
}

function mutationRateLimit(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }

  const key = req.ip || req.headers["x-forwarded-for"] || "unknown";
  const now = Date.now();
  const bucket = buckets.get(key) || { count: 0, resetAt: now + MUTATION_WINDOW_MS };

  if (bucket.resetAt <= now) {
    bucket.count = 0;
    bucket.resetAt = now + MUTATION_WINDOW_MS;
  }

  bucket.count += 1;
  buckets.set(key, bucket);

  if (bucket.count > MUTATION_LIMIT) {
    res.status(429).json({ message: "Too many requests. Please try again later." });
    return;
  }

  next();
}

function sanitizeObject(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }

  if (!value || typeof value !== "object" || value instanceof Date) {
    return value;
  }

  return Object.entries(value).reduce((safe, [key, nestedValue]) => {
    if (key === "_id" || key.startsWith("$") || key.includes(".")) {
      return safe;
    }

    safe[key] = sanitizeObject(nestedValue);
    return safe;
  }, {});
}

async function verifyFirebaseToken(idToken) {
  const apiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY;

  if (!apiKey) {
    throw new Error("Firebase API key is not configured on the server.");
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.users?.[0] || null;
}

function requireAdmin() {
  const admins = (process.env.ADMIN_EMAILS ||
    "zabirarkam27@gmail.com,admin.digital@card.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return async (req, res, next) => {
    try {
      const header = req.get("Authorization") || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";

      if (!token) {
        res.status(401).json({ message: "Authentication required." });
        return;
      }

      const firebaseUser = await verifyFirebaseToken(token);
      const email = firebaseUser?.email?.toLowerCase();

      if (!email || !admins.includes(email)) {
        res.status(403).json({ message: "Admin access required." });
        return;
      }

      req.adminUser = { email, uid: firebaseUser.localId };
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  applySecurityHeaders,
  mutationRateLimit,
  requireAdmin,
  sanitizeObject,
};
