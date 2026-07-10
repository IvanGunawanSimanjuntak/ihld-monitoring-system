const express = require('express');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js'); 

const app = express();
app.use(express.json());

// 1. Inisialisasi API Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
console.log('⚡ Berhasil menginisialisasi API Supabase Cloud');

// 2. Endpoint API untuk Web Dashboard
app.get('/api/orders', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders_ihld')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Error saat fetch data:', err);
    res.status(500).send('Server Error saat mengambil data');
  }
});

// 3. Jalankan Server Web
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server Web berjalan di port ${PORT}`);
});