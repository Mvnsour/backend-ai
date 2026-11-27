import { supabaseAuth } from "../db/supabaseClient.js";

// Rejects a request that carries no valid Supabase access token
export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Missing Authorization header: expected 'Bearer <access_token>'",
    });
  }

  // Checked against the Auth server, so a revoked token is rejected at once
  const { data, error } = await supabaseAuth.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({
      message: "Invalid or expired access token",
    });
  }

  // Downstream handlers can read the caller from req.user
  req.user = data.user;

  next();
};
