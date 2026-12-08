import './compat';
import {authStorage} from './auth-storage';
import {createClient} from '@supabase/supabase-js';
export const cloudMode=import.meta.env.MODE==='cloud';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(cloudMode&&(!url||!key))throw Error('Thiếu cấu hình Supabase công khai.');
export const cloud=cloudMode?createClient(url,key,{auth:{storage:authStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
