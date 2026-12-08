import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {defaults,type PreferenceKey,type PreferenceValues} from './music-domain';
import {cachedPreferences,queuePreference,syncPreferences,preferencePendingCount} from './preferences-store';
type Context={values:PreferenceValues,ready:boolean,status:string,set:<K extends PreferenceKey>(key:K,value:PreferenceValues[K])=>void,refresh:()=>void};
const Prefs=createContext<Context>({values:defaults,ready:false,status:'',set:()=>{},refresh:()=>{}});
export const useStudyPreferences=()=>useContext(Prefs);
export function StudyPreferencesProvider({account,children}:{account:string,children:ReactNode}){
 const [values,setValues]=useState(defaults),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang tải cài đặt…');
 const alive=useRef(true),epoch=useRef(0),timer=useRef<number|undefined>(),writes=useRef<Promise<void>>(Promise.resolve());
 async function refresh(){
  const gen=epoch.current;
  try{await writes.current.catch(()=>{});const cached=await cachedPreferences(account);if(alive.current&&epoch.current===gen){setValues(cached);setReady(true);}
   const server=await syncPreferences(account);if(alive.current&&epoch.current===gen){setValues(server);setStatus(navigator.onLine&&account!=='local-preview'?'Cài đặt đã đồng bộ':'Cài đặt offline');}
   if(alive.current&&navigator.onLine&&await preferencePendingCount(account)>0&&account!=='local-preview'){window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void refresh(),600);}
  }catch(e){if(alive.current){setStatus('Cài đặt chưa đồng bộ: '+String(e));setReady(true);}}
 }
 function set<K extends PreferenceKey>(key:K,value:PreferenceValues[K]){
  epoch.current++;setValues(v=>({...v,[key]:value}));setStatus('Đang lưu cài đặt…');
  writes.current=writes.current.catch(()=>{}).then(()=>queuePreference(account,key,value)).catch(e=>{if(alive.current)setStatus('Không lưu được cài đặt: '+String(e));throw e;});
  // Keep the rejection handled, and batch slider updates before network sync.
  void writes.current.catch(()=>{});window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void refresh(),450);
 }
 useEffect(()=>{alive.current=true;void refresh();const resume=()=>{if(!document.hidden)void refresh();};window.addEventListener('online',resume);window.addEventListener('focus',resume);const id=window.setInterval(resume,30000);return()=>{alive.current=false;window.clearTimeout(timer.current);clearInterval(id);window.removeEventListener('online',resume);window.removeEventListener('focus',resume);};},[account]);
 return <Prefs.Provider value={{values,ready,status,set,refresh:()=>void refresh()}}>{children}</Prefs.Provider>;
}
