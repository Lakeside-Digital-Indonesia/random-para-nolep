import type { ReactNode } from "react";
import css from "./Made.module.css";

/** A piece of the page and the tag that makes it. While `on`, it is framed and named, like in a browser's inspector. */
export const Made = ({ by, on, children }: { by: string; on: boolean; children: ReactNode }) => <div className={css.made} data-by={by} data-on={on || undefined}>{children}</div>;

/** Code as the real browser reads it, mistakes and all, with the frame around its heading. */
export const Parsed = ({ html }: { html: string }) => <div className={css.parsed} dangerouslySetInnerHTML={{ __html: html }} />;
