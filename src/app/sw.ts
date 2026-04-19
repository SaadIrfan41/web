import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist, NetworkOnly, NetworkFirst } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // DO NOT CACHE Auth, Admin, or Payment APIs
      matcher: ({ url }) => 
        url.pathname.startsWith('/api/auth') || 
        url.pathname.startsWith('/api/admin') || 
        url.pathname.startsWith('/api/payments'),
      handler: new NetworkOnly(),
    },
    {
      // CACHE MENU DATA
      matcher: ({ url }) => url.pathname.startsWith('/api/menu'),
      handler: new NetworkFirst({
        cacheName: "menu-data-cache",
      }),
    },
    // STATIC ASSETS AND DEFAULT CACHE
    ...defaultCache,
  ],
});

serwist.addEventListeners();
