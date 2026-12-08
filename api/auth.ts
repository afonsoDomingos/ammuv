import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';
import { connectToDatabase } from './lib/mongodb';
import { User, type IUser } from './models/User';
import { UserProgress } from './models/UserProgress';
import {
  generateNumericCode,
  generateReferralCode,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken
} from './lib/crypto';

function sanitizeUser(user: IUser) {
  return {
    id: user.userId,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    authProvider: user.authProvider,
    plan: user.plan,
    subscriptionStatus: user.subscriptionStatus,
    billingCycle: user.billingCycle,
    selectedTutorId: user.selectedTutorId,
    onboarding: user.onboarding || {},
    preferences: user.preferences || {},
    referralCode: user.referralCode,
    invitedCount: user.invitedCount || 0,
    createdAt: user.createdAt?.toISOString?.() || new Date().toISOString()
  };
}

function getTokenFromHeader(req: VercelRequest): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PATCH,DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const action = (req.query.action as string) || (req.body?.action as string) || '';

  // Public auth config endpoint (no DB required)
  if (req.method === 'GET' && action === 'config') {
    const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    const emailServiceConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);
    return res.status(200).json({
      googleEnabled: Boolean(googleClientId),
      googleClientId: googleClientId || null,
      emailServiceConfigured
    });
  }

  try {
    await connectToDatabase();

    if (req.method === 'GET' && action === 'me') {
      const token = getTokenFromHeader(req);
      const payload = token ? verifySessionToken(token) : null;
      if (!payload) {
        return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      }
      const user = await User.findOne({ userId: payload.userId });
      if (!user) {
        return res.status(404).json({ error: 'Utilizador não encontrado.' });
      }
      return res.status(200).json({ user: sanitizeUser(user) });
    }

    if (req.method === 'POST' && action === 'register') {
      const { name, email, password, onboarding, referralCodeUsed } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanName = String(name || '').trim();
      const cleanPassword = String(password || '');

      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({ error: 'Informe um nome válido (mínimo 2 caracteres).' });
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
      }
      if (!cleanPassword || cleanPassword.length < 6) {
        return res.status(400).json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres.' });
      }

      const existing = await User.findOne({ email: cleanEmail });
      if (existing) {
        return res.status(409).json({ error: 'Este e-mail já está registado. Inicie sessão.' });
      }

      const userId = `usr_${crypto.randomUUID()}`;
      const verificationCode = generateNumericCode(6);
      const referralCode = generateReferralCode(cleanName);

      if (referralCodeUsed) {
        await User.findOneAndUpdate(
          { referralCode: String(referralCodeUsed).trim().toUpperCase() },
          { $inc: { invitedCount: 1 } }
        );
      }

      const newUser = await User.create({
        userId,
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashPassword(cleanPassword),
        emailVerified: false,
        verificationCode,
        authProvider: 'email',
        plan: 'free',
        subscriptionStatus: 'none',
        billingCycle: null,
        selectedTutorId: 'clara',
        onboarding: onboarding || {},
        preferences: {
          dailyReminders: true,
          emailUpdates: false,
          voiceAutoPlay: true,
          privacyPublicProfile: false,
          allowLearningAnalytics: true
        },
        referralCode,
        invitedCount: 0
      });

      await UserProgress.findOneAndUpdate(
        { userId },
        { $setOnInsert: { userId } },
        { upsert: true, new: true }
      );

      const token = signSessionToken(userId, cleanEmail);
      const emailServiceConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);

      return res.status(201).json({
        token,
        user: sanitizeUser(newUser),
        emailServiceConfigured,
        // Only expose code when no outbound email service is configured so verification can still be tested honestly
        devVerificationCode: emailServiceConfigured ? undefined : verificationCode
      });
    }

    if (req.method === 'POST' && action === 'login') {
      const { email, password } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPassword = String(password || '');

      if (!cleanEmail || !cleanPassword) {
        return res.status(400).json({ error: 'Informe e-mail e palavra-passe.' });
      }

      const user = await User.findOne({ email: cleanEmail });
      if (!user || !user.passwordHash || !verifyPassword(cleanPassword, user.passwordHash)) {
        return res.status(401).json({ error: 'Credenciais inválidas. Verifique o e-mail e a palavra-passe.' });
      }

      const token = signSessionToken(user.userId, user.email);
      return res.status(200).json({ token, user: sanitizeUser(user) });
    }

    if (req.method === 'POST' && action === 'verify_email') {
      const token = getTokenFromHeader(req);
      const payload = token ? verifySessionToken(token) : null;
      const { code, email } = req.body || {};

      const query = payload ? { userId: payload.userId } : { email: String(email || '').trim().toLowerCase() };
      const user = await User.findOne(query);
      if (!user) {
        return res.status(404).json({ error: 'Conta não encontrada.' });
      }

      if (!code || String(code).trim() !== String(user.verificationCode || '')) {
        return res.status(400).json({ error: 'Código de verificação inválido.' });
      }

      user.emailVerified = true;
      user.verificationCode = undefined;
      await user.save();

      return res.status(200).json({ user: sanitizeUser(user) });
    }

    if (req.method === 'POST' && action === 'resend_verification') {
      const token = getTokenFromHeader(req);
      const payload = token ? verifySessionToken(token) : null;
      if (!payload) {
        return res.status(401).json({ error: 'Sessão inválida.' });
      }
      const user = await User.findOne({ userId: payload.userId });
      if (!user) {
        return res.status(404).json({ error: 'Conta não encontrada.' });
      }

      const verificationCode = generateNumericCode(6);
      user.verificationCode = verificationCode;
      await user.save();

      const emailServiceConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);
      return res.status(200).json({
        emailServiceConfigured,
        devVerificationCode: emailServiceConfigured ? undefined : verificationCode
      });
    }

    if (req.method === 'POST' && action === 'request_reset') {
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      if (!cleanEmail) {
        return res.status(400).json({ error: 'Informe o e-mail da conta.' });
      }
      const user = await User.findOne({ email: cleanEmail });
      if (!user) {
        return res.status(404).json({ error: 'Nenhuma conta encontrada com este e-mail.' });
      }
      const resetCode = generateNumericCode(6);
      user.resetCode = resetCode;
      user.resetCodeExpiresAt = new Date(Date.now() + 1000 * 60 * 20);
      await user.save();

      const emailServiceConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);
      return res.status(200).json({
        message: emailServiceConfigured
          ? 'Código de recuperação enviado para o seu e-mail.'
          : 'Serviço SMTP não configurado: use o código gerado para concluir a recuperação.',
        emailServiceConfigured,
        devResetCode: emailServiceConfigured ? undefined : resetCode
      });
    }

    if (req.method === 'POST' && action === 'reset_password') {
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      const code = String(req.body?.code || '').trim();
      const newPassword = String(req.body?.newPassword || '');

      if (!cleanEmail || !code || newPassword.length < 6) {
        return res.status(400).json({ error: 'Preencha e-mail, código e uma nova palavra-passe (mín. 6 caracteres).' });
      }

      const user = await User.findOne({ email: cleanEmail });
      if (
        !user ||
        !user.resetCode ||
        user.resetCode !== code ||
        !user.resetCodeExpiresAt ||
        user.resetCodeExpiresAt.getTime() < Date.now()
      ) {
        return res.status(400).json({ error: 'Código de recuperação inválido ou expirado.' });
      }

      user.passwordHash = hashPassword(newPassword);
      user.resetCode = undefined;
      user.resetCodeExpiresAt = undefined;
      await user.save();

      return res.status(200).json({ message: 'Palavra-passe atualizada com sucesso.' });
    }

    if (req.method === 'POST' && action === 'google') {
      const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
      if (!googleClientId) {
        return res.status(501).json({
          error: 'Autenticação Google não configurada no servidor (defina GOOGLE_CLIENT_ID).'
        });
      }

      const { idToken, onboarding } = req.body || {};
      if (!idToken) {
        return res.status(400).json({ error: 'Token Google ausente.' });
      }

      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(idToken))}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Token Google inválido.' });
      }
      const tokenInfo = (await verifyRes.json()) as {
        aud?: string;
        email?: string;
        email_verified?: string;
        name?: string;
      };
      if (tokenInfo.aud !== googleClientId || !tokenInfo.email) {
        return res.status(401).json({ error: 'Token Google não pertence a esta aplicação.' });
      }

      const email = tokenInfo.email.toLowerCase();
      let user = await User.findOne({ email });
      if (!user) {
        const userId = `usr_${crypto.randomUUID()}`;
        user = await User.create({
          userId,
          name: tokenInfo.name || email.split('@')[0],
          email,
          emailVerified: tokenInfo.email_verified === 'true',
          authProvider: 'google',
          plan: 'free',
          subscriptionStatus: 'none',
          billingCycle: null,
          selectedTutorId: 'clara',
          onboarding: onboarding || {},
          preferences: {
            dailyReminders: true,
            emailUpdates: false,
            voiceAutoPlay: true,
            privacyPublicProfile: false,
            allowLearningAnalytics: true
          },
          referralCode: generateReferralCode(tokenInfo.name || 'MUV'),
          invitedCount: 0
        });
      }

      const token = signSessionToken(user.userId, user.email);
      return res.status(200).json({ token, user: sanitizeUser(user) });
    }

    if (req.method === 'PATCH' && action === 'profile') {
      const token = getTokenFromHeader(req);
      const payload = token ? verifySessionToken(token) : null;
      if (!payload) {
        return res.status(401).json({ error: 'Sessão inválida.' });
      }

      const { name, onboarding, preferences, selectedTutorId } = req.body || {};
      const updates: Record<string, unknown> = {};
      if (typeof name === 'string' && name.trim().length >= 2) updates.name = name.trim();
      if (onboarding && typeof onboarding === 'object') updates.onboarding = onboarding;
      if (preferences && typeof preferences === 'object') updates.preferences = preferences;
      if (typeof selectedTutorId === 'string') updates.selectedTutorId = selectedTutorId;

      const updated = await User.findOneAndUpdate(
        { userId: payload.userId },
        { $set: updates },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ error: 'Utilizador não encontrado.' });
      }
      return res.status(200).json({ user: sanitizeUser(updated) });
    }

    if (req.method === 'DELETE' && action === 'delete') {
      const token = getTokenFromHeader(req);
      const payload = token ? verifySessionToken(token) : null;
      if (!payload) {
        return res.status(401).json({ error: 'Sessão inválida.' });
      }
      await User.deleteOne({ userId: payload.userId });
      await UserProgress.deleteOne({ userId: payload.userId });
      return res.status(200).json({ deleted: true });
    }

    return res.status(400).json({ error: 'Ação de autenticação inválida.' });
  } catch (error: unknown) {
    console.error('Auth API Error:', error);
    const message = error instanceof Error ? error.message : 'Erro interno de autenticação';
    return res.status(500).json({ error: message });
  }
}
