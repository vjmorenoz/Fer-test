import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://lwrwbijtbceibmiezltm.supabase.co";
const SUPABASE_KEY = "sb_publishable_JGOjkgAEjZAQN1NSv6MkVA_jkuICJA6";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
