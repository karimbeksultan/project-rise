import React, { useState } from 'react';
import { ArrowLeftRight, Handshake, RefreshCw } from 'lucide-react';
import { CareerState, SquadRole } from '../../types/game';
import { formatWage } from '../../engine/math';

interface Props {
  career: CareerState;
  onAcceptOffer: (offerId: string) => void;
  onRejectOffer: (offerId: string) => void;
  onNegotiate: (offerId: string, terms: { salaryPctIncrease: number; requestedRole: SquadRole; releaseClauseMillions: number }) => void;
  onRequestTransfer: () => void;
  onRefreshMarket: () => void;
}

const ROLES: SquadRole[] = ['Prospect', 'Rotation Player', 'Important Player', 'Regular Starter', 'Star Player', 'Key Player'];

export const TransferMarketScreen: React.FC<Props> = ({
  career,
  onAcceptOffer,
  onRejectOffer,
  onNegotiate,
  onRequestTransfer,
  onRefreshMarket,
}) => {
  const [negotiatingId, setNegotiatingId] = useState<string | null>(null);
  const [salaryBump, setSalaryBump] = useState(12);
  const [reqRole, setReqRole] = useState<SquadRole>('Regular Starter');
  const [clause, setClause] = useState(40);

  const currentClub = career.clubs.find((c) => c.id === career.clubId)!;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Transfer Market</h1>
          <div className="page-subtitle">
            Current Club: <b>{currentClub.name}</b> ({career.contract.squadRole}) · Window:{' '}
            <b style={{ color: career.transferWindow !== 'closed' ? 'var(--accent-pitch)' : 'var(--accent-warn)' }}>
              {career.transferWindow.toUpperCase()}
            </b>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={onRefreshMarket}>
            <RefreshCw size={14} /> Scout Update
          </button>
          <button className="btn btn-danger btn-sm" onClick={onRequestTransfer}>
            Request Transfer
          </button>
        </div>
      </div>

      {/* Official Bids */}
      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title" style={{ marginBottom: 12 }}>
          <Handshake size={18} color="var(--accent-gold)" /> Official Offers ({career.offers.length})
        </div>
        {career.offers.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            No official bids right now. Perform strongly in Key Moments and wait for the Summer (W1–6) or Winter (W15–18) transfer windows.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {career.offers.map((offer) => {
              const club = career.clubs.find((c) => c.id === offer.clubId);
              if (!club) return null;
              const isOpen = negotiatingId === offer.id;
              return (
                <div key={offer.id} className="panel panel-compact" style={{ borderColor: 'var(--accent-gold)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                        {club.name} <span className="chip chip-gold">{offer.type.toUpperCase()}</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        Fee: <b>{offer.feeMillions > 0 ? `€${offer.feeMillions}M` : 'Loan'}</b> · Wage: <b>{formatWage(offer.weeklySalary)}</b> · Role: <b>{offer.squadRole}</b> · Expires in {offer.expiresInWeeks}w
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => onAcceptOffer(offer.id)}>Accept</button>
                      <button
                        className="btn btn-ego btn-sm"
                        onClick={() => {
                          setNegotiatingId(isOpen ? null : offer.id);
                          setReqRole(offer.squadRole);
                          setClause(Math.round(offer.releaseClause / 1_000_000));
                        }}
                      >
                        Negotiate
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => onRejectOffer(offer.id)}>Reject</button>
                    </div>
                  </div>

                  {isOpen && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, alignItems: 'end' }}>
                      <label className="field">
                        <span className="field-label">Salary Request (+{salaryBump}%)</span>
                        <input type="range" min={0} max={45} value={salaryBump} onChange={(e) => setSalaryBump(Number(e.target.value))} />
                      </label>
                      <label className="field">
                        <span className="field-label">Requested Role</span>
                        <select className="select" value={reqRole} onChange={(e) => setReqRole(e.target.value as SquadRole)}>
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </label>
                      <label className="field">
                        <span className="field-label">Release Clause (€M)</span>
                        <input className="input" type="number" min={5} max={500} value={clause} onChange={(e) => setClause(Number(e.target.value))} />
                      </label>
                      <button
                        className="btn btn-gold btn-sm"
                        onClick={() => {
                          onNegotiate(offer.id, { salaryPctIncrease: salaryBump, requestedRole: reqRole, releaseClauseMillions: clause });
                          setNegotiatingId(null);
                        }}
                      >
                        Submit Counter-Offer
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Club Interest Table */}
      <section className="panel">
        <div className="panel-title" style={{ marginBottom: 12 }}>
          <ArrowLeftRight size={18} color="var(--accent-ego)" /> Dynamic Club Interest ({career.transferInterest.length})
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Club</th>
                <th>League</th>
                <th>Interest Level</th>
                <th>Projected Role</th>
                <th>Scout Assessment</th>
              </tr>
            </thead>
            <tbody>
              {career.transferInterest.map((ti) => {
                const c = career.clubs.find((x) => x.id === ti.clubId);
                const l = career.leagues.find((x) => x.id === c?.leagueId);
                if (!c) return null;
                return (
                  <tr key={ti.clubId}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{l?.country}</td>
                    <td>
                      <span className={`chip ${ti.score >= 82 ? 'chip-pitch' : ti.score >= 68 ? 'chip-gold' : 'chip-ego'}`}>
                        {ti.level}
                      </span>
                    </td>
                    <td>{ti.preferredRole}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{ti.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
