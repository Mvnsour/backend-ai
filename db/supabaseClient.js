import { createClient } from "@supabase/supabase-js";

// Absent in production, where the host injects the variables
try {
  process.loadEnvFile();
} catch {}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Fail at boot rather than on the first request
if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in the environment",
  );
}

const serverSideOnly = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
};

// Data client: must never sign anyone in. A client holding a session sends
// that user's JWT instead of the service_role key, and RLS then applies
export const supabase = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  serverSideOnly,
);

// Separate instance for sign-up and sign-in, so their session cannot leak
// into the data client above
export const supabaseAuth = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  serverSideOnly,
);
