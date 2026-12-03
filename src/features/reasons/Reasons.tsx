import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../core/components/Icon';
import { ClaimBlock, More } from '../../core/components/SourceLinks';
import { useAsync } from '../../core/lib/useAsync';
import { fetchReasons, type Reason, type ReasonsData } from './api';
import { findCodes, matchReasons, type CodeFinding } from './decode';

const NEXT_STEP: Record<Reason['next_step'], string> = {
  appeal: 'Next step: an appeal',
  provider: 'Next step: the provider’s billing office',
  'send-info': 'Next step: send what’s missing',
};

function Claims({ ids, data }: { ids: string[]; data: ReasonsData }) {
  return (
    <>
      {ids.map((id) => {
        const claim = data.claims[id];
        return claim ? <ClaimBlock key={id} claim={claim} /> : null;
      })}
    </>
  );
}

function ReasonCard({ reason, data }: { reason: Reason; data: ReasonsData }) {
  const id = `reason-${reason.id}`;
  return (
    <article className="field-card reason-card" aria-labelledby={id}>
      <h2 id={id}>{reason.label}</h2>
      <p className="reason-says">{reason.says}</p>
      <Claims ids={reason.meaning_claim_ids} data={data} />
      <h3>{NEXT_STEP[reason.next_step]}</h3>
      <Claims ids={reason.next_step_claim_ids} data={data} />
      {reason.ask_claim_ids.length > 0 && (
        <>
          <h3>What to ask for</h3>
          <Claims ids={reason.ask_claim_ids} data={data} />
        </>
      )}
      {reason.related_claim_ids.length > 0 && (
        <More summary="Rules that may also apply">
          <Claims ids={reason.related_claim_ids} data={data} />
        </More>
      )}
    </article>
  );
}

function CodeNotice({ finding, data }: { finding: CodeFinding; data: ReasonsData }) {
  return (
    <article className="field-card code-card" aria-labelledby="reason-code">
      <h2 id="reason-code">{finding.codes.length ? `Insurer code: ${finding.codes.join(', ')}` : 'An insurer code'}</h2>
      <p>This is a code your plan uses. Medicom doesn’t translate these codes; your plan has to explain what it means.</p>
      <Claims ids={data.code_claim_ids} data={data} />
    </article>
  );
}

interface Decoded {
  matched: Reason[];
  codes: CodeFinding;
}

function Decoder({ data }: { data: ReasonsData }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [decoded, setDecoded] = useState<Decoded | null>(null);
  const [picked, setPicked] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Paste the reason first, or pick one below.');
      return;
    }
    setError('');
    setPicked('');
    setDecoded({ matched: matchReasons(text, data.reasons), codes: findCodes(text) });
  };

  const pickedReason = data.reasons.find((r) => r.id === picked);
  const shown = pickedReason ? [pickedReason] : decoded?.matched ?? [];
  const codes = decoded?.codes.mentionsCode ? decoded.codes : null;
  const nothingFound = decoded !== null && !pickedReason && shown.length === 0 && !codes;

  return (
    <>
      <form className="situation reasons-form" onSubmit={submit} aria-label="Denial reason" noValidate>
        <div className="mini-field">
          <label htmlFor="reason-text">Reason from your letter or EOB</label>
          <p className="field-help" id="reason-text-hint">
            For example “not medically necessary” or “CO-50”. It stays in your browser.
          </p>
          <textarea
            id="reason-text"
            rows={3}
            value={text}
            aria-describedby={error ? 'reason-text-hint reason-text-error' : 'reason-text-hint'}
            aria-invalid={error ? true : undefined}
            onChange={(e) => setText(e.target.value)}
          />
          {error && (
            <p className="form-error" id="reason-text-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="btn btn-primary">
          Explain it
        </button>
      </form>

      <fieldset className="mini-fieldset reasons-pick">
        <legend>Or pick a reason</legend>
        <div className="pill-options">
          {data.reasons.map((r) => (
            <label key={r.id} className={picked === r.id ? 'pill selected' : 'pill'}>
              <input type="radio" name="reason" value={r.id} checked={picked === r.id} onChange={() => setPicked(r.id)} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <section className="results reasons-results" aria-label="Explanation">
        <p className="visually-hidden" role="status">
          {nothingFound
            ? 'No reason recognized.'
            : shown.length || codes
              ? `Showing ${[...(codes ? ['an insurer code'] : []), ...shown.map((r) => r.label)].join(', ')}.`
              : ''}
        </p>
        {nothingFound && (
          <div className="status-card">
            <p>
              <strong>We didn’t recognize that reason.</strong> Pick the closest one above, or ask your plan what it means.
            </p>
          </div>
        )}
        {codes && <CodeNotice finding={codes} data={data} />}
        {shown.map((r) => (
          <ReasonCard key={r.id} reason={r} data={data} />
        ))}
        {(shown.length > 0 || codes) && (
          <>
            <h2 className="card-heading">For any denial</h2>
            <Claims ids={data.general_claim_ids} data={data} />
            <p>
              Have the letter? <Link to="/navigator">See its deadlines and how to appeal</Link>.
            </p>
          </>
        )}
      </section>
      <p className="muted fine-print">{data.scope_note}</p>
    </>
  );
}

export function Reasons() {
  const [state, retry] = useAsync(fetchReasons);
  return (
    <div className="container page">
      <p className="eyebrow">Denial reasons</p>
      <h1>What does my denial reason mean?</h1>
      <p className="lede">Paste the reason from your letter or EOB, or pick one. We’ll explain it and what to ask for.</p>
      {state.status === 'loading' && (
        <p className="loading" role="status">
          <span className="spinner" aria-hidden="true" /> Loading…
        </p>
      )}
      {state.status === 'error' && (
        <div className="status-card status-error" role="alert">
          <p>
            <strong>The reasons couldn’t be loaded.</strong> {state.message}
          </p>
          <button type="button" className="btn btn-quiet" onClick={retry}>
            <Icon name="refresh" size={16} /> Try again
          </button>
        </div>
      )}
      {state.status === 'ready' && <Decoder data={state.data} />}
    </div>
  );
}
