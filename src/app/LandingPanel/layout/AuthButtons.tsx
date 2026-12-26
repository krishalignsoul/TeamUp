import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { headerContent } from "@/content/LandingPanel";
import styles from "./AuthButtons.module.css";

interface AuthButtonsProps {
  pathname: string;
  onSelect?: () => void;
}

/** Log in is the quiet one, drawn in chalk. Sign up is the one to press. */
export default function AuthButtons({ pathname, onSelect }: AuthButtonsProps) {
  return (
    <>
      <Link href={ROUTES.login} onClick={onSelect} aria-current={pathname === ROUTES.login ? "page" : undefined} className={`${styles.button} ${styles.login}`}>
        {headerContent.login}
      </Link>
      <Link href={ROUTES.signup} onClick={onSelect} aria-current={pathname === ROUTES.signup ? "page" : undefined} className={`${styles.button} ${styles.signup}`}>
        {headerContent.signup}
        <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.arrow}>
          <path d="M3.5 10h12M10.5 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </>
  );
}
