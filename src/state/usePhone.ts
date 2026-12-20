import { useEffect, useState } from 'react';

export const PHONE_QUERY = '(max-width: 760px)';

/** True on phone-sized screens. Phone layouts split long screens into steps instead of scrolling. */
export function usePhone(): boolean {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(PHONE_QUERY).matches;
  const [phone, setPhone] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(PHONE_QUERY);
    if (!mq) return;
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return phone;
}
