
import { createClient } from '@supabase/supabase-js';

const url = 'https://vpsepxavikibjvmrqwsf.supabase.co';
const key = 'sb_publishable_rcPYlBe73J74nUByouVjKQ_hR77vFdO';

const supabase = createClient(url, key);

async function checkConnection() {
    console.log('Testing connection to:', url);
    const { data, error } = await supabase.from('companies').select('count', { count: 'exact', head: true });

    if (error) {
        console.error('Connection failed or table missing:', error.message);
        if (error.code === '42P01') {
            console.log('Success! Connected but table "companies" does not exist yet (expected).');
        }
    } else {
        console.log('Success! Connected and found companies table.');
    }
}

checkConnection();
