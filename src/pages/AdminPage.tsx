import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Home,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Newspaper,
  Plus,
  Settings,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  authorizeAdminUid,
  deleteBlogPostAdmin,
  deleteDevelopmentAdmin,
  deleteLeadAdmin,
  deletePropertyAdmin,
  fetchAllBlogPostsAdmin,
  fetchAllDevelopmentsAdmin,
  fetchAllLeadsAdmin,
  fetchAllPropertiesAdmin,
  fetchAuthorizedAdmins,
  revokeAdminUid,
  saveBlogPostAdmin,
  saveDevelopmentAdmin,
  savePropertyAdmin,
  saveSiteSettingsAdmin,
  updateLeadStatusAdmin,
  type AdminUserRecord,
} from '../services/firestoreService';
import type {
  BlogPost,
  BlogPostCategory,
  BlogPostStatus,
  Development,
  Lead,
  LeadStatus,
  Property,
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
  SiteSettings,
} from '../types';
import {
  MultiMediaUploader,
  SingleMediaUploader,
} from '../components/admin/MediaUploaderPanel';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  formatDatePtBR,
  getBlogCategoryLabel,
  getPurposeLabel,
  getStatusLabel,
  getTypeLabel,
  slugifyText,
} from '../utils/formatters';
import {
  BRAZILIAN_STATES,
  COMMON_CITY_SUGGESTIONS,
  inferStateForCity,
} from '../utils/regionalPresence';

type AdminTab =
  | 'dashboard'
  | 'imoveis'
  | 'empreendimentos'
  | 'blog'
  | 'leads'
  | 'configuracoes';

interface AuthStatusResponse {
  blobConfigured?: boolean;
}

function getFirebaseErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code || '');
  }
  return '';
}

function translateAuthError(err: unknown): string {
  const code = getFirebaseErrorCode(err);
  switch (code) {
    case 'auth/invalid-email':
      return 'Informe um endereço de e-mail válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Confira seus dados ou entre com Google.';
    case 'auth/operation-not-allowed':
      return 'O login por E-mail e Senha ainda não foi ativado no Firebase Console (Authentication → Sign-in method → E-mail/senha). Ative por lá ou clique em "Entrar com Google" abaixo.';
    case 'auth/unauthorized-domain':
      return 'Domínio não autorizado no Firebase Authentication. Adicione este domínio da Vercel em Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes ou clique em "Esqueci minha senha".';
    case 'auth/popup-closed-by-user':
      return 'Janela de login do Google fechada antes de concluir.';
    case 'auth/requires-recent-login':
      return 'Por segurança, saia e entre novamente antes de alterar sua senha.';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 6 caracteres.';
    case 'auth/provider-already-linked':
    case 'auth/credential-already-in-use':
      return 'Este e-mail já possui senha configurada.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Não foi possível concluir a autenticação. Tente novamente.';
  }
}

function isPermissionDeniedError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('permission-denied') ||
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('PERMISSION_DENIED')
  );
}

const EMPTY_PROPERTY_FORM: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> = {
  code: '',
  slug: '',
  title: '',
  purpose: 'venda',
  type: 'apartamento',
  status: 'rascunho',
  featured: false,
  price: 0,
  city: 'Porto Alegre',
  state: 'RS',
  neighborhood: '',
  address: '',
  showAddress: false,
  area: 0,
  bedrooms: 0,
  suites: 0,
  bathrooms: 0,
  parkingSpaces: 0,
  description: '',
  features: [],
  lifestyleTags: [],
  images: [],
  videoUrl: '',
};

const EMPTY_DEV_FORM: Omit<Development, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: '',
  title: '',
  status: 'rascunho',
  city: 'Porto Alegre',
  state: 'RS',
  neighborhood: '',
  description: '',
  additionalInfo: '',
  features: [],
  images: [],
  floorPlans: [],
  videos: [],
};

function createEmptyBlogForm(authorName = 'Beatriz Luft'): Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    slug: '',
    title: '',
    subtitle: '',
    category: 'mercado',
    status: 'rascunho',
    featured: false,
    authorName,
    publishedAt: new Date().toISOString().slice(0, 10),
    readTimeMinutes: 4,
    content: '',
    images: [],
    videos: [],
  };
}

export function AdminPage() {
  const {
    settings,
    regionalPresence,
    firebaseUser,
    authReady,
    adminToken,
    setAdminToken,
    ensureAdminAuth,
    refreshPublicData,
    signInWithEmail,
    sendPasswordReset,
    linkOrUpdateAdminPassword,
    signInWithGoogle,
    signOutGoogle,
  } = useApp();

  useEffect(() => {
    ensureAdminAuth();
  }, [ensureAdminAuth]);

  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [savingPasswordAccess, setSavingPasswordAccess] = useState(false);
  const [passwordAccessMsg, setPasswordAccessMsg] = useState<string | null>(null);
  const [passwordAccessErr, setPasswordAccessErr] = useState<string | null>(null);

  const [authorizedAdmins, setAuthorizedAdmins] = useState<AdminUserRecord[]>([]);
  const [newAdminUidInput, setNewAdminUidInput] = useState('');
  const [newAdminEmailInput, setNewAdminEmailInput] = useState('');
  const [savingAdminUid, setSavingAdminUid] = useState(false);
  const [copiedOwnUid, setCopiedOwnUid] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [properties, setProperties] = useState<Property[]>([]);
  const [developments, setDevelopments] = useState<Development[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [adminBanner, setAdminBanner] = useState<string | null>(null);

  // Property Form State
  const [editingPropertyId, setEditingPropertyId] = useState<string | undefined>(undefined);
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [propertyForm, setPropertyForm] = useState(EMPTY_PROPERTY_FORM);
  const [featuresText, setFeaturesText] = useState('');
  const [savingProperty, setSavingProperty] = useState(false);
  const [confirmDeletePropId, setConfirmDeletePropId] = useState<string | null>(null);

  // Development Form State
  const [editingDevId, setEditingDevId] = useState<string | undefined>(undefined);
  const [showDevForm, setShowDevForm] = useState(false);
  const [devForm, setDevForm] = useState(EMPTY_DEV_FORM);
  const [devFeaturesText, setDevFeaturesText] = useState('');
  const [savingDev, setSavingDev] = useState(false);
  const [confirmDeleteDevId, setConfirmDeleteDevId] = useState<string | null>(null);

  // Blog Post Form State
  const [editingPostId, setEditingPostId] = useState<string | undefined>(undefined);
  const [showPostForm, setShowPostForm] = useState(false);
  const [postForm, setPostForm] = useState(() => createEmptyBlogForm(settings.brokerName));
  const [savingPost, setSavingPost] = useState(false);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);

  // Leads Filters
  const [leadSearch, setLeadSearch] = useState('');
  const [leadFilterStatus, setLeadFilterStatus] = useState<LeadStatus | 'todos'>('todos');
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);

  // Settings Form
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [locationsText, setLocationsText] = useState(settings.locations.join(', '));
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
    setLocationsText(settings.locations.join(', '));
  }, [settings]);

  useEffect(() => {
    document.title = `Painel Administrativo · ${settings.brandName}`;
  }, [settings.brandName]);

  const loadAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AuthStatusResponse;
        setAuthStatus(data);
      }
    } catch {
      setAuthStatus({ blobConfigured: false });
    }
  }, []);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  const isFullyAuthenticated = Boolean(firebaseUser && adminToken);

  const loadAdminCollections = useCallback(async () => {
    if (!isFullyAuthenticated) return;
    setLoadingAdminData(true);
    setPermissionDenied(false);
    try {
      const [props, devs, postRows, leadRows, adminRows] = await Promise.all([
        fetchAllPropertiesAdmin(),
        fetchAllDevelopmentsAdmin(),
        fetchAllBlogPostsAdmin().catch(() => [] as BlogPost[]),
        fetchAllLeadsAdmin(),
        fetchAuthorizedAdmins().catch(() => [] as AdminUserRecord[]),
      ]);
      setProperties(props);
      setDevelopments(devs);
      setBlogPosts(postRows);
      setLeads(leadRows);
      setAuthorizedAdmins(adminRows);
    } catch (err) {
      console.error('Erro ao carregar dados do painel:', err);
      if (isPermissionDeniedError(err)) {
        setPermissionDenied(true);
        setAdminBanner(
          `A conta "${firebaseUser?.email || ''}" entrou, mas ainda precisa estar autorizada no banco de dados.`
        );
      } else {
        setAdminBanner('Não foi possível carregar os dados do painel no momento.');
      }
    } finally {
      setLoadingAdminData(false);
    }
  }, [isFullyAuthenticated, firebaseUser?.email]);

  useEffect(() => {
    void loadAdminCollections();
  }, [loadAdminCollections]);

  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithEmail(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError(null);
    setAuthNotice(null);
    const cleanedEmail = loginEmail.trim();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setAuthError('Digite seu e-mail no campo acima para receber o link de redefinição de senha.');
      return;
    }
    setAuthLoading(true);
    try {
      await sendPasswordReset(cleanedEmail);
      setAuthNotice(`Enviamos um link de redefinição de senha para ${cleanedEmail}.`);
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleConnect = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCopyUid = async () => {
    if (!firebaseUser?.uid) return;
    try {
      await navigator.clipboard.writeText(firebaseUser.uid);
      setCopiedOwnUid(true);
      window.setTimeout(() => setCopiedOwnUid(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleAuthorizeAdminUid = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = newAdminUidInput.trim();
    const email = newAdminEmailInput.trim();
    if (!uid || !email) return;
    setSavingAdminUid(true);
    setAdminBanner(null);
    try {
      await authorizeAdminUid(uid, email);
      setNewAdminUidInput('');
      setNewAdminEmailInput('');
      setAdminBanner(`Acesso liberado com sucesso para ${email}.`);
      await loadAdminCollections();
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao autorizar administrador.');
    } finally {
      setSavingAdminUid(false);
    }
  };

  const handleRevokeAdminUid = async (uid: string) => {
    try {
      await revokeAdminUid(uid);
      setAdminBanner('Permissão removida.');
      await loadAdminCollections();
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao remover administrador.');
    }
  };

  const handleSavePasswordAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordAccessMsg(null);
    setPasswordAccessErr(null);
    if (newAdminPassword.length < 6) {
      setPasswordAccessErr('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      setPasswordAccessErr('As senhas digitadas não coincidem.');
      return;
    }
    setSavingPasswordAccess(true);
    try {
      const result = await linkOrUpdateAdminPassword(newAdminPassword);
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setPasswordAccessMsg(
        result === 'linked'
          ? `Senha definida com sucesso! Agora você pode entrar direto com ${firebaseUser?.email || 'seu e-mail'} e esta senha.`
          : 'Senha de acesso atualizada com sucesso.'
      );
    } catch (err) {
      setPasswordAccessErr(translateAuthError(err));
    } finally {
      setSavingPasswordAccess(false);
    }
  };

  const handleFullSignOut = async () => {
    setAdminToken(null);
    setPermissionDenied(false);
    setAdminBanner(null);
    setAuthError(null);
    setAuthNotice(null);
    await signOutGoogle();
  };

  // Property Actions
  const openNewProperty = () => {
    setEditingPropertyId(undefined);
    setPropertyForm({
      ...EMPTY_PROPERTY_FORM,
      code: `BL-${String(properties.length + 1).padStart(3, '0')}`,
    });
    setFeaturesText('');
    setShowPropertyForm(true);
  };

  const openEditProperty = (prop: Property) => {
    setEditingPropertyId(prop.id);
    setPropertyForm({
      code: prop.code,
      slug: prop.slug,
      title: prop.title,
      purpose: prop.purpose,
      type: prop.type,
      status: prop.status,
      featured: prop.featured,
      price: prop.price,
      city: prop.city,
      state: prop.state,
      neighborhood: prop.neighborhood,
      address: prop.address,
      showAddress: prop.showAddress,
      area: prop.area,
      bedrooms: prop.bedrooms,
      suites: prop.suites,
      bathrooms: prop.bathrooms,
      parkingSpaces: prop.parkingSpaces,
      description: prop.description,
      features: prop.features,
      lifestyleTags: prop.lifestyleTags,
      images: prop.images,
      videoUrl: prop.videoUrl,
    });
    setFeaturesText(prop.features.join('\n'));
    setShowPropertyForm(true);
  };

  const handleSaveProperty = async (
    e: React.FormEvent,
    overrideStatus?: PropertyStatus
  ) => {
    e.preventDefault();
    setSavingProperty(true);
    setAdminBanner(null);
    try {
      const parsedFeatures = featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const nextStatus = overrideStatus || propertyForm.status;
      const nextSlug =
        propertyForm.slug.trim() ||
        slugifyText(`${propertyForm.title}-${propertyForm.code}`);

      const nextCity = propertyForm.city.trim() || 'Porto Alegre';
      const nextState = (propertyForm.state || inferStateForCity(nextCity) || 'RS')
        .trim()
        .toUpperCase()
        .slice(0, 2);

      await savePropertyAdmin(
        {
          ...propertyForm,
          city: nextCity,
          state: nextState,
          status: nextStatus,
          slug: nextSlug,
          features: parsedFeatures,
        },
        editingPropertyId
      );

      setShowPropertyForm(false);
      setAdminBanner('Imóvel salvo com sucesso.');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao salvar imóvel.');
    } finally {
      setSavingProperty(false);
    }
  };

  const handleQuickPropertyStatus = async (prop: Property, status: PropertyStatus) => {
    try {
      await savePropertyAdmin(
        {
          code: prop.code,
          slug: prop.slug,
          title: prop.title,
          purpose: prop.purpose,
          type: prop.type,
          status,
          featured: prop.featured,
          price: prop.price,
          city: prop.city,
          state: prop.state,
          neighborhood: prop.neighborhood,
          address: prop.address,
          showAddress: prop.showAddress,
          area: prop.area,
          bedrooms: prop.bedrooms,
          suites: prop.suites,
          bathrooms: prop.bathrooms,
          parkingSpaces: prop.parkingSpaces,
          description: prop.description,
          features: prop.features,
          lifestyleTags: prop.lifestyleTags,
          images: prop.images,
          videoUrl: prop.videoUrl,
        },
        prop.id
      );
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao atualizar status.');
    }
  };

  const handleDuplicateProperty = async (prop: Property) => {
    try {
      const newCode = `${prop.code}-CP${Math.floor(Math.random() * 90 + 10)}`;
      await savePropertyAdmin({
        code: newCode,
        slug: slugifyText(`${prop.title}-${newCode}`),
        title: `${prop.title} (Cópia)`,
        purpose: prop.purpose,
        type: prop.type,
        status: 'rascunho',
        featured: false,
        price: prop.price,
        city: prop.city,
        state: prop.state,
        neighborhood: prop.neighborhood,
        address: prop.address,
        showAddress: prop.showAddress,
        area: prop.area,
        bedrooms: prop.bedrooms,
        suites: prop.suites,
        bathrooms: prop.bathrooms,
        parkingSpaces: prop.parkingSpaces,
        description: prop.description,
        features: prop.features,
        lifestyleTags: prop.lifestyleTags,
        images: prop.images,
        videoUrl: prop.videoUrl,
      });
      setAdminBanner('Imóvel duplicado como rascunho.');
      await loadAdminCollections();
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao duplicar imóvel.');
    }
  };

  const handleDeleteProperty = async (id: string) => {
    try {
      await deletePropertyAdmin(id);
      setConfirmDeletePropId(null);
      setAdminBanner('Imóvel excluído.');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao excluir imóvel.');
    }
  };

  // Development Actions
  const openNewDev = () => {
    setEditingDevId(undefined);
    setDevForm(EMPTY_DEV_FORM);
    setDevFeaturesText('');
    setShowDevForm(true);
  };

  const openEditDev = (dev: Development) => {
    setEditingDevId(dev.id);
    setDevForm({
      slug: dev.slug,
      title: dev.title,
      status: dev.status,
      city: dev.city,
      state: dev.state,
      neighborhood: dev.neighborhood,
      description: dev.description,
      additionalInfo: dev.additionalInfo,
      features: dev.features,
      images: dev.images,
      floorPlans: dev.floorPlans,
      videos: dev.videos,
    });
    setDevFeaturesText(dev.features.join('\n'));
    setShowDevForm(true);
  };

  const handleSaveDev = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDev(true);
    setAdminBanner(null);
    try {
      const parsedFeatures = devFeaturesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const nextCity = devForm.city.trim() || 'Porto Alegre';
      const nextState = (devForm.state || inferStateForCity(nextCity) || 'RS')
        .trim()
        .toUpperCase()
        .slice(0, 2);

      await saveDevelopmentAdmin(
        {
          ...devForm,
          city: nextCity,
          state: nextState,
          slug: devForm.slug.trim() || slugifyText(devForm.title),
          features: parsedFeatures,
        },
        editingDevId
      );
      setShowDevForm(false);
      setAdminBanner('Empreendimento salvo com sucesso.');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao salvar empreendimento.');
    } finally {
      setSavingDev(false);
    }
  };

  const handleDeleteDev = async (id: string) => {
    try {
      await deleteDevelopmentAdmin(id);
      setConfirmDeleteDevId(null);
      setAdminBanner('Empreendimento excluído.');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao excluir empreendimento.');
    }
  };

  // Blog Post Actions
  const openNewPost = () => {
    setEditingPostId(undefined);
    setPostForm(createEmptyBlogForm(settings.brokerName));
    setShowPostForm(true);
  };

  const openEditPost = (post: BlogPost) => {
    setEditingPostId(post.id);
    setPostForm({
      slug: post.slug,
      title: post.title,
      subtitle: post.subtitle,
      category: post.category,
      status: post.status,
      featured: post.featured,
      authorName: post.authorName,
      publishedAt: post.publishedAt,
      readTimeMinutes: post.readTimeMinutes,
      content: post.content,
      images: post.images,
      videos: post.videos,
    });
    setShowPostForm(true);
  };

  const handleSavePost = async (
    e: React.FormEvent,
    overrideStatus?: BlogPostStatus
  ) => {
    e.preventDefault();
    setSavingPost(true);
    setAdminBanner(null);
    try {
      const nextStatus = overrideStatus || postForm.status;
      const nextSlug = postForm.slug.trim() || slugifyText(postForm.title);
      await saveBlogPostAdmin(
        {
          ...postForm,
          status: nextStatus,
          slug: nextSlug,
        },
        editingPostId
      );
      setShowPostForm(false);
      setAdminBanner(
        nextStatus === 'publicado'
          ? 'Artigo publicado no blog com sucesso.'
          : 'Artigo salvo no blog com sucesso.'
      );
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao salvar artigo.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleQuickPostStatus = async (post: BlogPost, status: BlogPostStatus) => {
    try {
      await saveBlogPostAdmin(
        {
          slug: post.slug,
          title: post.title,
          subtitle: post.subtitle,
          category: post.category,
          status,
          featured: post.featured,
          authorName: post.authorName,
          publishedAt: post.publishedAt,
          readTimeMinutes: post.readTimeMinutes,
          content: post.content,
          images: post.images,
          videos: post.videos,
        },
        post.id
      );
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao atualizar artigo.');
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await deleteBlogPostAdmin(id);
      setConfirmDeletePostId(null);
      setAdminBanner('Artigo excluído do blog.');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao excluir artigo.');
    }
  };

  // Leads Filtering
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (leadFilterStatus !== 'todos' && lead.status !== leadFilterStatus) return false;
      if (leadSearch.trim()) {
        const q = leadSearch.toLowerCase();
        return (
          lead.name.toLowerCase().includes(q) ||
          lead.phone.toLowerCase().includes(q) ||
          lead.email.toLowerCase().includes(q) ||
          lead.propertyCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [leads, leadFilterStatus, leadSearch]);

  // Save Site Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setAdminBanner(null);
    try {
      const parsedLocations = locationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await saveSiteSettingsAdmin({
        ...settingsForm,
        locations: parsedLocations.length > 0 ? parsedLocations : ['Porto Alegre/RS', 'Florianópolis/SC'],
      });
      await refreshPublicData();
      setAdminBanner('Configurações atualizadas e publicadas no site.');
    } catch (err) {
      setAdminBanner(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  // KPIs
  const stats = useMemo(() => {
    return {
      totalProperties: properties.length,
      published: properties.filter((p) => p.status === 'publicado').length,
      drafts: properties.filter((p) => p.status === 'rascunho').length,
      reserved: properties.filter((p) => p.status === 'reservado').length,
      sold: properties.filter((p) => p.status === 'vendido').length,
      rented: properties.filter((p) => p.status === 'alugado').length,
      developments: developments.length,
      blogPosts: blogPosts.length,
      publishedPosts: blogPosts.filter((p) => p.status === 'publicado').length,
      leads: leads.length,
    };
  }, [properties, developments, blogPosts, leads]);

  // ============================================================================
  // LOGIN GATE
  // ============================================================================
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#555978]">Carregando...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#DCE3EA] p-8 md:p-10 space-y-6 shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#CB8E7E] mb-2">
              {settings.brandName}
            </p>
            <h1 className="font-serif text-3xl text-[#333652]">Área Administrativa</h1>
            <p className="text-sm text-[#555978] mt-2 leading-relaxed">
              Entre com seu e-mail e senha para gerenciar imóveis, empreendimentos, fotos e leads.
            </p>
          </div>

          <form onSubmit={(e) => void handleEmailPasswordLogin(e)} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#555978] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:border-[#CB8E7E] outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#555978]"
                >
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => void handlePasswordReset()}
                  disabled={authLoading}
                  className="text-[11px] text-[#CB8E7E] hover:text-[#333652] transition-colors cursor-pointer"
                >
                  Esqueci minha senha
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#555978] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full h-12 pl-11 pr-12 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:border-[#CB8E7E] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#555978] hover:text-[#333652] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[48px] rounded-full bg-[#001F3D] text-[#F8DCBF] text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-[#CB8E7E] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{authLoading ? 'Entrando...' : 'Entrar no painel'}</span>
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#DCE3EA]" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-[0.16em] text-[#555978]">
              ou
            </span>
            <div className="flex-grow border-t border-[#DCE3EA]" />
          </div>

          <button
            type="button"
            disabled={authLoading}
            onClick={() => void handleGoogleConnect()}
            className="w-full min-h-[46px] rounded-full border border-[#001F3D] text-[#001F3D] text-xs uppercase tracking-[0.16em] hover:bg-[#001F3D] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            Entrar com Google
          </button>

          {authNotice && (
            <p
              role="status"
              className="text-xs text-[#333652] bg-[#EEF3F7] border border-[#CB8E7E] rounded-2xl p-3.5 leading-relaxed"
            >
              {authNotice}
            </p>
          )}

          {authError && (
            <p
              role="alert"
              className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl p-3.5 leading-relaxed"
            >
              {authError}
            </p>
          )}

          <div className="pt-3 border-t border-[#E5E2DA] flex items-center justify-between text-xs text-[#5E6066]">
            <Link to="/" className="hover:text-[#141517]">
              ← Voltar ao site público
            </Link>
            <span>
              Mídia: {authStatus?.blobConfigured ? 'Vercel Blob' : 'Preview Local'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED ADMIN WORKSPACE
  // ============================================================================
  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Visão geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'imoveis', label: 'Imóveis', icon: <Home className="w-4 h-4" /> },
    { id: 'empreendimentos', label: 'Empreendimentos', icon: <Building2 className="w-4 h-4" /> },
    { id: 'blog', label: 'Blog & Notícias', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'leads', label: 'Leads', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'configuracoes', label: 'Configurações', icon: <Settings className="w-4 h-4" /> },
  ];

  const toggleLifestyleTag = (tag: string) => {
    const exists = propertyForm.lifestyleTags.includes(tag);
    setPropertyForm({
      ...propertyForm,
      lifestyleTags: exists
        ? propertyForm.lifestyleTags.filter((t) => t !== tag)
        : [...propertyForm.lifestyleTags, tag],
    });
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#333652] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#001F3D] text-white shrink-0 justify-between p-6 sticky top-0 h-screen">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#F8DCBF]">Painel Admin</p>
          <p className="font-serif text-2xl mt-1">{settings.brandName}</p>

          <nav className="mt-10 space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-4 rounded-full flex items-center gap-3 text-sm transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#F8DCBF] text-[#001F3D] font-medium'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-white/10 text-xs">
          <p className="text-white/50 truncate">{firebaseUser?.email}</p>
          <p className="text-white/60">
            Mídia: {authStatus?.blobConfigured ? 'Vercel Blob ativo' : 'Preview local'}
          </p>
          <Link
            to="/"
            className="min-h-[40px] px-4 rounded-full border border-white/25 flex items-center justify-between text-white/80 hover:text-white"
          >
            <span>Ver site público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => void handleFullSignOut()}
            className="w-full min-h-[40px] px-4 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair do painel</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header & Tab Strip */}
      <div className="lg:hidden bg-[#001F3D] text-white sticky top-0 z-30 border-b border-white/10">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#F8DCBF]">Admin</p>
            <p className="font-serif text-xl">{settings.brandName}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="min-h-[40px] px-3.5 rounded-full border border-white/25 text-xs flex items-center gap-1"
            >
              <span>Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => void handleFullSignOut()}
              className="min-h-[40px] px-3.5 rounded-full bg-white/10 text-xs flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
        <div className="flex overflow-x-auto px-3 pb-2.5 gap-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[40px] px-4 rounded-full text-xs whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#F8DCBF] text-[#001F3D] font-medium'
                  : 'text-white/75 bg-white/10'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 p-5 md:p-10 max-w-[1280px] w-full mx-auto space-y-8">
        {permissionDenied && (
          <div className="bg-white rounded-3xl border border-[#CB8E7E] p-6 space-y-4 text-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B4F]">
                  Autorização necessária no banco de dados
                </p>
                <p className="text-[#141517] mt-1">
                  A conta <strong>{firebaseUser.email}</strong> (UID:{' '}
                  <code className="text-xs bg-[#F8F7F4] px-2 py-0.5 rounded-lg border border-[#E5E2DA]">
                    {firebaseUser.uid}
                  </code>
                  ) ainda não foi adicionada aos administradores autorizados.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyUid()}
                  className="min-h-[40px] px-4 rounded-full border border-[#E5E2DA] hover:border-[#141517] text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedOwnUid ? 'UID copiado' : 'Copiar UID'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogleConnect()}
                  className="min-h-[40px] px-4 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                >
                  Entrar com Google
                </button>
                <button
                  type="button"
                  onClick={() => void handleFullSignOut()}
                  className="min-h-[40px] px-4 rounded-full border border-[#E5E2DA] text-xs hover:border-[#141517] cursor-pointer"
                >
                  Trocar login
                </button>
              </div>
            </div>
            <p className="text-xs text-[#5E6066]">
              Copie o UID acima, entre uma vez com Google (<code>juniorwebcode@gmail.com</code>) e cole em{' '}
              <strong>Configurações → Administradores autorizados</strong> para liberar esta conta permanentemente.
            </p>
          </div>
        )}

        {adminBanner && !permissionDenied && (
          <div className="bg-white rounded-2xl border border-[#9A7B4F] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>{adminBanner}</span>
            <button
              type="button"
              onClick={() => setAdminBanner(null)}
              className="text-xs uppercase tracking-[0.14em] text-[#5E6066] hover:text-[#141517] cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Resumo</p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">Visão geral</h1>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('blog');
                    openNewPost();
                  }}
                  className="min-h-[44px] px-5 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#141517] hover:text-white transition-colors cursor-pointer"
                >
                  <Newspaper className="w-4 h-4" />
                  <span>Novo artigo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('imoveis');
                    openNewProperty();
                  }}
                  className="min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cadastrar imóvel</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: 'Imóveis cadastrados', value: stats.totalProperties },
                { label: 'Publicados', value: stats.published },
                { label: 'Em rascunho', value: stats.drafts },
                { label: 'Reservados', value: stats.reserved },
                { label: 'Vendidos', value: stats.sold },
                { label: 'Alugados', value: stats.rented },
                { label: 'Empreendimentos', value: stats.developments },
                { label: 'Artigos no Blog', value: stats.blogPosts },
                { label: 'Regiões ativas', value: regionalPresence.regions.length },
                { label: 'Leads recebidos', value: stats.leads },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white rounded-3xl border border-[#E5E2DA] p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#5E6066]">
                    {kpi.label}
                  </p>
                  <p className="font-serif text-4xl text-[#141517] mt-2 tabular-nums">
                    {loadingAdminData ? '—' : kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                  Presença regional sincronizada automaticamente
                </p>
                <p className="font-serif text-2xl text-[#141517] mt-1">
                  {regionalPresence.locationLabels.join(' · ')}
                </p>
                <p className="text-xs text-[#5E6066] mt-1">
                  Cada novo imóvel ou empreendimento publicado em outra cidade atualiza todo o site, filtros e assistente automaticamente.
                </p>
              </div>
              <Link
                to="/blog"
                className="min-h-[42px] px-5 rounded-full border border-[#E5E2DA] hover:border-[#141517] text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 shrink-0"
              >
                <span>Ver Blog público</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTIES */}
        {activeTab === 'imoveis' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Portfólio</p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">
                  Gerenciar imóveis
                </h1>
              </div>
              {!showPropertyForm && (
                <button
                  type="button"
                  onClick={openNewProperty}
                  className="min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo imóvel</span>
                </button>
              )}
            </div>

            {showPropertyForm ? (
              <form
                onSubmit={(e) => void handleSaveProperty(e)}
                className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DA]">
                  <h2 className="font-serif text-2xl text-[#141517]">
                    {editingPropertyId ? 'Editar imóvel' : 'Cadastrar imóvel'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowPropertyForm(false)}
                    className="min-h-[40px] px-5 rounded-full border border-[#E5E2DA] text-xs uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Código *
                    </label>
                    <input
                      type="text"
                      required
                      value={propertyForm.code}
                      onChange={(e) => setPropertyForm({ ...propertyForm, code: e.target.value })}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Título do imóvel *
                    </label>
                    <input
                      type="text"
                      required
                      value={propertyForm.title}
                      onChange={(e) => setPropertyForm({ ...propertyForm, title: e.target.value })}
                      placeholder="Ex: Apartamento com vista definida no Moinhos de Vento"
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Finalidade
                    </label>
                    <select
                      value={propertyForm.purpose}
                      onChange={(e) =>
                        setPropertyForm({
                          ...propertyForm,
                          purpose: e.target.value as PropertyPurpose,
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="venda">Venda</option>
                      <option value="aluguel">Locação</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Tipo
                    </label>
                    <select
                      value={propertyForm.type}
                      onChange={(e) =>
                        setPropertyForm({
                          ...propertyForm,
                          type: e.target.value as PropertyType,
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="apartamento">Apartamento</option>
                      <option value="casa">Casa</option>
                      <option value="cobertura">Cobertura</option>
                      <option value="terreno">Terreno</option>
                      <option value="sala-comercial">Sala comercial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Status
                    </label>
                    <select
                      value={propertyForm.status}
                      onChange={(e) =>
                        setPropertyForm({
                          ...propertyForm,
                          status: e.target.value as PropertyStatus,
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="publicado">Publicado</option>
                      <option value="reservado">Reservado</option>
                      <option value="vendido">Vendido</option>
                      <option value="alugado">Alugado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Valor (R$) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={propertyForm.price}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, price: Number(e.target.value) })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm tabular-nums focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Cidade *
                    </label>
                    <input
                      type="text"
                      required
                      list="admin-city-suggestions"
                      value={propertyForm.city}
                      placeholder="Ex: Gramado, Balneário Camboriú..."
                      onChange={(e) => {
                        const city = e.target.value;
                        const inferred = inferStateForCity(city);
                        setPropertyForm({
                          ...propertyForm,
                          city,
                          ...(inferred ? { state: inferred } : {}),
                        });
                      }}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Estado (UF) *
                    </label>
                    <select
                      value={propertyForm.state}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, state: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      {BRAZILIAN_STATES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.code} — {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      required
                      value={propertyForm.neighborhood}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, neighborhood: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Endereço (opcional)
                    </label>
                    <input
                      type="text"
                      value={propertyForm.address}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, address: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propertyForm.featured}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, featured: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#141517]"
                    />
                    <span>Exibir em Destaque na Home</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propertyForm.showAddress}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, showAddress: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#141517]"
                    />
                    <span>Autorizar exibição pública do endereço</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {[
                    { key: 'area', label: 'Área (m²)' },
                    { key: 'bedrooms', label: 'Dormitórios' },
                    { key: 'suites', label: 'Suítes' },
                    { key: 'bathrooms', label: 'Banheiros' },
                    { key: 'parkingSpaces', label: 'Vagas' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                        {field.label}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={propertyForm[field.key as keyof typeof propertyForm] as number}
                        onChange={(e) =>
                          setPropertyForm({
                            ...propertyForm,
                            [field.key]: Number(e.target.value),
                          })
                        }
                        className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm tabular-nums focus:border-[#141517] outline-none"
                      />
                    </div>
                  ))}
                </div>

                {/* Lifestyle Categories */}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-2">
                    Estilos de vida relacionados
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'area-externa', label: 'Área externa' },
                      { id: 'proximo-praia', label: 'Próximo à praia' },
                    ].map((tag) => {
                      const active = propertyForm.lifestyleTags.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleLifestyleTag(tag.id)}
                          className={`min-h-[38px] px-4 rounded-full text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#141517] text-white border-[#141517]'
                              : 'bg-[#F8F7F4] text-[#5E6066] border-[#E5E2DA] hover:border-[#141517]'
                          }`}
                        >
                          {tag.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Descrição completa
                    </label>
                    <textarea
                      rows={5}
                      value={propertyForm.description}
                      onChange={(e) =>
                        setPropertyForm({ ...propertyForm, description: e.target.value })
                      }
                      className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Características (uma por linha)
                    </label>
                    <textarea
                      rows={5}
                      value={featuresText}
                      onChange={(e) => setFeaturesText(e.target.value)}
                      placeholder={'Varanda gourmet\nOrientação solar norte\nPortaria 24h'}
                      className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                {/* Multi-Photo Upload with Compression, Reorder & Cover */}
                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Fotografias do imóvel (múltiplas, com marca d'água automática e escolha de capa)"
                    folder="imoveis"
                    items={propertyForm.images}
                    onChange={(images) => setPropertyForm({ ...propertyForm, images })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                    watermarkDefault
                    brandName={settings.brandName}
                    logoUrl={settings.logoUrl}
                  />
                </div>

                {/* Large Video Upload */}
                <div className="pt-4 border-t border-[#E5E2DA]">
                  <SingleMediaUploader
                    label="Vídeo de apresentação (opcional, aceita vídeos grandes)"
                    folder="videos"
                    accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                    isVideo
                    value={propertyForm.videoUrl}
                    onChange={(videoUrl) => setPropertyForm({ ...propertyForm, videoUrl })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                  />
                </div>

                <div className="pt-5 border-t border-[#E5E2DA] flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={savingProperty}
                    onClick={(e) => void handleSaveProperty(e, 'rascunho')}
                    className="min-h-[46px] px-6 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Salvar rascunho
                  </button>
                  <button
                    type="submit"
                    disabled={savingProperty}
                    className="min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                  >
                    {savingProperty ? 'Salvando...' : 'Salvar imóvel'}
                  </button>
                  <button
                    type="button"
                    disabled={savingProperty}
                    onClick={(e) => void handleSaveProperty(e, 'publicado')}
                    className="min-h-[46px] px-7 rounded-full bg-[#9A7B4F] text-white text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Salvar e publicar
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {properties.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 text-center">
                    <p className="font-serif text-2xl">Nenhum imóvel cadastrado</p>
                    <p className="text-sm text-[#5E6066] mt-2">
                      Clique em "Novo imóvel" para cadastrar o primeiro imóvel com fotos e vídeo.
                    </p>
                  </div>
                ) : (
                  properties.map((prop) => (
                    <div
                      key={prop.id}
                      className="bg-white rounded-3xl border border-[#E5E2DA] p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#9A7B4F]/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066]">
                          <span className="tabular-nums font-medium text-[#141517]">
                            {prop.code}
                          </span>
                          <span>·</span>
                          <span>{getPurposeLabel(prop.purpose)}</span>
                          <span>·</span>
                          <span>{getTypeLabel(prop.type)}</span>
                          <span>·</span>
                          <span className="text-[#9A7B4F] font-medium">
                            {getStatusLabel(prop.status)}
                          </span>
                          {prop.featured && (
                            <>
                              <span>·</span>
                              <span className="text-[#141517]">Destaque</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-serif text-2xl text-[#141517]">{prop.title}</h3>
                        <p className="text-sm text-[#5E6066] tabular-nums">
                          {prop.neighborhood}, {prop.city}/{prop.state} —{' '}
                          {formatCurrencyBRL(prop.price)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Alterar disponibilidade"
                          value={prop.status}
                          onChange={(e) =>
                            void handleQuickPropertyStatus(prop, e.target.value as PropertyStatus)
                          }
                          className="h-10 px-3.5 rounded-full bg-[#F8F7F4] border border-[#E5E2DA] text-xs outline-none"
                        >
                          <option value="rascunho">Rascunho</option>
                          <option value="publicado">Publicado</option>
                          <option value="reservado">Reservado</option>
                          <option value="vendido">Vendido</option>
                          <option value="alugado">Alugado</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => openEditProperty(prop)}
                          className="h-10 px-4 rounded-full border border-[#E5E2DA] text-xs inline-flex items-center gap-1.5 hover:border-[#141517] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDuplicateProperty(prop)}
                          className="h-10 px-4 rounded-full border border-[#E5E2DA] text-xs inline-flex items-center gap-1.5 hover:border-[#141517] transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Duplicar</span>
                        </button>

                        {confirmDeletePropId === prop.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteProperty(prop.id)}
                              className="h-10 px-4 rounded-full bg-red-700 text-white text-xs cursor-pointer"
                            >
                              Confirmar exclusão
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePropId(null)}
                              className="h-10 px-3.5 rounded-full border border-[#E5E2DA] text-xs cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePropId(prop.id)}
                            className="h-10 px-4 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DEVELOPMENTS */}
        {activeTab === 'empreendimentos' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Projetos</p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">
                  Gerenciar empreendimentos
                </h1>
              </div>
              {!showDevForm && (
                <button
                  type="button"
                  onClick={openNewDev}
                  className="min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo empreendimento</span>
                </button>
              )}
            </div>

            {showDevForm ? (
              <form
                onSubmit={(e) => void handleSaveDev(e)}
                className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DA]">
                  <h2 className="font-serif text-2xl">
                    {editingDevId ? 'Editar empreendimento' : 'Cadastrar empreendimento'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowDevForm(false)}
                    className="min-h-[40px] px-5 rounded-full border border-[#E5E2DA] text-xs uppercase tracking-[0.14em] hover:border-[#141517] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Nome do empreendimento *
                    </label>
                    <input
                      type="text"
                      required
                      value={devForm.title}
                      onChange={(e) => setDevForm({ ...devForm, title: e.target.value })}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Status
                    </label>
                    <select
                      value={devForm.status}
                      onChange={(e) =>
                        setDevForm({
                          ...devForm,
                          status: e.target.value as 'rascunho' | 'publicado',
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="publicado">Publicado</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Cidade *
                    </label>
                    <input
                      type="text"
                      required
                      list="admin-city-suggestions"
                      value={devForm.city}
                      placeholder="Ex: Porto Alegre, Florianópolis, Gramado..."
                      onChange={(e) => {
                        const city = e.target.value;
                        const inferred = inferStateForCity(city);
                        setDevForm({
                          ...devForm,
                          city,
                          ...(inferred ? { state: inferred } : {}),
                        });
                      }}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Estado (UF) *
                    </label>
                    <select
                      value={devForm.state}
                      onChange={(e) => setDevForm({ ...devForm, state: e.target.value })}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      {BRAZILIAN_STATES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.code} — {st.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      required
                      value={devForm.neighborhood}
                      onChange={(e) => setDevForm({ ...devForm, neighborhood: e.target.value })}
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Descrição
                    </label>
                    <textarea
                      rows={4}
                      value={devForm.description}
                      onChange={(e) => setDevForm({ ...devForm, description: e.target.value })}
                      className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Informações adicionais
                    </label>
                    <textarea
                      rows={4}
                      value={devForm.additionalInfo}
                      onChange={(e) => setDevForm({ ...devForm, additionalInfo: e.target.value })}
                      className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    Características (uma por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={devFeaturesText}
                    onChange={(e) => setDevFeaturesText(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Galeria de imagens"
                    folder="empreendimentos"
                    items={devForm.images}
                    onChange={(images) => setDevForm({ ...devForm, images })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                    watermarkDefault
                    brandName={settings.brandName}
                    logoUrl={settings.logoUrl}
                  />
                </div>

                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Plantas"
                    folder="plantas"
                    items={devForm.floorPlans}
                    onChange={(floorPlans) => setDevForm({ ...devForm, floorPlans })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                    maxDimension={2400}
                  />
                </div>

                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Vídeos"
                    folder="videos"
                    accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                    isVideo
                    items={devForm.videos}
                    onChange={(videos) => setDevForm({ ...devForm, videos })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                  />
                </div>

                <div className="pt-5 border-t border-[#E5E2DA]">
                  <button
                    type="submit"
                    disabled={savingDev}
                    className="min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                  >
                    {savingDev ? 'Salvando...' : 'Salvar empreendimento'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {developments.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 text-center">
                    <p className="font-serif text-2xl">Nenhum empreendimento cadastrado</p>
                  </div>
                ) : (
                  developments.map((dev) => (
                    <div
                      key={dev.id}
                      className="bg-white rounded-3xl border border-[#E5E2DA] p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#9A7B4F]/50 transition-colors"
                    >
                      <div>
                        <p className="text-xs text-[#9A7B4F] uppercase tracking-[0.16em]">
                          {dev.status === 'publicado' ? 'Publicado' : 'Rascunho'} · {dev.city}/
                          {dev.state}
                        </p>
                        <h3 className="font-serif text-2xl text-[#141517] mt-1">{dev.title}</h3>
                        <p className="text-sm text-[#5E6066]">{dev.neighborhood}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditDev(dev)}
                          className="h-10 px-4 rounded-full border border-[#E5E2DA] text-xs inline-flex items-center gap-1.5 hover:border-[#141517] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        {confirmDeleteDevId === dev.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteDev(dev.id)}
                              className="h-10 px-4 rounded-full bg-red-700 text-white text-xs cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDevId(null)}
                              className="h-10 px-3.5 rounded-full border border-[#E5E2DA] text-xs cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteDevId(dev.id)}
                            className="h-10 px-4 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3B: BLOG & ARTIGOS */}
        {activeTab === 'blog' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                  Jornal Imobiliário & Notícias
                </p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">
                  Gerenciar Blog
                </h1>
              </div>
              {!showPostForm && (
                <button
                  type="button"
                  onClick={openNewPost}
                  className="min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo artigo</span>
                </button>
              )}
            </div>

            {showPostForm ? (
              <form
                onSubmit={(e) => void handleSavePost(e)}
                className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DA]">
                  <h2 className="font-serif text-2xl text-[#141517]">
                    {editingPostId ? 'Editar artigo ou notícia' : 'Publicar novo artigo'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowPostForm(false)}
                    className="min-h-[40px] px-5 rounded-full border border-[#E5E2DA] text-xs uppercase tracking-[0.14em] hover:border-[#141517] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Título da notícia ou artigo *
                    </label>
                    <input
                      type="text"
                      required
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      placeholder="Ex: Panorama do mercado imobiliário de alto padrão em 2026"
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Slug URL (opcional)
                    </label>
                    <input
                      type="text"
                      value={postForm.slug}
                      onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                      placeholder="gerado-automaticamente"
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    Subtítulo / Resumo editorial
                  </label>
                  <input
                    type="text"
                    value={postForm.subtitle}
                    onChange={(e) => setPostForm({ ...postForm, subtitle: e.target.value })}
                    placeholder="Breve síntese exibida nos cards e na abertura da matéria"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Categoria
                    </label>
                    <select
                      value={postForm.category}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          category: e.target.value as BlogPostCategory,
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="mercado">Mercado Imobiliário</option>
                      <option value="noticias">Notícias & Região</option>
                      <option value="guia">Guia do Comprador</option>
                      <option value="arquitetura">Arquitetura & Design</option>
                      <option value="investimento">Investimentos</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Status
                    </label>
                    <select
                      value={postForm.status}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          status: e.target.value as BlogPostStatus,
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="publicado">Publicado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Data de publicação
                    </label>
                    <input
                      type="date"
                      value={postForm.publishedAt}
                      onChange={(e) =>
                        setPostForm({ ...postForm, publishedAt: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Autor(a)
                    </label>
                    <input
                      type="text"
                      value={postForm.authorName}
                      onChange={(e) =>
                        setPostForm({ ...postForm, authorName: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                      Leitura (min)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={postForm.readTimeMinutes}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          readTimeMinutes: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm tabular-nums focus:border-[#141517] outline-none"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postForm.featured}
                    onChange={(e) =>
                      setPostForm({ ...postForm, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#141517]"
                  />
                  <span>Destacar como reportagem principal do Blog</span>
                </label>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    Texto completo do artigo *
                  </label>
                  <textarea
                    rows={10}
                    required
                    value={postForm.content}
                    onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                    placeholder={
                      'Escreva sua matéria completa aqui.\n\nDica: use "## Subtítulo" para criar intertítulos e "> Citação" para destacar frases.'
                    }
                    className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm leading-relaxed focus:border-[#141517] outline-none resize-y"
                  />
                </div>

                {/* Device Photos to Vercel Blob */}
                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Fotografias do artigo (anexadas direto do dispositivo na Vercel Blob)"
                    folder="blog"
                    items={postForm.images}
                    onChange={(images) => setPostForm({ ...postForm, images })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                    watermarkDefault={false}
                    brandName={settings.brandName}
                    logoUrl={settings.logoUrl}
                  />
                </div>

                {/* Device Videos to Vercel Blob */}
                <div className="pt-4 border-t border-[#E5E2DA]">
                  <MultiMediaUploader
                    label="Vídeos anexados do dispositivo (salvos direto na Vercel Blob)"
                    folder="videos"
                    accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                    isVideo
                    items={postForm.videos}
                    onChange={(videos) => setPostForm({ ...postForm, videos })}
                    adminToken={adminToken || ''}
                    blobConfigured={Boolean(authStatus?.blobConfigured)}
                  />
                </div>

                <div className="pt-5 border-t border-[#E5E2DA] flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={savingPost}
                    onClick={(e) => void handleSavePost(e, 'rascunho')}
                    className="min-h-[46px] px-6 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Salvar rascunho
                  </button>
                  <button
                    type="submit"
                    disabled={savingPost}
                    className="min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                  >
                    {savingPost ? 'Salvando...' : 'Salvar artigo'}
                  </button>
                  <button
                    type="button"
                    disabled={savingPost}
                    onClick={(e) => void handleSavePost(e, 'publicado')}
                    className="min-h-[46px] px-7 rounded-full bg-[#9A7B4F] text-white text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Salvar e publicar
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {blogPosts.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 text-center">
                    <p className="font-serif text-2xl">Nenhum artigo publicado ainda</p>
                    <p className="text-sm text-[#5E6066] mt-2">
                      Clique em "Novo artigo" para publicar notícias e matérias completas com fotos e vídeos do seu dispositivo.
                    </p>
                  </div>
                ) : (
                  blogPosts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-white rounded-3xl border border-[#E5E2DA] p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#9A7B4F]/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066]">
                          <span className="text-[#9A7B4F] font-medium uppercase tracking-[0.14em]">
                            {getBlogCategoryLabel(post.category)}
                          </span>
                          <span>·</span>
                          <span>{formatDatePtBR(post.publishedAt)}</span>
                          <span>·</span>
                          <span className="text-[#141517] font-medium">
                            {post.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                          </span>
                          {post.images.length > 0 && (
                            <>
                              <span>·</span>
                              <span>{post.images.length} fotos</span>
                            </>
                          )}
                          {post.videos.length > 0 && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <Film className="w-3 h-3" />
                                {post.videos.length}{' '}
                                {post.videos.length === 1 ? 'vídeo' : 'vídeos'}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-serif text-2xl text-[#141517]">{post.title}</h3>
                        {post.subtitle && (
                          <p className="text-sm text-[#5E6066] line-clamp-1">{post.subtitle}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Status do artigo"
                          value={post.status}
                          onChange={(e) =>
                            void handleQuickPostStatus(post, e.target.value as BlogPostStatus)
                          }
                          className="h-10 px-3.5 rounded-full bg-[#F8F7F4] border border-[#E5E2DA] text-xs outline-none"
                        >
                          <option value="rascunho">Rascunho</option>
                          <option value="publicado">Publicado</option>
                        </select>

                        {post.status === 'publicado' && (
                          <Link
                            to={`/blog/${post.slug || post.id}`}
                            target="_blank"
                            className="h-10 px-4 rounded-full border border-[#E5E2DA] text-xs inline-flex items-center gap-1.5 hover:border-[#141517] transition-colors"
                          >
                            <span>Abrir</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditPost(post)}
                          className="h-10 px-4 rounded-full border border-[#E5E2DA] text-xs inline-flex items-center gap-1.5 hover:border-[#141517] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeletePostId === post.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeletePost(post.id)}
                              className="h-10 px-4 rounded-full bg-red-700 text-white text-xs cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePostId(null)}
                              className="h-10 px-3.5 rounded-full border border-[#E5E2DA] text-xs cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePostId(post.id)}
                            className="h-10 px-4 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: LEADS */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Atendimento</p>
              <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">
                Leads recebidos
              </h1>
            </div>

            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-4 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Pesquisar por nome, telefone, e-mail ou código..."
                className="flex-1 h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
              />
              <select
                value={leadFilterStatus}
                onChange={(e) => setLeadFilterStatus(e.target.value as LeadStatus | 'todos')}
                className="h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
              >
                <option value="todos">Todos os status</option>
                <option value="novo">Novo</option>
                <option value="em_atendimento">Em atendimento</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredLeads.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 text-center">
                  <p className="font-serif text-2xl">Nenhum lead encontrado</p>
                </div>
              ) : (
                filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-white rounded-3xl border border-[#E5E2DA] p-5 md:p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#9A7B4F] uppercase tracking-[0.14em]">
                          {lead.interest}
                          {lead.propertyCode ? ` · Imóvel ${lead.propertyCode}` : ''}
                        </p>
                        <h3 className="font-serif text-2xl text-[#141517] mt-1">{lead.name}</h3>
                        <p className="text-sm text-[#5E6066] mt-0.5 tabular-nums">
                          {lead.phone} {lead.email ? `· ${lead.email}` : ''}
                        </p>
                        {lead.propertyTitle && (
                          <p className="text-xs text-[#5E6066] mt-1">
                            Referência: {lead.propertyTitle}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Status do lead"
                          value={lead.status}
                          onChange={async (e) => {
                            await updateLeadStatusAdmin(lead.id, e.target.value as LeadStatus);
                            await loadAdminCollections();
                          }}
                          className="h-10 px-3.5 rounded-full bg-[#F8F7F4] border border-[#E5E2DA] text-xs outline-none"
                        >
                          <option value="novo">Novo</option>
                          <option value="em_atendimento">Em atendimento</option>
                          <option value="concluido">Concluído</option>
                        </select>

                        <a
                          href={buildWhatsAppUrl(
                            lead.phone,
                            `Olá, ${lead.name}! Aqui é Beatriz Luft da Bia Luft Imóveis.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-10 px-4 rounded-full bg-[#141517] hover:bg-[#9A7B4F] text-white text-xs inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>

                        {confirmDeleteLeadId === lead.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteLeadAdmin(lead.id);
                              setConfirmDeleteLeadId(null);
                              await loadAdminCollections();
                            }}
                            className="h-10 px-4 rounded-full bg-red-700 text-white text-xs cursor-pointer"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLeadId(lead.id)}
                            className="h-10 px-4 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 text-xs transition-colors cursor-pointer"
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#141517]/85 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] p-4 whitespace-pre-line">
                      {lead.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === 'configuracoes' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => void handleSaveSettings(e)}
              className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-6"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Personalização</p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#141517]">
                  Configurações do site
                </h1>
              </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Nome da marca
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.brandName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Nome da corretora
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.brokerName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brokerName: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E2DA] space-y-5">
              <SingleMediaUploader
                label="Logo da marca (opcional)"
                folder="config"
                value={settingsForm.logoUrl}
                onChange={(logoUrl) => setSettingsForm({ ...settingsForm, logoUrl })}
                adminToken={adminToken || ''}
                blobConfigured={Boolean(authStatus?.blobConfigured)}
                maxDimension={800}
              />

              <SingleMediaUploader
                label="Foto profissional de Beatriz Luft"
                folder="config"
                value={settingsForm.brokerPhotoUrl}
                onChange={(brokerPhotoUrl) =>
                  setSettingsForm({ ...settingsForm, brokerPhotoUrl })
                }
                adminToken={adminToken || ''}
                blobConfigured={Boolean(authStatus?.blobConfigured)}
                maxDimension={1600}
              />

              <SingleMediaUploader
                label="Imagem principal da Home (Hero)"
                folder="config"
                value={settingsForm.heroImageUrl}
                onChange={(heroImageUrl) => setSettingsForm({ ...settingsForm, heroImageUrl })}
                adminToken={adminToken || ''}
                blobConfigured={Boolean(authStatus?.blobConfigured)}
                maxDimension={2200}
              />
            </div>

            <div className="pt-4 border-t border-[#E5E2DA] space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Título principal da Home
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Subtítulo da Home
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Apresentação institucional
                </label>
                <textarea
                  rows={3}
                  required
                  value={settingsForm.aboutText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, aboutText: e.target.value })
                  }
                  className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Texto complementar (página Sobre)
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.aboutExtendedText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, aboutExtendedText: e.target.value })
                  }
                  className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E2DA] grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  WhatsApp (somente dígitos, com DDI 55)
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm tabular-nums focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Facebook
                </label>
                <input
                  type="text"
                  value={settingsForm.facebookName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookName: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Localidades padrão (usadas apenas se nenhum imóvel estiver publicado)
                </label>
                <input
                  type="text"
                  value={locationsText}
                  onChange={(e) => setLocationsText(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
                <p className="text-[11px] text-[#5E6066] mt-1">
                  Atualmente detectado pelos imóveis publicados: {regionalPresence.locationLabels.join(' · ')}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E2DA] space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  Texto do rodapé
                </label>
                <input
                  type="text"
                  value={settingsForm.footerText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerText: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  SEO — Título padrão
                </label>
                <input
                  type="text"
                  value={settingsForm.seoTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, seoTitle: e.target.value })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                  SEO — Meta descrição
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.seoDescription}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, seoDescription: e.target.value })
                  }
                  className="w-full p-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                />
              </div>
            </div>

              <div className="pt-4 border-t border-[#E5E2DA]">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#9A7B4F] transition-colors cursor-pointer"
                >
                  {savingSettings ? 'Salvando...' : 'Salvar e publicar configurações'}
                </button>
              </div>
            </form>

            {/* Acesso direto por E-mail e Senha */}
            <form
              onSubmit={(e) => void handleSavePasswordAccess(e)}
              className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-5"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                  Segurança da conta
                </p>
                <h2 className="font-serif text-2xl text-[#141517] mt-1">
                  Acesso direto por E-mail e Senha
                </h2>
                <p className="text-sm text-[#5E6066] mt-1 leading-relaxed">
                  Defina ou atualize a senha de acesso para{' '}
                  <strong className="text-[#141517]">{firebaseUser?.email}</strong> entrar neste
                  painel digitando apenas e-mail e senha.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    Nova senha (mín. 6 caracteres)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="Digite a senha desejada"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    Confirmar senha
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmAdminPassword}
                    onChange={(e) => setConfirmAdminPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>
              </div>

              {passwordAccessMsg && (
                <p
                  role="status"
                  className="text-xs text-[#141517] bg-[#F8F7F4] border border-[#9A7B4F] rounded-2xl p-3.5 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#9A7B4F] shrink-0" />
                  <span>{passwordAccessMsg}</span>
                </p>
              )}

              {passwordAccessErr && (
                <p
                  role="alert"
                  className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl p-3.5"
                >
                  {passwordAccessErr}
                </p>
              )}

              <div>
                <button
                  type="submit"
                  disabled={savingPasswordAccess}
                  className="min-h-[44px] px-7 rounded-full border border-[#141517] text-[#141517] hover:bg-[#141517] hover:text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{savingPasswordAccess ? 'Salvando...' : 'Salvar senha de acesso'}</span>
                </button>
              </div>
            </form>

            {/* Administradores autorizados por UID */}
            <form
              onSubmit={(e) => void handleAuthorizeAdminUid(e)}
              className="bg-white rounded-3xl border border-[#E5E2DA] p-6 md:p-8 space-y-5"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                  Equipe autorizada
                </p>
                <h2 className="font-serif text-2xl text-[#141517] mt-1">
                  Administradores autorizados
                </h2>
                <p className="text-sm text-[#5E6066] mt-1 leading-relaxed">
                  Libere contas adicionais de E-mail e Senha informando o UID e o e-mail do usuário criado no Firebase.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    UID do usuário
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdminUidInput}
                    onChange={(e) => setNewAdminUidInput(e.target.value)}
                    placeholder="Cole o UID do usuário"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
                    E-mail do usuário
                  </label>
                  <input
                    type="email"
                    required
                    value={newAdminEmailInput}
                    onChange={(e) => setNewAdminEmailInput(e.target.value)}
                    placeholder="admin@x.com"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm focus:border-[#141517] outline-none"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={savingAdminUid}
                  className="min-h-[44px] px-7 rounded-full border border-[#141517] text-[#141517] hover:bg-[#141517] hover:text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{savingAdminUid ? 'Liberando...' : 'Autorizar administrador'}</span>
                </button>
              </div>

              {authorizedAdmins.length > 0 && (
                <div className="pt-4 border-t border-[#E5E2DA] space-y-2">
                  {authorizedAdmins.map((adminRow) => (
                    <div
                      key={adminRow.uid}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#141517]">{adminRow.email}</p>
                        <p className="text-[#5E6066] font-mono">{adminRow.uid}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRevokeAdminUid(adminRow.uid)}
                        className="h-9 px-3.5 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      <datalist id="admin-city-suggestions">
        {COMMON_CITY_SUGGESTIONS.map((item) => (
          <option key={`${item.city}-${item.state}`} value={item.city}>
            {item.city} ({item.state})
          </option>
        ))}
      </datalist>
      </main>
    </div>
  );
}
