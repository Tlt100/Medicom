import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'vitest-axe';
import { App } from '../App';
import { ReasonsSchema } from '../features/reasons/api';
import { findCodes, matchReasons, normalize } from '../features/reasons/decode';
import { jsonResponse } from './fixtures';
import reasonsJson from './fixtures/reasons.json';

const data = ReasonsSchema.parse(reasonsJson);
const ids = (text: string) => matchReasons(text, data.reasons).map((r) => r.id);

function mockApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url;
    return url === '/api/reasons' ? jsonResponse(reasonsJson) : jsonResponse({ error: 'not_found', message: 'Not found.' }, 404);
  });
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/reasons']}>
      <App />
    </MemoryRouter>,
  );
}

async function explain(text: string) {
  await userEvent.type(await screen.findByLabelText(/reason from your letter/i), text);
  await userEvent.click(screen.getByRole('button', { name: /explain it/i }));
}

describe('reason matching', () => {
  it('matches whole words regardless of case and punctuation', () => {
    expect(normalize('Out-of-Network!')).toBe(' out of network ');
    expect(ids('Denied: the service is NOT MEDICALLY NECESSARY.')).toEqual(['not-medically-necessary']);
    expect(ids('Provider is out-of-network')).toEqual(['out-of-network']);
    expect(ids('Claim denied for timely filing')).toEqual(['filed-late']);
    expect(ids('We need your medical records')).toEqual(['missing-information']);
    // "cob" is a phrase; "COBRA" must not match it.
    expect(ids('You may be eligible for COBRA')).toEqual([]);
    expect(ids('Your COB information is out of date')).toEqual(['other-insurance']);
  });

  it('lists several reasons in the order the text gives them', () => {
    expect(ids('No prior authorization was on file, and the provider is out of network.')).toEqual(['prior-authorization', 'out-of-network']);
  });

  it('recognizes insurer codes without decoding them', () => {
    expect(findCodes('CO-50 and pr 1, remark N130').codes).toEqual(['CO-50', 'PR-1', 'N130']);
    expect(findCodes('See remark code on the EOB')).toEqual({ codes: [], mentionsCode: true });
    expect(findCodes('not medically necessary')).toEqual({ codes: [], mentionsCode: false });
  });
});

describe('Denial reason decoder page', () => {
  it('explains a pasted reason with its next step, what to ask for and official sources', async () => {
    mockApi();
    renderPage();
    await explain('Not medically necessary');
    const card = await screen.findByRole('article', { name: 'Not medically necessary' });
    expect(within(card).getByRole('heading', { name: /next step: an appeal/i })).toBeInTheDocument();
    expect(within(card).getByRole('heading', { name: /what to ask for/i })).toBeInTheDocument();
    expect(within(card).getByText(/scientific or clinical judgment/i)).toBeInTheDocument();
    const links = within(card).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(links).toContain('https://www.healthcare.gov/glossary/medically-necessary/');
  });

  it('points an insurer code back to the plan instead of decoding it', async () => {
    mockApi();
    renderPage();
    await explain('CO-50');
    const card = await screen.findByRole('article', { name: 'Insurer code: CO-50' });
    expect(within(card).getByText(/your plan has to explain what it means/i)).toBeInTheDocument();
    expect(within(card).getByText(/must include the denial code and its meaning/i)).toBeInTheDocument();
    expect(screen.queryByText(/medically necessary/i, { selector: 'h2' })).not.toBeInTheDocument();
  });

  it('shows a reason picked from the list, and says so when pasted text isn’t recognized', async () => {
    mockApi();
    renderPage();
    await explain('something unusual');
    expect(await screen.findByText(/we didn’t recognize that reason/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Other insurance should pay first' }));
    const card = screen.getByRole('article', { name: 'Other insurance should pay first' });
    expect(within(card).getByRole('heading', { name: /billing office/i })).toBeInTheDocument();
    expect(screen.queryByText(/we didn’t recognize that reason/i)).not.toBeInTheDocument();
  });

  it('asks for text before explaining, and never sends what was typed', async () => {
    const fetchSpy = mockApi();
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: /explain it/i }));
    expect(screen.getByText(/paste the reason first/i)).toBeInTheDocument();
    await explain('Denied CO-50 not medically necessary');
    await screen.findByRole('article', { name: 'Not medically necessary' });
    expect(fetchSpy.mock.calls.every(([, init]) => !init?.body)).toBe(true);
    expect(fetchSpy.mock.calls.map(([input]) => String(input))).toEqual(['/api/reasons']);
  });

  it('has no detectable accessibility violations before and after explaining', async () => {
    mockApi();
    const { container } = renderPage();
    await screen.findByLabelText(/reason from your letter/i);
    expect(await axe(container)).toHaveNoViolations();
    await explain('CO-50 out of network');
    await screen.findByRole('article', { name: 'Out of network' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
