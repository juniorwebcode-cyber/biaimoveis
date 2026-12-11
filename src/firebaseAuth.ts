import {
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  linkWithCredential,
  onIdTokenChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { app, registerAuthInfoReader } from './firebase';

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

registerAuthInfoReader(() => ({
  userId: auth.currentUser?.uid,
  email: auth.currentUser?.email,
  emailVerified: auth.currentUser?.emailVerified,
  isAnonymous: auth.currentUser?.isAnonymous,
  tenantId: auth.currentUser?.tenantId,
  providerInfo:
    auth.currentUser?.providerData?.map((provider) => ({
      providerId: provider.providerId,
      email: provider.email,
    })) || [],
}));

export function subscribeToAuthTokens(
  callback: (user: User | null, token: string | null) => void
): () => void {
  return onIdTokenChanged(auth, async (user) => {
    if (!user) {
      callback(null, null);
      return;
    }
    try {
      const token = await user.getIdToken();
      callback(user, token);
    } catch {
      callback(user, null);
    }
  });
}

export async function loginAdminWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const token = await cred.user.getIdToken(true);
  return { user: cred.user, token };
}

export async function sendAdminPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function sendAdminVerification() {
  if (!auth.currentUser) {
    throw new Error('Nenhuma sessão ativa encontrada.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadAdminUser() {
  const current = auth.currentUser;
  if (!current) return { user: null, token: null, emailVerified: false };
  await current.reload();
  const token = await current.getIdToken(true);
  return {
    user: auth.currentUser,
    token,
    emailVerified: Boolean(auth.currentUser?.emailVerified),
  };
}

export async function linkOrUpdatePassword(newPassword: string): Promise<{
  mode: 'linked' | 'updated';
  user: User;
  token: string;
}> {
  const current = auth.currentUser;
  if (!current || !current.email) {
    throw new Error('Sessão expirada. Entre novamente no painel.');
  }
  const hasPasswordProvider = current.providerData.some((p) => p.providerId === 'password');
  if (hasPasswordProvider) {
    await updatePassword(current, newPassword);
    const token = await current.getIdToken(true);
    return { mode: 'updated', user: current, token };
  }
  const credential = EmailAuthProvider.credential(current.email, newPassword);
  const result = await linkWithCredential(current, credential);
  const token = await result.user.getIdToken(true);
  return { mode: 'linked', user: result.user, token };
}

export async function loginAdminWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  const token = await cred.user.getIdToken(true);
  return { user: cred.user, token };
}

export async function logoutAdmin() {
  await signOut(auth);
}
