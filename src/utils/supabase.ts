import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Storage helper — returns public URL of an uploaded file
export function getPublicUrl(filePath: string): string {
  const { data } = supabase.storage.from('gallery-photos').getPublicUrl(filePath);
  return data.publicUrl;
}
