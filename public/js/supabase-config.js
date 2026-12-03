

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://wknnfodrpyrybyielbri.supabase.co";

const SUPABASE_KEY = "sb_publishable_Rqx9o8HIT97I-qYMXX1L_A_kwnnvC9l";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
