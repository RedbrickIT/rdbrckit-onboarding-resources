import { dmSerifDisplay, figtree } from "@/lib/fonts";

import styles from "./LoginBrand.module.css";

/**
 * Redbrick header for the admin sign-in screen: wordmark, "IT Onboarding
 * Resources" title with its vertical rule, and a "Content Management System"
 * caption.
 *
 * Wired in as Payload's `graphics.Logo`, which the login view renders directly
 * above the credential fields. Using that slot (rather than `beforeLogin`)
 * replaces Payload's own logo instead of stacking this beneath it. The only
 * other screen Payload renders that slot on is email verification, which
 * this project doesn't enable.
 */
export function LoginBrand() {
  return (
    <div
      className={`${styles.brand} ${dmSerifDisplay.variable} ${figtree.variable}`}
    >
      {/* Payload follows the OS theme, so ship both wordmarks and let CSS
          show whichever contrasts with the background. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/redbrick-wordmark-inverted.svg"
        alt="Redbrick"
        className={`${styles.wordmark} ${styles.wordmarkOnDark}`}
        width={149}
        height={16}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/redbrick-wordmark.svg"
        alt="Redbrick"
        className={`${styles.wordmark} ${styles.wordmarkOnLight}`}
        width={149}
        height={16}
      />

      <div className={styles.titleRow}>
        <span className={styles.rule} aria-hidden="true" />
        <h1 className={styles.title}>
          <span>IT Onboarding</span>
          <span>Resources</span>
        </h1>
      </div>

      <p className={styles.caption}>Content Management System</p>
    </div>
  );
}
