export interface LocalUser { id: string; name: string; email: string }
interface Credential extends LocalUser { salt: string; hash: string }
type LocalStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const key = 'ericmavora-local-accounts-v1';
const normalize = (email: string) => email.trim().toLowerCase();
function read(storage: LocalStorage): Credential[] {
  const value = storage.getItem(key);
  if (!value) return [];
  const records: unknown = JSON.parse(value);
  if (!Array.isArray(records)) throw new Error('Invalid local profile storage');
  return records;
}
async function derive(password: string, salt: string) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 310000 }, material, 256);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}
function profile(record: Credential): LocalUser { return { id: record.id, name: record.name, email: record.email }; }
export async function registerLocal(storage: LocalStorage, name: string, email: string, password: string): Promise<LocalUser> {
  email = normalize(email);
  if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) throw new Error('Invalid profile');
  if (read(storage).some(r => r.email === email)) throw new Error('Profile already exists');
  const salt = crypto.randomUUID();
  const record = { id: crypto.randomUUID(), name: name.trim(), email, salt, hash: await derive(password, salt) };
  const latest = read(storage);
  if (latest.some(r => r.email === email)) throw new Error('Profile already exists');
  storage.setItem(key, JSON.stringify([...latest, record]));
  return profile(record);
}
export async function loginLocal(storage: LocalStorage, email: string, password: string): Promise<LocalUser | null> {
  const record = read(storage).find(r => r.email === normalize(email));
  if (!record || await derive(password, record.salt) !== record.hash) return null;
  return profile(record);
}
export function deleteLocal(storage: LocalStorage, id: string) {
  const records = read(storage).filter(r => r.id !== id);
  if (records.length) storage.setItem(key, JSON.stringify(records));
  else storage.removeItem(key);
}
