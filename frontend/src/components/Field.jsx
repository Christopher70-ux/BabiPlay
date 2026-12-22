import { cloneElement, useId } from 'react';

/** Libellé, champ et message d'erreur reliés entre eux. L'enfant est un input, select ou textarea. */
export default function Field({ label, hint, error, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': `${id}-aide` })}
      <span id={`${id}-aide`}>
        {error ? <span className="err">{error}</span> : hint && <span className="petit">{hint}</span>}
      </span>
    </div>
  );
}
