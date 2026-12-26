import { liveQuery } from 'dexie';
import { useSyncExternalStore } from 'react';
import type { Snapshot } from '../domain/types';
import { db } from './db';
import { readSnapshot } from './store';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; snapshot: Snapshot };

let state: State = { status: 'loading' };

const subscribe = (onChange: () => void) => {
  const subscription = liveQuery(() => readSnapshot(db)).subscribe({
    next: (snapshot) => { state = { status: 'ready', snapshot }; onChange(); },
    error: () => { state = { status: 'error' }; onChange(); },
  });
  return () => subscription.unsubscribe();
};

export const useSnapshot = (): State => useSyncExternalStore(subscribe, () => state);
