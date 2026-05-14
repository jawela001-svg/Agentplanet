import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  CreditCard, Check, Zap, ArrowRight,
  Users, Bot, Activity, Shield
} from 'lucide-react';

const PLANS = [
  { id: 'FREE', name: 'Free', price: 0, priceKobo: 0, agents: 1, interactions: '100/mo', integrations: 3, users: 1, support: 'Community', features: ['1 agent', '100 interactions/month', '3 integrations', 'Platform LLM (limited)'] },
  { id: 'STARTER', name: 'Starter', price: 99, priceKobo: 9900 * 100, agents: 3, interactions: '2,000/mo', integrations: 10, users: 3, support: 'Email (24h)', features: ['3 agents', '2,000 interactions/month', '10 integrations', 'BYOLLM required', 'Email support'] },
  { id: 'PRO', name: 'Pro', price: 299, priceKobo: 29900 * 100, agents: 10, interactions: '10,000/mo', integrations: 30, users: 10, support: 'Priority (4h)', features: ['10 agents', '10,000 interactions/month', '30 integrations', 'BYOLLM required', 'Priority support', 'Version control'], popular: true },
  { id: 'BUSINESS', name: 'Business', price: 799, priceKobo: 79900 * 100, agents: 'Unlimited', interactions: '50,000/mo', integrations: 'Unlimited', users: 25, support: 'Slack (2h)', features: ['Unlimited agents', '50,000 interactions/month', 'Unlimited integrations', 'BYOLLM required', 'Slack support', 'A/B testing', 'SSO'] },
];

function loadPaystackScript() {
  return new Promise((resolve) => {
    if (document.getElementById('paystack-script')) return resolve(true);
    const s = document.createElement('script');
    s.id = 'paystack-script';
    s.src = 'https://js.paystack.co/v2/inline.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

export default function Billing() {
  const { user } = useContext(AppContext);
  const currentPlan = user.organization.plan;
  const [upgrading, setUpgrading] = useState(null);
  const [showCardModal, setShowCardModal] = useState(false);

  const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '';

  const handleUpgrade = async (plan) => {
    if (!paystackKey || paystackKey === 'pk_test_your_paystack_public_key_here') {
      alert('Set your Paystack public key in .env file:\nVITE_PAYSTACK_PUBLIC_KEY=pk_test_...\n\nGet it from https://dashboard.paystack.com/#/settings/developer');
      return;
    }
    setUpgrading(plan.id);
    const loaded = await loadPaystackScript();
    if (!loaded || !window.PaystackPop) {
      alert('Failed to load Paystack. Check your internet connection.');
      setUpgrading(null);
      return;
    }
    const popup = new window.PaystackPop();
    popup.checkout({
      key: paystackKey,
      email: user.email,
      amount: plan.priceKobo,
      currency: 'KES',
      ref: 'AP_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      metadata: { plan_id: plan.id, org_id: user.organization.id, custom_fields: [{ display_name: 'Plan', variable_name: 'plan', value: plan.name }] },
      onSuccess: (txn) => {
        alert(`Payment successful!\nReference: ${txn.reference}\nPlan upgraded to ${plan.name}.`);
        setUpgrading(null);
      },
      onCancel: () => { setUpgrading(null); },
      onError: (err) => { alert('Payment error: ' + (err.message || 'Unknown error')); setUpgrading(null); },
    });
  };

  const handleUpdateCard = async () => {
    if (!paystackKey || paystackKey === 'pk_test_your_paystack_public_key_here') {
      alert('Set your Paystack public key in .env file:\nVITE_PAYSTACK_PUBLIC_KEY=pk_test_...');
      return;
    }
    const loaded = await loadPaystackScript();
    if (!loaded || !window.PaystackPop) { alert('Failed to load Paystack.'); return; }
    const popup = new window.PaystackPop();
    popup.checkout({
      key: paystackKey,
      email: user.email,
      amount: 5000,
      currency: 'KES',
      channels: ['card'],
      ref: 'CARD_' + Date.now(),
      metadata: { purpose: 'card_update', org_id: user.organization.id },
      onSuccess: (txn) => { alert(`Card updated successfully!\nRef: ${txn.reference}`); },
      onCancel: () => { },
    });
  };

  const currentPlanData = PLANS.find(p => p.id === currentPlan) || PLANS[0];

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Billing</h1>
        <p className="page-subtitle">Manage your subscription and payment method via Paystack</p>
      </div>

      {/* Current Plan Card */}
      <div className="card mb-24 animate-in" style={{ borderColor: 'var(--brand)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 200, height: 200, background: 'radial-gradient(circle, rgba(124,58,237,0.08), transparent)', borderRadius: '50%', transform: 'translate(40px, -40px)' }} />
        <div className="flex justify-between items-center" style={{ position: 'relative' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Current Plan</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-0)' }}>{currentPlanData.name}</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>{user.organization.name}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-0)' }}>${currentPlanData.price}<span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-3)' }}>/mo</span></div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border-0)' }}>
          <QS icon={<Bot size={16} />} label="Agents" value={`4 / ${currentPlanData.agents}`} />
          <QS icon={<Activity size={16} />} label="Interactions" value="4,285 / 10,000" />
          <QS icon={<Users size={16} />} label="Members" value={`1 / ${currentPlanData.users}`} />
          <QS icon={<Shield size={16} />} label="Support" value={currentPlanData.support} />
        </div>
      </div>

      {/* Plans */}
      <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 4 }}>Available Plans</h2>
      <p className="text-sm text-muted mb-20">Payments processed securely via Paystack. Upgrade or downgrade anytime.</p>

      <div className="grid grid-4 mb-24">
        {PLANS.map(plan => {
          const isCurrent = currentPlan === plan.id;
          return (
            <div key={plan.id} className="card animate-in" style={{ borderColor: plan.popular ? 'var(--brand)' : isCurrent ? 'var(--green)' : 'var(--border-1)', position: 'relative' }}>
              {plan.popular && <div style={{ position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)', background: 'var(--brand)', color: 'white', fontSize: '0.68rem', fontWeight: 600, padding: '2px 12px', borderRadius: '0 0 6px 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Popular</div>}
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 4 }}>{plan.name}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 20 }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-0)' }}>{plan.price === 0 ? 'Free' : `$${plan.price}`}</span>
                {plan.price > 0 && <span style={{ fontSize: '0.82rem', color: 'var(--text-3)' }}>/mo</span>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-8" style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>
                    <Check size={14} color="var(--green)" style={{ flexShrink: 0 }} /> {f}
                  </div>
                ))}
              </div>
              {isCurrent ? (
                <button className="btn btn-secondary w-full" disabled style={{ opacity: 0.6 }}>Current Plan</button>
              ) : (
                <button className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} w-full`} onClick={() => handleUpgrade(plan)} disabled={upgrading === plan.id}>
                  {upgrading === plan.id ? <><span style={{ animation: 'pulse 1s infinite' }}>●</span> Processing...</> : <>Upgrade <ArrowRight size={14} /></>}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment Method */}
      <div className="card animate-in">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-12">
            <div style={{ width: 44, height: 28, background: 'var(--bg-4)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-2)' }}>CARD</div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>Payment Method</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Manage your card via Paystack secure checkout</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleUpdateCard}>
            <CreditCard size={14} /> Update Card
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <div className="flex items-center justify-center gap-8" style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>
          <Shield size={14} /> Payments secured by <a href="https://paystack.com" target="_blank" rel="noopener" style={{ color: 'var(--brand-light)' }}>Paystack</a>
        </div>
      </div>
    </div>
  );
}

function QS({ icon, label, value }) {
  return (<div><div className="flex items-center gap-8" style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: 4 }}>{icon} {label}</div><div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-0)' }}>{value}</div></div>);
}
