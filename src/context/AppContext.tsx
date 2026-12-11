import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  fetchPublicBlogPosts,
  fetchPublicDevelopments,
  fetchPublicProperties,
  fetchSiteSettings,
} from '../services/firestoreService';
import {
  DEFAULT_SITE_SETTINGS,
  type BlogPost,
  type Development,
  type Property,
  type SiteSettings,
} from '../types';
import {
  deriveRegionalPresence,
  type RegionalPresenceSummary,
} from '../utils/regionalPresence';

const PUBLIC_CACHE_KEY = 'bia_luft_public_cache_v4';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours stale-while-revalidate

interface CachedPublicSnapshot {
  settings: SiteSettings;
  properties: Property[];
  developments: Development[];
  blogPosts: BlogPost[];
  ts: number;
}

function readCachedSnapshot(): CachedPublicSnapshot | null {
  try {
    const raw =
      localStorage.getItem(PUBLIC_CACHE_KEY) || sessionStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPublicSnapshot;
    if (!parsed || typeof parsed !== 'object' || !parsed.settings) return null;
    if (typeof parsed.ts === 'number' && Date.now() - parsed.ts > CACHE_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface AppContextValue {
  settings: SiteSettings;
  properties: Property[];
  developments: Development[];
  blogPosts: BlogPost[];
  regionalPresence: RegionalPresenceSummary;
  loadingPublic: boolean;
  publicError: string | null;
  firebaseUser: User | null;
  authReady: boolean;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  ensureAdminAuth: () => void;
  refreshPublicData: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendAdminVerificationEmail: () => Promise<void>;
  refreshCurrentUser: () => Promise<boolean>;
  linkOrUpdateAdminPassword: (newPassword: string) => Promise<'linked' | 'updated'>;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialCache = React.useMemo(() => readCachedSnapshot(), []);
  const [settings, setSettings] = useState<SiteSettings>(
    initialCache?.settings ?? DEFAULT_SITE_SETTINGS
  );
  const [properties, setProperties] = useState<Property[]>(initialCache?.properties ?? []);
  const [developments, setDevelopments] = useState<Development[]>(
    initialCache?.developments ?? []
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(initialCache?.blogPosts ?? []);
  const [loadingPublic, setLoadingPublic] = useState(!initialCache);
  const [publicError, setPublicError] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // Session token kept strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const authStartedRef = useRef(false);

  const regionalPresence = useMemo(
    () => deriveRegionalPresence(properties, developments, settings),
    [properties, developments, settings]
  );

  // Lazy-loads Firebase Auth only when visiting /admin or invoking auth
  const ensureAdminAuth = useCallback(() => {
    if (authStartedRef.current) return;
    authStartedRef.current = true;
    void import('../firebaseAuth')
      .then((mod) => {
        authUnsubRef.current = mod.subscribeToAuthTokens((user, token) => {
          setFirebaseUser(user);
          setAdminToken(token);
          setAuthReady(true);
        });
      })
      .catch(() => {
        setAuthReady(true);
      });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      ensureAdminAuth();
    }
    return () => {
      authUnsubRef.current?.();
      authUnsubRef.current = null;
    };
  }, [ensureAdminAuth]);

  const refreshPublicData = useCallback(async () => {
    setPublicError(null);
    try {
      const [loadedSettings, loadedProperties, loadedDevelopments, loadedBlogPosts] =
        await Promise.all([
          fetchSiteSettings(),
          fetchPublicProperties(120),
          fetchPublicDevelopments(60),
          fetchPublicBlogPosts(60).catch(() => [] as BlogPost[]),
        ]);
      setSettings(loadedSettings);
      setProperties(loadedProperties);
      setDevelopments(loadedDevelopments);
      setBlogPosts(loadedBlogPosts);

      try {
        localStorage.setItem(
          PUBLIC_CACHE_KEY,
          JSON.stringify({
            settings: loadedSettings,
            properties: loadedProperties,
            developments: loadedDevelopments,
            blogPosts: loadedBlogPosts,
            ts: Date.now(),
          })
        );
      } catch {
        // Ignore storage quota errors
      }

      if (loadedSettings.seoTitle) {
        document.title = loadedSettings.seoTitle;
      }
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && loadedSettings.seoDescription) {
        metaDesc.setAttribute('content', loadedSettings.seoDescription);
      }
    } catch (err) {
      console.error('Erro ao carregar dados públicos:', err);
      setPublicError('Não foi possível carregar os imóveis no momento.');
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      ensureAdminAuth();
      const mod = await import('../firebaseAuth');
      const { user, token } = await mod.loginAdminWithEmail(email, password);
      setFirebaseUser(user);
      setAdminToken(token);
    },
    [ensureAdminAuth]
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    const mod = await import('../firebaseAuth');
    await mod.sendAdminPasswordReset(email);
  }, []);

  const sendAdminVerificationEmail = useCallback(async () => {
    const mod = await import('../firebaseAuth');
    await mod.sendAdminVerification();
  }, []);

  const refreshCurrentUser = useCallback(async (): Promise<boolean> => {
    const mod = await import('../firebaseAuth');
    const res = await mod.reloadAdminUser();
    setFirebaseUser(res.user);
    setAdminToken(res.token);
    return res.emailVerified;
  }, []);

  const linkOrUpdateAdminPassword = useCallback(
    async (newPassword: string): Promise<'linked' | 'updated'> => {
      const mod = await import('../firebaseAuth');
      const res = await mod.linkOrUpdatePassword(newPassword);
      setFirebaseUser(res.user);
      setAdminToken(res.token);
      return res.mode;
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    ensureAdminAuth();
    const mod = await import('../firebaseAuth');
    const { user, token } = await mod.loginAdminWithGoogle();
    setFirebaseUser(user);
    setAdminToken(token);
  }, [ensureAdminAuth]);

  const signOutGoogle = useCallback(async () => {
    setAdminToken(null);
    const mod = await import('../firebaseAuth');
    await mod.logoutAdmin();
  }, []);

  return (
    <AppContext.Provider
      value={{
        settings,
        properties,
        developments,
        blogPosts,
        regionalPresence,
        loadingPublic,
        publicError,
        firebaseUser,
        authReady,
        adminToken,
        setAdminToken,
        ensureAdminAuth,
        refreshPublicData,
        signInWithEmail,
        sendPasswordReset,
        sendAdminVerificationEmail,
        refreshCurrentUser,
        linkOrUpdateAdminPassword,
        signInWithGoogle,
        signOutGoogle,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve ser usado dentro de AppProvider.');
  }
  return ctx;
}
