
import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

// SUPABASE PROJECT URL
const SUPABASE_URL =
"https://yuuhurkldaetcyahyywq.supabase.co";

// SUPABASE PUBLISHABLE KEY
const SUPABASE_KEY =
"sb_publishable_VKlQxAa6rokVGvkX6VTbhw_3UmazQxf";

// CREATE CLIENT
export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
