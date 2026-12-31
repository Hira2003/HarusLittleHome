import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fresh, readSave, saveKey, update, type Action, type Save } from './game';

// Serialize writes so a slow earlier purchase can never overwrite a more recent one.
export function useSave() {
  const [save, setSave] = useState<Save | null>(null);
  const [problem, setProblem] = useState<'read' | 'write' | null>(null);
  const latest = useRef<Save>(fresh);
  const pending = useRef(Promise.resolve());

  const load = useCallback(async () => {
    try {
      const data = readSave(await AsyncStorage.getItem(saveKey));
      latest.current = data;
      setSave(data);
      setProblem(null);
    } catch {
      // Don't overwrite an unreadable save automatically.
      setProblem('read');
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const persist = useCallback((value: Save) => {
    pending.current = pending.current.then(async () => {
      try {
        await AsyncStorage.setItem(saveKey, JSON.stringify(value));
        setProblem(null);
      } catch {
        setProblem('write');
      }
    });
  }, []);

  const dispatch = useCallback((action: Action) => {
    const next = update(latest.current, action);
    if (next === latest.current && action.type !== 'reset') return;
    latest.current = next;
    setSave(next);
    persist(next);
  }, [persist]);
  return { save, dispatch, problem, retry: () => save ? persist(save) : void load() };
}
