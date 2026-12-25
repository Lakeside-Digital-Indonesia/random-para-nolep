import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, MouseEvent, ReactNode } from "react";
import css from "./Controls.module.css";

export type ControlVariant = "primary" | "quiet" | "text";

const VARIANT_CLASS: Record<ControlVariant, string> = {
  primary: "go",
  quiet: "quiet",
  text: "textlink",
};

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ") || undefined;

export type ActionButtonProps = {
  variant?: ControlVariant;
  busy?: boolean;
  busyLabel?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** Action control rendered strictly as a <button>. Never used for route navigation. */
export function ActionButton({
  variant = "primary",
  type = "button",
  busy = false,
  busyLabel = "Sebentar...",
  disabled,
  className,
  onClick,
  children,
  ...button
}: ActionButtonProps) {
  const blocked = busy || button["aria-disabled"] === true || button["aria-disabled"] === "true";
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (blocked || disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <button
      {...button}
      type={type}
      disabled={disabled}
      aria-disabled={disabled ? undefined : blocked ? true : button["aria-disabled"]}
      aria-busy={busy || undefined}
      className={join(VARIANT_CLASS[variant], css.action, className)}
      onClick={handleClick}
    >
      {busy ? busyLabel : children}
    </button>
  );
}

export type SubmitProps = Omit<ActionButtonProps, "type" | "variant">;

/** Primary submit button that stays focusable while busy and blocks duplicate clicks. */
export function Submit({ busy = false, children, ...rest }: SubmitProps) {
  return (
    <ActionButton {...rest} type="submit" variant="primary" busy={busy}>
      {children}
    </ActionButton>
  );
}

export type NavLinkProps = {
  variant?: ControlVariant;
  href: string;
} & AnchorHTMLAttributes<HTMLAnchorElement>;

/** Navigation control rendered strictly as an <a> with a required href. */
export function NavLink({ variant = "text", href, className, ...link }: NavLinkProps) {
  return (
    <a
      {...link}
      href={href}
      className={join(VARIANT_CLASS[variant], css.link, className)}
    />
  );
}

export type AlertProps = {
  children?: ReactNode;
} & HTMLAttributes<HTMLParagraphElement>;

export function Alert({ children, className, ...rest }: AlertProps) {
  return (
    <p {...rest} className={join("bad", css.alert, className)} role="alert">
      {children}
    </p>
  );
}
