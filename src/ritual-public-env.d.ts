declare global {
  interface Window {
    __RITUAL_PUBLIC_ENV__?: Record<string, string | undefined>;
  }
}

export {};
