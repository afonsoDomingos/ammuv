import React, { useState } from 'react';
import { Check, Copy, Gift, LogOut, Settings, ShieldAlert, Trash2, Users } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  CEFR_LEVELS,
  DAILY_FREQUENCIES,
  LEARNING_GOALS,
  LEARNING_LANGUAGES,
  TRANSLATION_LANGUAGES
} from '../data/platformData';
import { deleteServerAccount } from '../services/platformApi';

export const InvitesPage: React.FC = () => {
  const { user, isAuthenticated, setAuthModalMode } = usePlatform();
  const [copied, setCopied] = useState(false);

  const code = user?.referralCode || '';

  const copyCode = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Gift size={22} color="#3545D9" />
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Presentes e Convites</h1>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Convide colegas e amigos para aprenderem idiomas na MuvLern com o seu código de referência pessoal.
        </p>
      </div>

      {!isAuthenticated ? (
        <div className="mv-card" style={{ padding: '1.75rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <Users size={28} color="#3545D9" />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Crie ou inicie sessão para gerar o seu código de convite</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: 460 }}>
            O código de convite fica associado à sua conta na base de dados para contabilizar novos registos efetuados por si.
          </p>
          <button type="button" className="mv-btn mv-btn-primary" onClick={() => setAuthModalMode('register')}>
            Criar conta agora
          </button>
        </div>
      ) : (
        <div className="mv-grid-2">
          <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>O seu código de convite</div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input type="text" readOnly className="mv-input" value={code} style={{ fontWeight: 700, letterSpacing: '0.06em' }} />
              <button type="button" className="mv-btn mv-btn-primary" onClick={copyCode}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>

          <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Amigos registados com o seu código</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)', marginTop: 4 }}>
              {user?.invitedCount || 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const {
    user,
    onboarding,
    progress,
    isAuthenticated,
    isPremium,
    updateOnboarding,
    updatePreferences,
    updateUserName,
    logout,
    setActiveNav,
    setAuthModalMode
  } = usePlatform();

  const [nameInput, setNameInput] = useState(user?.name || '');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const prefs = user?.preferences || {
    dailyReminders: true,
    emailUpdates: false,
    voiceAutoPlay: true,
    privacyPublicProfile: false,
    allowLearningAnalytics: true
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    updateUserName(nameInput.trim());
    setSavedMsg('Perfil atualizado.');
    setTimeout(() => setSavedMsg(null), 2000);
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    const res = await deleteServerAccount();
    if (res.error) {
      setDeleteError(res.error);
      return;
    }
    localStorage.clear();
    logout();
    window.location.reload();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Settings size={20} color="#3545D9" />
          <div>
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Conta e Configurações</h1>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {isAuthenticated ? `${user?.email} • ${user?.emailVerified ? 'E-mail verificado' : 'E-mail por verificar'}` : 'Modo visitante (dados guardados localmente)'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isAuthenticated && !user?.emailVerified && (
            <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setAuthModalMode('verify')}>
              Verificar e-mail
            </button>
          )}
          {isAuthenticated ? (
            <button type="button" className="mv-btn mv-btn-secondary" onClick={logout}>
              <LogOut size={15} />
              <span>Terminar sessão</span>
            </button>
          ) : (
            <button type="button" className="mv-btn mv-btn-primary" onClick={() => setAuthModalMode('login')}>
              Entrar / Registar
            </button>
          )}
        </div>
      </div>

      {savedMsg && (
        <div className="mv-badge mv-badge-free" style={{ padding: '0.55rem 0.9rem', fontSize: '0.85rem' }}>
          {savedMsg}
        </div>
      )}

      <div className="mv-grid-2">
        {/* Profile */}
        <div className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Perfil e Preferências de Estudo</h2>

          {isAuthenticated && (
            <form onSubmit={handleSaveName} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="mv-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nome de apresentação"
              />
              <button type="submit" className="mv-btn mv-btn-primary">Guardar</button>
            </form>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Idioma a aprender</label>
            <select
              className="mv-select"
              value={onboarding.targetLanguage}
              onChange={(e) => updateOnboarding({ targetLanguage: e.target.value })}
            >
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Idioma de tradução</label>
            <select
              className="mv-select"
              value={onboarding.translationLanguage}
              onChange={(e) => updateOnboarding({ translationLanguage: e.target.value })}
            >
              {TRANSLATION_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Nível QECR</label>
            <select
              className="mv-select"
              value={onboarding.cefrLevel || 'A1'}
              onChange={(e) => updateOnboarding({ cefrLevel: e.target.value as typeof onboarding.cefrLevel })}
            >
              {CEFR_LEVELS.map((c) => (
                <option key={c.id} value={c.id}>{c.code} — {c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Objetivo de aprendizagem</label>
            <select
              className="mv-select"
              value={onboarding.learningGoal || 'conversation'}
              onChange={(e) => updateOnboarding({ learningGoal: e.target.value as typeof onboarding.learningGoal })}
            >
              {LEARNING_GOALS.map((g) => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Frequência diária</label>
            <select
              className="mv-select"
              value={onboarding.dailyMinutes}
              onChange={(e) => updateOnboarding({ dailyMinutes: Number(e.target.value) })}
            >
              {DAILY_FREQUENCIES.map((f) => (
                <option key={f.minutes} value={f.minutes}>{f.label}</option>
              ))}
              {![5, 15, 30, 60].includes(onboarding.dailyMinutes) && (
                <option value={onboarding.dailyMinutes}>{onboarding.dailyMinutes} minutos por dia (Personalizado)</option>
              )}
            </select>
          </div>
        </div>

        {/* Plan, Notifications, Privacy & Danger Zone */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="mv-card" style={{ padding: '1.25rem' }}>
            <h2 style={{ margin: '0 0 0.65rem', fontSize: '1.05rem' }}>Plano e Subscrição</h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
              Plano atual: <strong>{isPremium ? 'MuvLern Premium' : 'Plano Gratuito'}</strong> • {progress.activityHistory.length} atividades registadas
            </div>
            <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setActiveNav('plans')}>
              Gerir plano e histórico de pagamentos
            </button>
          </div>

          <div className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Notificações e Privacidade</h2>
            {[
              { key: 'dailyReminders' as const, label: 'Lembretes diários de estudo' },
              { key: 'voiceAutoPlay' as const, label: 'Reproduzir áudio automaticamente quando aplicável' },
              { key: 'allowLearningAnalytics' as const, label: 'Permitir análise de progresso para recomendações de IA' },
              { key: 'privacyPublicProfile' as const, label: 'Perfil visível em classificações futuras' }
            ].map((item) => (
              <label key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem', cursor: 'pointer' }}>
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
                />
              </label>
            ))}
          </div>

          <div className="mv-card" style={{ padding: '1.25rem', borderColor: 'var(--color-danger-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-danger)', fontWeight: 700, marginBottom: 6 }}>
              <ShieldAlert size={17} />
              <span>Zona de Conta</span>
            </div>
            <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              A eliminação da conta apaga permanentemente os seus dados de perfil e progresso associados.
            </p>
            {deleteError && (
              <div style={{ fontSize: '0.8rem', color: 'var(--color-danger)', marginBottom: 8 }}>{deleteError}</div>
            )}
            {!confirmDelete ? (
              <button type="button" className="mv-btn mv-btn-danger" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={15} />
                <span>Eliminar conta</span>
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="mv-btn mv-btn-danger"
                  onClick={isAuthenticated ? handleDeleteAccount : () => { localStorage.clear(); window.location.reload(); }}
                >
                  Confirmar eliminação permanente
                </button>
                <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setConfirmDelete(false)}>
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
