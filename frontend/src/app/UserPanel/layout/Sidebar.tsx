"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { USER_NAV } from "@/config/userpanel/navigation.config";
import { ASSETS } from "@/constants/assets";
import { USER_ROUTES } from "@/constants/routes";
import { userPanel } from "@/content/UserPanel/layout";
import SideBall from "./SideBall";
import { useUserData } from "./UserDataProvider";
import styles from "./UserShell.module.css";

export interface UserSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: UserSidebarProps) {
  const pathname = usePathname();
  const { invitations, friends } = useUserData();

  const waiting: Record<string, number> = {
    invitations: invitations.filter((item) => item.direction === "Received" && item.status === "Pending").length,
    friends: Object.values(friends).filter((status) => status === "Received").length,
  };

  return (
    <>
      {open && <button type="button" aria-label={userPanel.closeMenu} onClick={onClose} className={styles.cover} />}

      <aside id="user-menu" data-open={open || undefined} className={styles.side}>
        <Link href={USER_ROUTES.dashboard} className={styles.brand}>
          <Image src={ASSETS.BRAND.MARK} alt="" width={36} height={36} className={styles.mark} />
          <span>
            <span className={styles.name}>{userPanel.brand}</span>
            <span className={styles.role}>{userPanel.brandSub}</span>
          </span>
        </Link>

        <nav aria-label="Player navigation" className={styles.nav}>
          <SideBall />
          {USER_NAV.map((group) => (
            <div key={group.label} role="group" aria-label={group.label} className={styles.group}>
              {group.items.map((item) => {
                const isActive = pathname === item.href || item.related?.includes(pathname);
                return (
                  <Link key={item.id} href={item.href} aria-current={isActive ? "page" : undefined} onClick={onClose} className={styles.link}>
                    {item.label}
                    {waiting[item.id] > 0 && (
                      <span className={styles.count}>
                        {waiting[item.id]}
                        <span className="sr-only"> waiting</span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.note}>
          <strong>{userPanel.demoTitle}</strong>
          {userPanel.demoNote}
        </div>
      </aside>
    </>
  );
}
