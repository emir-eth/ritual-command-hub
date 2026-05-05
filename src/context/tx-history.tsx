"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Address } from "viem";

export type TxEntry = {
  hash: `0x${string}`;
  title: string;
  ts: number;
};

const STORAGE_PREFIX = "ritual-hub:txs:";

function loadForAddress(addr: string): TxEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + addr.toLowerCase());
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TxEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveForAddress(addr: string, entries: TxEntry[]) {
  localStorage.setItem(STORAGE_PREFIX + addr.toLowerCase(), JSON.stringify(entries));
}

type Ctx = {
  entries: TxEntry[];
  setWallet: (address: Address | undefined) => void;
  addTx: (address: Address | undefined, hash: `0x${string}`, title: string) => void;
  clearCurrent: () => void;
};

const TxHistoryContext = createContext<Ctx | null>(null);

export function TxHistoryProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWalletState] = useState<string | undefined>(undefined);
  const [entries, setEntries] = useState<TxEntry[]>([]);

  const setWallet = useCallback((address: Address | undefined) => {
    const next = address ? address.toLowerCase() : undefined;
    setWalletState(next);
  }, []);

  useEffect(() => {
    if (!wallet) {
      setEntries([]);
      return;
    }
    setEntries(loadForAddress(wallet));
  }, [wallet]);

  const addTx = useCallback(
    (address: Address | undefined, hash: `0x${string}`, title: string) => {
      if (!address) return;
      const key = address.toLowerCase();
      const base = loadForAddress(key);
      const next = [{ hash, title, ts: Date.now() }, ...base].slice(0, 200);
      saveForAddress(key, next);
      if (key === wallet) setEntries(next);
    },
    [wallet]
  );

  const clearCurrent = useCallback(() => {
    if (!wallet) return;
    saveForAddress(wallet, []);
    setEntries([]);
  }, [wallet]);

  const value = useMemo(
    () => ({ entries, setWallet, addTx, clearCurrent }),
    [entries, setWallet, addTx, clearCurrent]
  );

  return <TxHistoryContext.Provider value={value}>{children}</TxHistoryContext.Provider>;
}

export function useTxHistory() {
  const ctx = useContext(TxHistoryContext);
  if (!ctx) throw new Error("useTxHistory must be used within TxHistoryProvider");
  return ctx;
}
