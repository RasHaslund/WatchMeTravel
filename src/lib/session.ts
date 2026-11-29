import { createContext, useContext } from 'react';
import type { User } from './firebase';

export const SessionUser = createContext<User | null>(null);

export function useSessionUser() {
  return useContext(SessionUser);
}
