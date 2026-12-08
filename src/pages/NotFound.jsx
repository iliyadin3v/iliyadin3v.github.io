import { Header } from '../components/Header.jsx';
import { Icon } from '../components/Icon.jsx';

// One 404 serves every address on GitHub Pages.
export function NotFound() {
  return (
    <>
      <Header page="404" />
      <main id="main" className="page" data-ground="night" style={{ paddingBlock: 'var(--section)' }}>
        <h1 className="t-display" style={{ maxWidth: '12ch' }}>
          There’s nothing at this address.
        </h1>
        <p className="t-lede" style={{ marginTop: 'var(--s-5)', maxWidth: '44ch' }}>
          The link may be old, or the address has a typo.
        </p>
        <p style={{ marginTop: 'var(--s-6)', display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)' }}>
          <a className="btn btn--accent" href="/">
            Back to the work <Icon name="arrow-right" />
          </a>
        </p>
      </main>
    </>
  );
}
