import { createClient } from '@supabase/supabase-js';

// Kredensial ini aman diletakkan di frontend karena hanya bisa digunakan 
// sesuai izin RLS (yang sudah kita atur) dan aturan Authentication.
const supabaseUrl = 'https://btxyflmdjzulpzzsmjzp.supabase.co';
const supabaseKey = 'sb_publishable_QQZhdpn-faSZKXfGnXd3PA_3uZ-Edtw';

export const supabase = createClient(supabaseUrl, supabaseKey);