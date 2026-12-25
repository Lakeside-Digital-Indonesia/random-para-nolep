import { type InputHTMLAttributes, type TextareaHTMLAttributes, useId, useState } from "react";
import css from "./Controls.module.css";

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ") || undefined;

/** One line under a field: the complaint, or else the hint. The focus moves to the field, and that reads this out. */
const Note = ({ id, hint, error }: { id: string; hint?: string; error?: string }) =>
  error || hint ? <p id={id} className={join(error ? "bad" : "tip", css.note)}>{error ?? hint}</p> : null;

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, hint, error, className, ...input }: FieldProps) {
  const autoId = useId();
  const id = input.id ?? autoId;
  const [open, setOpen] = useState(false);
  const secret = input.type === "password";
  const noteId = error || hint ? `${id}-note` : undefined;

  return (
    <div className={join("field", css.field)}>
      <label htmlFor={id}>{label}</label>
      <div className={join("entry", css.entry)}>
        <input
          {...input}
          id={id}
          className={join(css.control, className)}
          type={secret && open ? "text" : input.type}
          aria-invalid={error ? true : undefined}
          aria-describedby={join(input["aria-describedby"], noteId)}
          autoCapitalize={input.autoCapitalize ?? "none"}
          autoCorrect={input.autoCorrect ?? "off"}
          spellCheck={input.spellCheck ?? false}
        />
        {secret && (
          <button
            type="button"
            className={css.toggle}
            disabled={input.disabled}
            aria-label={open ? "Tutup kata sandi" : "Lihat kata sandi"}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? "Tutup" : "Lihat"}
          </button>
        )}
      </div>
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

export type AreaProps = {
  label: string;
  hint?: string;
  error?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Area({ label, hint, error, className, rows = 3, ...input }: AreaProps) {
  const autoId = useId();
  const id = input.id ?? autoId;
  const noteId = error || hint ? `${id}-note` : undefined;

  return (
    <div className={join("field", css.field)}>
      <label htmlFor={id}>{label}</label>
      <div className={join("entry", css.entry)}>
        <textarea
          rows={rows}
          {...input}
          id={id}
          className={join(css.control, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={join(input["aria-describedby"], noteId)}
        />
      </div>
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}
