import Dexie,{type Table} from 'dexie';
// Browser credentials are device-bound, never stored as editable account preferences.
class AuthDB extends Dexie {kv!:Table<{key:string,value:string},string>;constructor(){super('mt40-auth-v1');this.version(1).stores({kv:'key'});}}
const authDB=new AuthDB();
function removeLegacy(key:string){try{localStorage.removeItem(key);}catch{}}
export const authStorage={
 async getItem(key:string){const row=await authDB.kv.get(key);if(row)return row.value;let old:string|null=null;try{old=localStorage.getItem(key);}catch{}if(old!==null){await authDB.kv.put({key,value:old});removeLegacy(key);}return old;},
 async setItem(key:string,value:string){await authDB.kv.put({key,value});removeLegacy(key);},
 async removeItem(key:string){removeLegacy(key);await authDB.kv.delete(key);}
};
