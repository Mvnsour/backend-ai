import { supabaseAuth } from "../db/supabaseClient.js";
import {
  describeValue,
  isJsonBodyMissing,
} from "../utils/requestHelpers.js";

// Basic shape check only: Supabase owns the real email and password rules
const validateCredentials = ({ email, password }) => {
  if (typeof email !== "string" || !email.trim()) {
    return {
      field: "email",
      message: `Field "email" is required, received ${describeValue(email)}`,
    };
  }

  if (!email.includes("@") || !email.includes(".")) {
    return {
      field: "email",
      message: `Field "email" must look like an email address, received ${describeValue(email)}`,
    };
  }

  if (typeof password !== "string" || !password) {
    return {
      field: "password",
      message: `Field "password" is required, received ${describeValue(password)}`,
    };
  }

  if (password.length < 6) {
    return {
      field: "password",
      message: `Field "password" must be at least 6 characters, received ${password.length}`,
    };
  }

  return null;
};

// Maps a Supabase auth error to an HTTP status and an actionable message
const describeAuthError = (error) => {
  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return {
        status: 409,
        body: {
          field: "email",
          message: "An account already exists for this email address",
        },
      };

    case "weak_password":
      return {
        status: 400,
        body: { field: "password", message: error.message },
      };

    case "email_address_invalid":
      return {
        status: 400,
        body: {
          field: "email",
          message: "This email address was rejected by Supabase",
        },
      };

    case "invalid_credentials":
      return {
        status: 401,
        body: { message: "Wrong email or password" },
      };

    case "email_not_confirmed":
      return {
        status: 403,
        body: {
          message:
            "Email address not confirmed. Confirm it, or disable Confirm email in Authentication > Sign In / Providers > Email",
        },
      };

    case "user_banned":
      return { status: 403, body: { message: "This account is banned" } };

    case "signup_disabled":
      return {
        status: 403,
        body: { message: "Sign-ups are disabled on this Supabase project" },
      };

    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return {
        status: 429,
        body: { message: "Too many attempts, wait before retrying" },
      };

    // Unmapped code: keep Supabase's own message rather than hiding it
    default:
      return {
        status: error.status ?? 400,
        body: { code: error.code, message: error.message },
      };
  }
};

export const signUp = async (req, res) => {
  if (isJsonBodyMissing(req, res)) {
    return;
  }

  const { email, password } = req.body;

  const validationError = validateCredentials({ email, password });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { data, error } = await supabaseAuth.auth.signUp({ email, password });

  if (error) {
    const { status, body } = describeAuthError(error);
    return res.status(status).json(body);
  }

  // A null session means Confirm email is still enabled on the project
  if (!data.session) {
    return res.status(201).json({
      message:
        "Account created. Confirm the email address before signing in, or disable Confirm email in the Supabase dashboard",
      email: data.user?.email,
    });
  }

  res.status(201).json({
    email: data.user?.email,
    access_token: data.session.access_token,
    expires_at: data.session.expires_at,
  });
};

export const signIn = async (req, res) => {
  if (isJsonBodyMissing(req, res)) {
    return;
  }

  const { email, password } = req.body;

  const validationError = validateCredentials({ email, password });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const { status, body } = describeAuthError(error);
    return res.status(status).json(body);
  }

  res.status(200).json({
    email: data.user?.email,
    access_token: data.session.access_token,
    expires_at: data.session.expires_at,
  });
};

// Echoes the caller identified by the token, useful to debug a 401
export const getCurrentUser = (req, res) => {
  res.status(200).json({
    id: req.user.id,
    email: req.user.email,
  });
};
