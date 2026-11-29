import { useState } from 'react';

// Tostegs bekreftelse i siden i stedet for nettleserens confirm()-dialog.
// `when` = false hopper over spørsmålet (f.eks. når det ikke er noe å miste).
export default function ConfirmButton({ label, question, confirmLabel, onConfirm, className = 'btn', when = true }) {
  const [ask, setAsk] = useState(false);
  if (!ask) {
    return <button type="button" className={className} onClick={() => (when ? setAsk(true) : onConfirm())}>{label}</button>;
  }
  return (
    <span className="confirm" role="group" aria-label={question}>
      <span className="confirm-q">{question}</span>
      <button type="button" className="btn btn-sm btn-primary" autoFocus onClick={() => { setAsk(false); onConfirm(); }}>{confirmLabel}</button>
      <button type="button" className="btn btn-sm" onClick={() => setAsk(false)}>Avbryt</button>
    </span>
  );
}
