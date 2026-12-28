import { useEffect, useState, type FormEvent } from 'react';
import { REPO_FULL_NAME, verifyOwnerToken } from '../lib/github';
import { saveToken } from '../lib/storage';

type Props = {
  onClose: () => void;
  onSignedIn: (token: string) => void;
};

export function OwnerSignIn({ onClose, onSignedIn }: Props) {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await verifyOwnerToken(token.trim());
      saveToken(token.trim());
      onSignedIn(token.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-signin-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="owner-signin-title">Owner Sign-In</h2>
        <p>
          Visitors can browse every recipe without signing in. Shannon can unlock editing with a
          fine-grained GitHub token for <strong>{REPO_FULL_NAME}</strong> that has{' '}
          <strong>Contents: Read and write</strong>. The token stays in this browser only.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="owner-token">GitHub personal access token</label>
          <input
            id="owner-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="github_pat_…"
            required
          />
          {error ? <p className="form-error">{error}</p> : null}
          <div className="modal-actions">
            <button type="button" className="button ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button" disabled={busy || !token.trim()}>
              {busy ? 'Checking token…' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
