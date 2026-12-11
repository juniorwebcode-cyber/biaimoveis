import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_SITE_SETTINGS,
  type BlogPost,
  type Development,
  type Lead,
  type LeadStatus,
  type MediaItem,
  type Property,
  type SiteSettings,
} from '../types';
import { slugifyText } from '../utils/formatters';

const PUBLIC_STATUSES = ['publicado', 'reservado', 'vendido', 'alugado'];

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}-${Date.now()}-${rand}`);
}

function sanitizeMediaArray(items: MediaItem[], maxItems: number): MediaItem[] {
  return (items || [])
    .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
    .slice(0, maxItems)
    .map((item, idx) => ({
      url: item.url.trim().slice(0, 1000),
      alt: (item.alt || '').trim().slice(0, 240),
      isCover: Boolean(item.isCover),
      order: typeof item.order === 'number' ? item.order : idx,
    }));
}

function toTimestampMs(ts: unknown): number {
  if (!ts) return 0;
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'object' && ts !== null && 'seconds' in ts) {
    const sec = (ts as { seconds?: number }).seconds;
    return typeof sec === 'number' ? sec * 1000 : 0;
  }
  return 0;
}

// ============================================================================
// PUBLIC QUERIES
// ============================================================================

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }
    const data = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      brokerPhotoUrl: data.brokerPhotoUrl || DEFAULT_SITE_SETTINGS.brokerPhotoUrl,
      heroImageUrl: data.heroImageUrl || DEFAULT_SITE_SETTINGS.heroImageUrl,
      locations: Array.isArray(data.locations) && data.locations.length > 0
        ? data.locations
        : DEFAULT_SITE_SETTINGS.locations,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicProperties(maxLimit = 120): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', PUBLIC_STATUSES),
      limit(maxLimit)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Property, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicPropertyBySlugOrId(slugOrId: string): Promise<Property | null> {
  const list = await fetchPublicProperties(200);
  return list.find((item) => item.slug === slugOrId || item.id === slugOrId) || null;
}

export async function fetchPublicDevelopments(maxLimit = 60): Promise<Development[]> {
  const path = 'developments';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'publicado'),
      limit(maxLimit)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Development, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicDevelopmentBySlugOrId(slugOrId: string): Promise<Development | null> {
  const list = await fetchPublicDevelopments(100);
  return list.find((item) => item.slug === slugOrId || item.id === slugOrId) || null;
}

export async function fetchPublicBlogPosts(maxLimit = 60): Promise<BlogPost[]> {
  const path = 'blog_posts';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'publicado'),
      limit(maxLimit)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
    return list.sort((a, b) => {
      const dateDiff = (b.publishedAt || '').localeCompare(a.publishedAt || '');
      if (dateDiff !== 0) return dateDiff;
      return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicBlogPostBySlugOrId(slugOrId: string): Promise<BlogPost | null> {
  const list = await fetchPublicBlogPosts(100);
  return list.find((item) => item.slug === slugOrId || item.id === slugOrId) || null;
}

export async function submitLead(input: {
  name: string;
  phone: string;
  email: string;
  interest: string;
  propertyCode?: string;
  propertyTitle?: string;
  message: string;
}): Promise<string> {
  const id = generateDocId('lead');
  const path = `leads/${id}`;
  const payload = {
    name: input.name.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 40),
    email: input.email.trim().slice(0, 160),
    interest: input.interest.trim().slice(0, 120) || 'Atendimento geral',
    propertyCode: (input.propertyCode || '').trim().slice(0, 40),
    propertyTitle: (input.propertyTitle || '').trim().slice(0, 180),
    message: input.message.trim().slice(0, 2000),
    status: 'novo' as LeadStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ============================================================================
// ADMIN QUERIES & MUTATIONS
// ============================================================================

export async function fetchAllPropertiesAdmin(): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Property, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePropertyAdmin(
  property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId ? sanitizeId(existingId) : generateDocId('prop');
  const path = `properties/${id}`;
  const cleanCode = property.code.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 32) || `BL-${Date.now().toString().slice(-4)}`;
  const cleanSlug =
    slugifyText(property.slug || `${property.title}-${cleanCode}`) || `imovel-${Date.now()}`;

  const basePayload = {
    code: cleanCode,
    slug: cleanSlug,
    title: property.title.trim().slice(0, 160),
    purpose: property.purpose,
    type: property.type,
    status: property.status,
    featured: Boolean(property.featured),
    price: Math.max(0, Number(property.price) || 0),
    city: (property.city || 'Porto Alegre').trim().slice(0, 100),
    state: (property.state || (property.city === 'Florianópolis' ? 'SC' : 'RS'))
      .trim()
      .toUpperCase()
      .slice(0, 4),
    neighborhood: property.neighborhood.trim().slice(0, 100),
    address: (property.address || '').trim().slice(0, 200),
    showAddress: Boolean(property.showAddress),
    area: Math.max(0, Number(property.area) || 0),
    bedrooms: Math.min(50, Math.max(0, Number(property.bedrooms) || 0)),
    suites: Math.min(50, Math.max(0, Number(property.suites) || 0)),
    bathrooms: Math.min(50, Math.max(0, Number(property.bathrooms) || 0)),
    parkingSpaces: Math.min(100, Math.max(0, Number(property.parkingSpaces) || 0)),
    description: (property.description || '').trim().slice(0, 8000),
    features: (property.features || []).map((f) => f.trim().slice(0, 120)).filter(Boolean).slice(0, 40),
    lifestyleTags: (property.lifestyleTags || []).map((t) => t.trim().slice(0, 60)).filter(Boolean).slice(0, 10),
    images: sanitizeMediaArray(property.images, 40),
    videoUrl: (property.videoUrl || '').trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'properties', id), basePayload);
    } else {
      await setDoc(doc(db, 'properties', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePropertyAdmin(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `properties/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'properties', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllDevelopmentsAdmin(): Promise<Development[]> {
  const path = 'developments';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Development, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDevelopmentAdmin(
  dev: Omit<Development, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId ? sanitizeId(existingId) : generateDocId('emp');
  const path = `developments/${id}`;
  const cleanSlug = slugifyText(dev.slug || dev.title) || `empreendimento-${Date.now()}`;

  const basePayload = {
    slug: cleanSlug,
    title: dev.title.trim().slice(0, 160),
    status: dev.status,
    city: (dev.city || 'Porto Alegre').trim().slice(0, 100),
    state: (dev.state || (dev.city === 'Florianópolis' ? 'SC' : 'RS'))
      .trim()
      .toUpperCase()
      .slice(0, 4),
    neighborhood: dev.neighborhood.trim().slice(0, 100),
    description: (dev.description || '').trim().slice(0, 8000),
    additionalInfo: (dev.additionalInfo || '').trim().slice(0, 4000),
    features: (dev.features || []).map((f) => f.trim().slice(0, 120)).filter(Boolean).slice(0, 40),
    images: sanitizeMediaArray(dev.images, 40),
    floorPlans: sanitizeMediaArray(dev.floorPlans, 20),
    videos: sanitizeMediaArray(dev.videos, 10),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'developments', id), basePayload);
    } else {
      await setDoc(doc(db, 'developments', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteDevelopmentAdmin(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `developments/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'developments', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllBlogPostsAdmin(): Promise<BlogPost[]> {
  const path = 'blog_posts';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBlogPostAdmin(
  post: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId ? sanitizeId(existingId) : generateDocId('post');
  const path = `blog_posts/${id}`;
  const cleanSlug = slugifyText(post.slug || post.title) || `artigo-${Date.now()}`;
  const contentClean = (post.content || '').trim().slice(0, 20000);
  const wordCount = contentClean.split(/\s+/).filter(Boolean).length;
  const computedReadTime = Math.min(120, Math.max(1, Number(post.readTimeMinutes) || Math.ceil(wordCount / 180) || 2));

  const basePayload = {
    slug: cleanSlug,
    title: post.title.trim().slice(0, 180),
    subtitle: (post.subtitle || '').trim().slice(0, 320),
    category: post.category || 'mercado',
    authorName: (post.authorName || 'Beatriz Luft').trim().slice(0, 100),
    status: post.status,
    featured: Boolean(post.featured),
    publishedAt: (post.publishedAt || new Date().toISOString().slice(0, 10)).trim().slice(0, 32),
    readTimeMinutes: computedReadTime,
    content: contentClean,
    images: sanitizeMediaArray(post.images, 40),
    videos: sanitizeMediaArray(post.videos, 10),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'blog_posts', id), basePayload);
    } else {
      await setDoc(doc(db, 'blog_posts', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteBlogPostAdmin(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `blog_posts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'blog_posts', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllLeadsAdmin(): Promise<Lead[]> {
  const path = 'leads';
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) }));
    return list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateLeadStatusAdmin(id: string, status: LeadStatus): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `leads/${cleanId}`;
  try {
    await updateDoc(doc(db, 'leads', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadAdmin(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `leads/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'leads', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettingsAdmin(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  const payload = {
    brandName: (settings.brandName || 'Bia Luft Imóveis').trim().slice(0, 100),
    brokerName: (settings.brokerName || 'Beatriz Luft').trim().slice(0, 100),
    logoUrl: (settings.logoUrl || '').trim().slice(0, 1000),
    brokerPhotoUrl: (settings.brokerPhotoUrl || '').trim().slice(0, 1000),
    heroImageUrl: (settings.heroImageUrl || DEFAULT_SITE_SETTINGS.heroImageUrl).trim().slice(0, 1000),
    heroTitle: (settings.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle).trim().slice(0, 180),
    heroSubtitle: (settings.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle).trim().slice(0, 280),
    aboutText: (settings.aboutText || DEFAULT_SITE_SETTINGS.aboutText).trim().slice(0, 2000),
    aboutExtendedText: (settings.aboutExtendedText || '').trim().slice(0, 4000),
    whatsappNumber: (settings.whatsappNumber || '5551983159920').replace(/\D/g, '').slice(0, 24) || '5551983159920',
    instagramUrl: (settings.instagramUrl || 'https://www.instagram.com/bialuftimoveis/').trim().slice(0, 300),
    facebookName: (settings.facebookName || 'Beatriz Luft').trim().slice(0, 120),
    locations: (settings.locations || ['Porto Alegre/RS', 'Florianópolis/SC'])
      .map((l) => l.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 10),
    footerText: (settings.footerText || DEFAULT_SITE_SETTINGS.footerText).trim().slice(0, 400),
    seoTitle: (settings.seoTitle || DEFAULT_SITE_SETTINGS.seoTitle).trim().slice(0, 120),
    seoDescription: (settings.seoDescription || DEFAULT_SITE_SETTINGS.seoDescription).trim().slice(0, 320),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'site'), payload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  createdAt?: unknown;
}

export async function fetchAuthorizedAdmins(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      uid: d.id,
      ...(d.data() as Omit<AdminUserRecord, 'uid'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function authorizeAdminUid(uid: string, email: string): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: (email || '').trim().slice(0, 160),
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminUid(uid: string): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `admins/${cleanUid}`;
  try {
    await deleteDoc(doc(db, 'admins', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

