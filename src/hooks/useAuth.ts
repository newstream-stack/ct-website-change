import { useSyncExternalStore } from 'react';
import { logout as apiLogout } from '../api/auth';
import type { AuthUser } from '../api/auth';
import { clearAllAuthStorage, getAuthSnapshot, subscribeAuth } from '../utils/authStorage';
import { subscribeToLogout } from '../utils/authEvents';

interface UseAuthReturn {
  user: AuthUser | null;
  isLoggedIn: boolean;
  logout: () => void;
}

// 所有元件共用 authStorage 這一份 session：登入、登出、401 過期都經過 authStorage 寫入並通知，
// 不需要各自持有 state 再靠事件或換頁時手動 refresh 同步。
// 其他分頁登出時只廣播事件、不共享 token，收到後清掉本分頁的 session。
function subscribe(onChange: () => void): () => void {
  const unsubscribeStorage = subscribeAuth(onChange);
  const unsubscribeLogout = subscribeToLogout(clearAllAuthStorage);
  return () => {
    unsubscribeStorage();
    unsubscribeLogout();
  };
}

const logout = () => {
  void apiLogout();
};

export function useAuth(): UseAuthReturn {
  const user = useSyncExternalStore(subscribe, getAuthSnapshot, () => null);
  return { user, isLoggedIn: user !== null, logout };
}
