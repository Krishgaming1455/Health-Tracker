import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://tlzymwuoedjyzpkockfe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_g2v4_kC-KLAGLpB-layAZw_Ud_aNskR';

export const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
