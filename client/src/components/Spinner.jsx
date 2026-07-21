export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="spinner-row" role="status" aria-live="polite">
      <span className="spinner">
        <span className="spinner-dot" />
      </span>
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
}
