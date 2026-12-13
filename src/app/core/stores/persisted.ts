import { effect, signal, WritableSignal } from '@angular/core';

/** A list signal mirrored to localStorage. Must be called in an injection context. */
export function persistedList<T>(key: string): WritableSignal<T[]> {
  const list = signal<T[]>(read<T>(key));
  effect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list()));
    } catch {
      // Storage may be full or blocked; the in-memory list still works.
    }
  });
  return list;
}

function read<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}
