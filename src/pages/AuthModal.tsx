import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, ShieldCheck, User, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  confirmPasswordReset,
  fetchAuthConfig,
  loginAccount,
  registerAccount,
  requestPasswordReset,
  resendVerificationCode,
  verifyEmailCode
} from '../services/platformApi';

export const AuthModal: React.FC = () => {
  const { authModalMode, setAuthModalMode, setUserAccount, onboarding, user } = usePlatform();

  const [name, setName] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [referralUsed, setReferralUsed] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    if (authModalMode !== 'none') {
      setError(null);
      setInfo(null);
      fetchAuthConfig().then((cfg) => {
        setGoogleEnabled(cfg.googleEnabled);
      });
    }
  }, [authModalMode]);

  if (authModalMode === 'none') return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginAccount(email, password);
      if (res.error) {
        setError(res.error);
      } else if (res.user) {
        setUserAccount(res.user);
        setAuthModalMode('none');
      }
    } catch {
      setError('Não foi possível contactar o servidor de autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await registerAccount({
        name,
        email,
        password,
        onboarding,
        referralCodeUsed: referralUsed || undefined
      });
      if (res.error) {
        setError(res.error);
      } else if (res.user) {
        setUserAccount(res.user);
        if (res.devVerificationCode) {
          setDevCodeHint(res.devVerificationCode);
        }
        setInfo(
          res.emailServiceConfigured
            ? 'Conta criada! Enviámos um código de verificação para o seu e-mail.'
            : 'Conta criada! Como não existe servidor SMTP configurado neste ambiente, use o código exibido abaixo para verificar o seu e-mail.'
        );
        setAuthModalMode('verify');
      }
    } catch {
      setError('Falha ao criar conta. Verifique se a base de dados MongoDB está acessível.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await verifyEmailCode(code, email || user?.email);
      if (res.error) {
        setError(res.error);
      } else if (res.user) {
        setUserAccount(res.user);
        setAuthModalMode('none');
      }
    } catch {
      setError('Erro ao verificar código.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await requestPasswordReset(email);
      if (res.error) {
        setError(res.error);
      } else {
        setInfo(res.message || 'Código de recuperação gerado.');
        if (res.devResetCode) setDevCodeHint(res.devResetCode);
      }
    } catch {
      setError('Erro ao solicitar recuperação.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await confirmPasswordReset(email, code, newPassword);
      if (res.error) {
        setError(res.error);
      } else {
        setInfo(res.message || 'Palavra-passe atualizada.');
        setAuthModalMode('login');
      }
    } catch {
      setError('Erro ao redefinir palavra-passe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        backgroundColor: 'rgba(15, 23, 42, 0.35)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
      onClick={() => setAuthModalMode('none')}
    >
      <div
        className="mv-card"
        style={{ width: '100%', maxWidth: 440, padding: '1.75rem', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setAuthModalMode('none')}
          className="mv-btn-ghost"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
          aria-label="Fechar"
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
          <img src="/Mascote%20Coruja%20Verde%20Feliz.png" alt="MuvLern" className="mv-brand-logo" />
          <span className="mv-brand-name">
            Muv<span>Lern</span>
          </span>
        </div>

        {error && (
          <div
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: 12,
              background: 'var(--color-danger-soft)',
              border: '1px solid var(--color-danger-border)',
              color: 'var(--color-danger)',
              fontSize: '0.84rem',
              marginBottom: '0.9rem'
            }}
          >
            {error}
          </div>
        )}

        {info && (
          <div
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: 12,
              background: 'var(--color-primary-soft)',
              border: '1px solid var(--color-primary-border)',
              color: 'var(--color-primary)',
              fontSize: '0.84rem',
              marginBottom: '0.9rem'
            }}
          >
            {info}
          </div>
        )}

        {devCodeHint && (
          <div
            style={{
              padding: '0.65rem 0.9rem',
              borderRadius: 12,
              background: 'var(--color-warning-soft)',
              border: '1px solid var(--color-warning-border)',
              color: 'var(--color-warning)',
              fontSize: '0.82rem',
              fontWeight: 600,
              marginBottom: '0.9rem'
            }}
          >
            Código de ambiente (SMTP não configurado): <strong>{devCodeHint}</strong>
          </div>
        )}

        {/* LOGIN */}
        {authModalMode === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Iniciar sessão</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 0' }}>
                Aceda ao seu plano personalizado e histórico de aprendizagem.
              </p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>E-mail</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
                <input
                  type="email"
                  required
                  className="mv-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Palavra-passe</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
                <input
                  type="password"
                  required
                  className="mv-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="mv-btn mv-btn-primary" style={{ width: '100%' }}>
              {loading ? 'A entrar...' : 'Entrar na conta'}
            </button>

            {googleEnabled && (
              <div className="mv-card-subtle" style={{ padding: '0.65rem', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                Integração Google OAuth detetada no servidor.
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setAuthModalMode('reset')}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Esqueci a palavra-passe
              </button>
              <button
                type="button"
                onClick={() => setAuthModalMode('register')}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Criar conta
              </button>
            </div>
          </form>
        )}

        {/* REGISTER */}
        {authModalMode === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Criar conta MuvLern</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 0' }}>
                Guarde o seu onboarding, progresso e sessões de IA.
              </p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Nome completo</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  required
                  className="mv-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="O seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>E-mail</label>
              <input
                type="email"
                required
                className="mv-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Palavra-passe</label>
              <input
                type="password"
                required
                minLength={6}
                className="mv-input"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>
                Código de convite (opcional)
              </label>
              <input
                type="text"
                className="mv-input"
                placeholder="Ex.: CLARA-A1B2"
                value={referralUsed}
                onChange={(e) => setReferralUsed(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading} className="mv-btn mv-btn-primary" style={{ width: '100%' }}>
              {loading ? 'A criar conta...' : 'Criar conta'}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.82rem' }}>
              Já tem conta?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Iniciar sessão
              </button>
            </div>
          </form>
        )}

        {/* VERIFY EMAIL */}
        {authModalMode === 'verify' && (
          <form onSubmit={handleVerifyEmail} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={20} color="#3545D9" />
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Verificar e-mail</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
              Introduza o código de 6 dígitos para confirmar o e-mail <strong>{email || user?.email}</strong>.
            </p>
            <input
              type="text"
              required
              className="mv-input"
              placeholder="Código de 6 dígitos"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button type="submit" disabled={loading} className="mv-btn mv-btn-primary" style={{ width: '100%' }}>
              <CheckCircle2 size={16} />
              <span>{loading ? 'A verificar...' : 'Confirmar verificação'}</span>
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <button
                type="button"
                onClick={async () => {
                  const res = await resendVerificationCode();
                  if (res.devVerificationCode) setDevCodeHint(res.devVerificationCode);
                  setInfo('Novo código gerado.');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Gerar novo código
              </button>
              <button
                type="button"
                onClick={() => setAuthModalMode('none')}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                Verificar depois
              </button>
            </div>
          </form>
        )}

        {/* PASSWORD RESET */}
        {authModalMode === 'reset' && (
          <form onSubmit={handleConfirmReset} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Recuperar palavra-passe</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 0' }}>
                Peça um código de recuperação e defina uma nova palavra-passe.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="email"
                required
                className="mv-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="button"
                onClick={handleRequestReset}
                disabled={loading || !email}
                className="mv-btn mv-btn-secondary"
              >
                Pedir código
              </button>
            </div>
            <input
              type="text"
              className="mv-input"
              placeholder="Código de recuperação"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <input
              type="password"
              minLength={6}
              className="mv-input"
              placeholder="Nova palavra-passe"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button type="submit" disabled={loading || !code || !newPassword} className="mv-btn mv-btn-primary">
              Redefinir palavra-passe
            </button>
            <button
              type="button"
              onClick={() => setAuthModalMode('login')}
              className="mv-btn mv-btn-ghost"
            >
              Voltar ao login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
