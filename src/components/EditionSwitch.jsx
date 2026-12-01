import './EditionSwitch.css';

export default function EditionSwitch({ edition }) {
  return (
    <div className={`edition-switch edition-switch--${edition}`} aria-label="Редакция документации" role="group">
      <a href="/" aria-current={edition === 'java' ? 'true' : undefined}>Java</a>
      <a href="/rust" aria-current={edition === 'rust' ? 'true' : undefined}>Rust</a>
    </div>
  );
}
