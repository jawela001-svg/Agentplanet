import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  CreditCard, Check, Zap, ArrowRight, ExternalLink,
  Users, Bot, Activity, Shield
} from 'lucide-react';

const PLANS = [
  {
    id: 'FREE', name: 'Free', price: 0, period: '',
    agents: 1, interactions: '100/mo', integrations: 3, users: 1, support: 'Community',
    features: ['1 agent', '100 interactions/month', '3 integrations', 'Platform LLM (limited)'],
  },
  {
    id: 'STARTER', name: 'Starter', price: 99, period: '/mo',
    agents: 3, interactions: '2,000/mo', integrations: 10, users: 3, support: 'Email (24h)',
    features: ['3 agents', '2,000 interactions/month', '10 integrations', 'BYOLLM required', 'Email support'],
    popular: false,
  },
  {
    id: 'PRO', name: 'Pro', price: 299, period: '/mo',
    agents: 10, interactions: '10,000/mo', integrations: 30, users: 10, support: 'Priority (4h)',
    features: ['10 agents', '10,000 interactions/month', '30 integrations', 'BYOLLM required', 'Priority support', 'Version control'],
    popular: true,
  },
  {
    id: 'BUSINESS', name: 'Business', price: 799, period: '/mo',
    agents: 'Unlimited', interactions: '50,000/mo', integrations: 'Unlimited', users: 25, support: 'Slack (2h)',
    features: ['Unlimited agents', '50,000 interactions/month', 'Unlimited integrations', 'BYOLLM required', 'Slack support', 'A/B testing', 'SSO'],
  },
];

export default function Billing() {
  const { user } = useContext(AppContext);
  const currentPlan = user.organization.plan;
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handleUpgrade = (planId) => {
    setSelectedPlan(planId);
    setIsUpgrading(true);
    // Simulate Paystack redirect
    setTimeout(() => {
      // In production: call backend → Paystack transaction/initialize → redirect
      const paystackUrl = `https://checkout.paystack.com/test?plan=${planId}&email=${user.email}`;
      // For demo, just show confirmation
      setIsUpgrading(false);
      alert(`In production, this redirects to Paystack checkout for the ${planId} plan.\n\nURL: ${paystackUrl}`);
      setSelectedPlan(null);
    }, 1200);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Billing</h1>
        <p className="page-subtitle">Manage your subscription and payment method</p>
      </div>

      {/* Current Plan */}
      <div className="card mb-24 animate-in" style={{ borderColor: 'var(--brand)', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: 0, right: 0, width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(124,58,237,0.08), transparent)',
          borderRadius: '50%', transform: 'translate(40px, -40px)'
        }} />
        <div className="flex justify-between items-center" style={{ position: 'relative' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Current Plan
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-0)' }}>
              {PLANS.find(p => p.id === currentPlan)?.name || currentPlan}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>
              {user.organization.name} · Renews on June 14, 2026
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-0)' }}>
              ${PLANS.find(p => p.id === currentPlan)?.price || 0}
              <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-3)' }}>/mo</span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border-0)' }}>
          <QuickStat icon={<Bot size={16} />} label="Agents" value={`4 / ${PLANS.find(p => p.id === currentPlan)?.agents}`} />
          <QuickStat icon={<Activity size={16} />} label="Interactions" value={`4,285 / ${PLANS.find(p => p.id === currentPlan)?.interactions?.replace('/mo', '')}`} />
          <QuickStat icon={<Users size={16} />} label="Team Members" value={`1 / ${PLANS.find(p => p.id === currentPlan)?.users}`} />
          <QuickStat icon={<Shield size={16} />} label="Support" value={PLANS.find(p => p.id === currentPlan)?.support} />
        </div>
      </div>

      {/* Plans Grid */}
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)' }}>Available Plans</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>
          Upgrade or downgrade at any time. Payments processed securely via Paystack.
        </p>
      </div>

      <div className="grid grid-4 mt-16">
        {PLANS.map(plan => {
          const isCurrent = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className="card animate-in"
              style={{
                borderColor: plan.popular ? 'var(--brand)' : isCurrent ? 'var(--green)' : 'var(--border-1)',
                position: 'relative',
              }}
            >
              {plan.popular && (
                <div style={{
                  position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)',
                  background: 'var(--brand)', color: 'white', fontSize: '0.68rem', fontWeight: 600,
                  padding: '2px 12px', borderRadius: '0 0 6px 6px', textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}>
                  Popular
                </div>
              )}

              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 4 }}>{plan.name}</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                  <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-0)' }}>
                    {plan.price === 0 ? 'Free' : `$${plan.price}`}
                  </span>
                  {plan.period && <span style={{ fontSize: '0.82rem', color: 'var(--text-3)' }}>{plan.period}</span>}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-8" style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>
                    <Check size={14} color="var(--green)" style={{ flexShrink: 0 }} />
                    {f}
                  </div>
                ))}
              </div>

              {isCurrent ? (
                <button className="btn btn-secondary w-full" disabled style={{ opacity: 0.6 }}>
                  Current Plan
                </button>
              ) : (
                <button
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} w-full`}
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isUpgrading && selectedPlan === plan.id}
                >
                  {isUpgrading && selectedPlan === plan.id ? (
                    <><span style={{ animation: 'pulse 1s infinite' }}>●</span> Redirecting to Paystack...</>
                  ) : (
                    <>{currentPlan === 'FREE' || PLANS.findIndex(p => p.id === plan.id) > PLANS.findIndex(p => p.id === currentPlan)
                      ? 'Upgrade' : 'Downgrade'} <ArrowRight size={14} /></>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment Method */}
      <div className="card mt-24 animate-in">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-12">
            <div style={{
              width: 44, height: 28, background: 'var(--bg-4)',
              borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-2)'
            }}>
              VISA
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>•••• •••• •••• 4242</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Expires 12/2028</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm">
            <CreditCard size={14} /> Update Card
          </button>
        </div>
      </div>

      {/* Paystack Badge */}
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <div className="flex items-center justify-center gap-8" style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>
          <Shield size={14} /> Payments secured by Paystack
        </div>
      </div>
    </div>
  );
}

function QuickStat({ icon, label, value }) {
  return (
    <div>
      <div className="flex items-center gap-6" style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: 4 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-0)' }}>{value}</div>
    </div>
  );
}
