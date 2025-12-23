
import { createClient } from '@supabase/supabase-js';

// Nota: Como a URL não foi fornecida, usaremos um placeholder. 
// Para que funcione, você deve substituir 'YOUR_SUPABASE_URL' pela URL do seu projeto Supabase.
const supabaseUrl = 'https://jkkwwhxgkmpgmaiy3p8wa.supabase.co'; // Inferido do prefixo da key
const supabaseKey = 'sb_publishable_LjkkwWhxgKMpGmAiy3p8WA_IimqI1pp';

export const supabase = createClient(supabaseUrl, supabaseKey);
