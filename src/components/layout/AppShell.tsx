import React, { useState } from 'react';
import {
  Home,
  GraduationCap,
  Compass,
  Sparkles,
  Bot,
  TrendingUp,
  MessageSquareHeart,
  Crown,
  Gift,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogIn,
  Flame
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { NavSectionId } from '../../types/platform';
import { getLanguageLabel } from '../../services/platformApi';

interface AppShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSectionId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'dashboard', label: 'Início', icon: Home },
  { id: 'courses', label: 'Cursos', icon: GraduationCap },
  { id: 'explore', label: 'Explorar', icon: Compass },
  { id: 'modes', label: 'Modos de aprendizagem', icon: Sparkles },
  { id: 'tutors', label: 'Tutores de IA', icon: Bot },
  { id: 'progress', label: 'Progresso', icon: TrendingUp },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareHeart },
  { id: 'plans', label: 'Premium / Planos', icon: Crown },
  { id: 'invites', label: 'Presentes e convites', icon: Gift },
  { id: 'account', label: 'Conta e configurações', icon: Settings }
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    user,
    onboarding,
    progress,
    activeNav,
    setActiveNav,
    setActiveMode,
    setAuthModalMode,
    isAuthenticated,
    isPremium
  } = usePlatform();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (id: NavSectionId) => {
    setActiveNav(id);
    if (id !== 'modes') {
      setActiveMode(null);
    }
    setMobileMenuOpen(false);
  };

  const targetLangName = getLanguageLabel(onboarding.targetLanguage);
  const cefrLabel = onboarding.cefrLevel && onboarding.cefrLevel !== 'unknown' ? onboarding.cefrLevel : 'A1';

  return (
    <div className="mv-shell">
      {/* Desktop Fixed / Collapsible Left Sidebar */}
      <aside className={`mv-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="mv-sidebar-header">
          <div className="mv-brand" onClick={() => handleNavigate('dashboard')} role="button" tabIndex={0}>
            <img src="/Mascote%20Coruja%20Verde%20Feliz.png" alt="MuvLern" className="mv-brand-logo" />
            {!collapsed && (
              <span className="mv-brand-name">
                Muv<span>Lern</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="mv-btn-ghost"
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: '1px solid var(--border-color)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="mv-sidebar-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`mv-nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                {!collapsed && item.id === 'plans' && !isPremium && (
                  <span className="mv-badge mv-badge-premium">Pro</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mv-sidebar-footer">
          {!collapsed && (
            <div className="mv-card-subtle" style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {isAuthenticated ? user?.name : 'Visitante'}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: 2 }}>
                {targetLangName} • {cefrLabel} • {isPremium ? 'Premium' : 'Plano Gratuito'}
              </div>
            </div>
          )}

          {!isAuthenticated ? (
            <button
              type="button"
              onClick={() => setAuthModalMode('login')}
              className="mv-btn mv-btn-primary"
              style={{ width: '100%', padding: '0.55rem' }}
            >
              <LogIn size={16} />
              {!collapsed && <span>Entrar / Registar</span>}
            </button>
          ) : null}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mv-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="mv-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mv-sidebar-header">
              <div className="mv-brand" onClick={() => handleNavigate('dashboard')}>
                <img src="/Mascote%20Coruja%20Verde%20Feliz.png" alt="MuvLern" className="mv-brand-logo" />
                <span className="mv-brand-name">
                  Muv<span>Lern</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="mv-btn-ghost"
                style={{ border: 'none', cursor: 'pointer', padding: 6 }}
                aria-label="Fechar menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="mv-sidebar-nav">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`mv-nav-item ${activeNav === item.id ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="mv-main-wrapper">
        <header className="mv-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="mv-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegação"
            >
              <Menu size={20} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                {NAV_ITEMS.find((n) => n.id === activeNav)?.label || 'Início'}
              </span>
              <span className="mv-badge mv-badge-neutral">
                {targetLangName} • {cefrLabel}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              className="mv-badge mv-badge-warning"
              title="Sequência diária atual"
              style={{ padding: '0.35rem 0.7rem' }}
            >
              <Flame size={14} />
              <span>{progress.currentDailyStreak} dias</span>
            </div>

            <div
              className="mv-badge mv-badge-neutral"
              title="Nível e XP acumulado"
              style={{ padding: '0.35rem 0.7rem' }}
            >
              <span>Nv. {progress.level} • {progress.xp} XP</span>
            </div>

            {!isPremium && (
              <button
                type="button"
                onClick={() => handleNavigate('plans')}
                className="mv-btn mv-btn-primary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
              >
                <Crown size={14} />
                <span>Premium</span>
              </button>
            )}

            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="mv-btn mv-btn-secondary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
              >
                <LogIn size={14} />
                <span>Entrar</span>
              </button>
            )}
          </div>
        </header>

        <main className="mv-content-area">{children}</main>

        {/* Mobile Quick Bottom Navigation */}
        <nav className="mv-mobile-bottom-nav" aria-label="Atalhos móveis">
          {[
            { id: 'dashboard' as NavSectionId, label: 'Início', icon: Home },
            { id: 'courses' as NavSectionId, label: 'Cursos', icon: GraduationCap },
            { id: 'modes' as NavSectionId, label: 'Modos', icon: Sparkles },
            { id: 'tutors' as NavSectionId, label: 'Tutores', icon: Bot },
            { id: 'progress' as NavSectionId, label: 'Progresso', icon: TrendingUp }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`mv-bottom-nav-btn ${activeNav === item.id ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
