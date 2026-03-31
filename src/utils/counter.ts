// Anonymous completion counter using free counter API
// No personal data collected — only a single global number is stored
const COUNTER_API = 'https://countapi.mileshilliard.com/api/v1';
const COUNTER_KEY = 'smile-oasis-dental-checks';

export async function incrementCounter(): Promise<number | null> {
  try {
    const res = await fetch(`${COUNTER_API}/hit/${COUNTER_KEY}`, { mode: 'cors' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.value ?? null;
  } catch {
    return null;
  }
}

export async function getCounter(): Promise<number | null> {
  try {
    const res = await fetch(`${COUNTER_API}/get/${COUNTER_KEY}`, { mode: 'cors' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.value ?? null;
  } catch {
    return null;
  }
}
