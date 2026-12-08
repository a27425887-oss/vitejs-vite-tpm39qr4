
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ecbfxyueogaygfxtjjpo.supabase.co';

const supabaseKey = 'sb_publishable_lqd_YFuFqzCOCeJd-Fo3hg_Fry-umF1';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
