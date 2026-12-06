import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));const envDir=fileURLToPath(new URL('../..',import.meta.url));
export default defineConfig(({mode})=>{const env=loadEnv(mode,envDir,'VITE_');if(mode==='cloud'&&(!env.VITE_SUPABASE_URL||!env.VITE_SUPABASE_PUBLISHABLE_KEY))throw Error('Cloud build requires public Supabase configuration.');return {root,envDir,publicDir:mode==='cloud'?false:'public',plugins:[react()],server:{host:'localhost'},preview:{host:'localhost'},build:{target:['es2020','safari15','chrome90','firefox90'],outDir:'dist',emptyOutDir:true}};});
