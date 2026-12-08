import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, CreditCard, Crown, Receipt, ShieldCheck, XCircle } from 'lucide-react';
import { PLAN_COMPARISON_FEATURES } from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import {
  cancelStripeSubscription,
  fetchBillingStatus,
  startStripeCheckout
} from '../services/platformApi';
import type { BillingConfigStatus, BillingCycle } from '../types/platform';

export const PlansAndBillingPage: React.FC = () => {
  const { user, progress, isAuthenticated, isPremium, setAuthModalMode, setUserAccount } = usePlatform();
  const [billingStatus, setBillingStatus] = useState<BillingConfigStatus | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [viewTab, setViewTab] = useState<'compare' | 'summary' | 'history'>('compare');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    fetchBillingStatus().then(setBillingStatus);

    const params = new URLSearchParams(window.location.search);
    const checkoutParam = params.get('checkout');
    if (checkoutParam === 'success') {
      setFeedback({ type: 'success', text: 'Checkout concluído! A subscrição será confirmada automaticamente via webhook Stripe.' });
      setViewTab('summary');
    } else if (checkoutParam === 'canceled') {
      setFeedback({ type: 'error', text: 'O checkout foi cancelado. Nenhuma cobrança foi efetuada.' });
    }
  }, []);

  const handleSubscribe = async () => {
    setFeedback(null);
    if (!isAuthenticated) {
      setAuthModalMode('login');
      return;
    }
    setLoading(true);
    try {
      const res = await startStripeCheckout(cycle);
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      setFeedback({
        type: 'error',
        text: res.error || 'Não foi possível iniciar o checkout Stripe.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    setFeedback(null);
    setLoading(true);
    try {
      const res = await cancelStripeSubscription();
      if (res.canceled && user) {
        setUserAccount({ ...user, plan: 'free', subscriptionStatus: 'canceled', billingCycle: null });
        setFeedback({ type: 'success', text: 'Subscrição cancelada com sucesso.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Não foi possível cancelar a subscrição.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const formatConfiguredPrice = (price: number | null) => {
    if (price === null || Number.isNaN(price)) return 'Definido na configuração Stripe';
    const currency = billingStatus?.currency || 'EUR';
    return new Intl.NumberFormat('pt-PT', { style: 'currency', currency }).format(price);
  };

  const activePrice = cycle === 'annual' ? billingStatus?.annualPrice ?? null : billingStatus?.monthlyPrice ?? null;
  const taxRate = billingStatus?.taxRatePercent || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Crown size={20} color="#3545D9" />
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Planos e Subscrições</h1>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Plano atual: <strong>{isPremium ? 'MuvLern Premium' : 'Plano Gratuito'}</strong> • Moeda configurada: {billingStatus?.currency || 'EUR'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className={`mv-btn ${viewTab === 'compare' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setViewTab('compare')}>
            Comparar planos
          </button>
          <button type="button" className={`mv-btn ${viewTab === 'summary' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setViewTab('summary')}>
            Resumo & Subscrição
          </button>
          <button type="button" className={`mv-btn ${viewTab === 'history' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setViewTab('history')}>
            Histórico de pagamentos
          </button>
        </div>
      </div>

      {/* Honest Billing Configuration Banner */}
      {billingStatus && !billingStatus.configured && (
        <div
          className="mv-card"
          style={{
            padding: '1rem 1.25rem',
            background: 'var(--color-warning-soft)',
            borderColor: 'var(--color-warning-border)',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}
        >
          <AlertTriangle size={20} color="#D97706" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.85rem', color: '#92400E' }}>
            <strong>Integração de pagamento (Stripe) pendente de credenciais no servidor:</strong>{' '}
            {billingStatus.message} Variáveis em falta: <code>{billingStatus.missingEnvVars.join(', ')}</code>.
            Nenhum dado de cartão é armazenado na aplicação e nenhuma cobrança simulada é processada.
          </div>
        </div>
      )}

      {feedback && (
        <div
          className="mv-card"
          style={{
            padding: '0.9rem 1.15rem',
            background: feedback.type === 'success' ? 'var(--color-success-soft)' : 'var(--color-danger-soft)',
            borderColor: feedback.type === 'success' ? 'var(--color-success-border)' : 'var(--color-danger-border)',
            color: feedback.type === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
            fontSize: '0.86rem',
            fontWeight: 600
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: Compare Plans */}
      {viewTab === 'compare' && (
        <>
          <div className="mv-grid-2">
            {/* Free Plan */}
            <div className="mv-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Plano Gratuito</h2>
                {!isPremium && <span className="mv-badge mv-badge-free">Ativo</span>}
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>Gratuito</div>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li>Acesso limitado ao Chat com IA (Clara Mendes)</li>
                <li>Exercícios básicos e Modo Frase</li>
                <li>Modo Palavra e Flashcards</li>
                <li>Progresso e sequência básica</li>
              </ul>
              <button type="button" className="mv-btn mv-btn-secondary" style={{ marginTop: 'auto' }} disabled={!isPremium}>
                {!isPremium ? 'Plano atual' : 'Plano base'}
              </button>
            </div>

            {/* Premium Plan */}
            <div className="mv-card" style={{ padding: '1.5rem', borderColor: 'var(--color-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Plano Premium</h2>
                <span className="mv-badge mv-badge-premium">Completo</span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className={`mv-btn ${cycle === 'monthly' ? 'mv-btn-primary' : 'mv-btn-secondary'}`}
                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setCycle('monthly')}
                >
                  Mensal
                </button>
                <button
                  type="button"
                  className={`mv-btn ${cycle === 'annual' ? 'mv-btn-primary' : 'mv-btn-secondary'}`}
                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setCycle('annual')}
                >
                  Anual
                </button>
              </div>

              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                {formatConfiguredPrice(activePrice)}
              </div>

              <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li>Interações ilimitadas no Chat com IA</li>
                <li>Todos os tutores especializados (Mateus, Helena, Lucas)</li>
                <li>Modos avançados: Diálogo, Simulações, Debates, Personagens</li>
                <li>Conversação por voz (Modo Chamada) e Podcasts</li>
                <li>Modo Foto com visão computacional</li>
                <li>Feedback detalhado e relatórios completos por competência</li>
              </ul>

              <button
                type="button"
                className="mv-btn mv-btn-primary"
                style={{ marginTop: 'auto' }}
                disabled={loading || isPremium}
                onClick={() => setViewTab('summary')}
              >
                <CreditCard size={16} />
                <span>{isPremium ? 'Subscrição Premium ativa' : 'Selecionar plano e ver resumo'}</span>
              </button>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="mv-card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem' }}>Comparação detalhada</h3>
            <table className="grammar-table">
              <thead>
                <tr>
                  <th>Funcionalidade</th>
                  <th>Gratuito</th>
                  <th>Premium</th>
                </tr>
              </thead>
              <tbody>
                {PLAN_COMPARISON_FEATURES.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{row.free}</td>
                    <td style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: Summary & Checkout / Cancellation */}
      {viewTab === 'summary' && (
        <div className="mv-card" style={{ padding: '1.5rem', maxWidth: 620, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Resumo da Subscrição</h2>

          <div className="mv-card-subtle" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Plano selecionado:</span>
              <strong>MuvLern Premium ({cycle === 'annual' ? 'Anual' : 'Mensal'})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Valor base:</span>
              <strong>{formatConfiguredPrice(activePrice)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Imposto configurado ({taxRate}%):</span>
              <strong>
                {activePrice !== null ? formatConfiguredPrice((activePrice * taxRate) / 100) : 'Calculado no Stripe'}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, borderTop: '1px solid var(--border-color)' }}>
              <span>Estado da conta:</span>
              <strong>{user ? `${user.email} (${user.subscriptionStatus})` : 'Sessão não iniciada'}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <ShieldCheck size={16} color="#16A34A" />
            <span>Processamento seguro via Stripe Checkout. Nunca armazenamos dados de cartão.</span>
          </div>

          {!isPremium ? (
            <button
              type="button"
              className="mv-btn mv-btn-primary"
              disabled={loading || !billingStatus?.configured}
              onClick={handleSubscribe}
            >
              <CreditCard size={16} />
              <span>
                {!billingStatus?.configured
                  ? 'Checkout indisponível (Configure Stripe no servidor)'
                  : loading
                  ? 'A redirecionar para Stripe...'
                  : 'Avançar para pagamento seguro'}
              </span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="mv-badge mv-badge-free" style={{ padding: '0.5rem 0.85rem' }}>
                <Check size={14} /> Subscrição ativa
              </span>
              <button
                type="button"
                className="mv-btn mv-btn-danger"
                disabled={loading}
                onClick={handleCancelSubscription}
              >
                <XCircle size={15} />
                <span>Cancelar subscrição</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Payment History */}
      {viewTab === 'history' && (
        <div className="mv-card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.85rem' }}>
            <Receipt size={18} color="#3545D9" />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Histórico de Pagamentos</h2>
          </div>

          {progress.transactions.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Nenhuma transação registada nesta conta.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {progress.transactions.map((tx) => (
                <div key={tx.id} className="mv-card-subtle" style={{ padding: '0.8rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{tx.planName} ({tx.billingCycle})</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{new Date(tx.date).toLocaleDateString('pt-PT')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>{tx.amount} {tx.currency}</div>
                    <span className={`mv-badge ${tx.status === 'paid' ? 'mv-badge-free' : 'mv-badge-warning'}`}>{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
