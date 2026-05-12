"use client";

import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dm-sans",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dm-serif",
});

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmSerif.variable}`}>
      <body style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}>
        <AuthProvider>
          <ProtectedRoute>
            <LayoutContent>{children}</LayoutContent>
          </ProtectedRoute>
        </AuthProvider>
      </body>
    </html>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) return <>{children}</>;

  return (
    <div className={styles.layoutRoot}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🌾</span>
          <div className={styles.logoText}>
            <span className={styles.logoName}>GoviyaApp</span>
            <span className={styles.logoSub}>Smart Farming</span>
          </div>
        </div>
        
        <nav className={styles.nav}>
          <NavItem icon="🏠" label="Dashboard" href="/" active={pathname === "/"} />
          <NavItem icon="📈" label="Market Prices" href="/market-prices" active={pathname === "/market-prices"} />
          <NavItem icon="🌤️" label="Weather" href="/weather" active={pathname === "/weather"} />
          <NavItem icon="📖" label="Farmers Guide" href="/guide" active={pathname === "/guide"} />
          <NavItem icon="🔬" label="Disease Detector" href="/detector" active={pathname === "/detector"} />
          <NavItem icon="📅" label="Crop Planner" href="/planner" active={pathname === "/planner"} />
          <NavItem icon="💰" label="Profit Tracker" href="/profit" active={pathname === "/profit"} />
          <NavItem icon="🏪" label="Marketplace" href="/marketplace" active={pathname === "/marketplace"} />
          <NavItem icon="🔔" label="Price Alerts" href="/alerts" active={pathname === "/alerts"} />
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.farmerTag}>
            <div className={styles.avatar}>{user?.name?.[0] || 'U'}</div>
            <div className={styles.farmerInfo}>
              <div className={styles.farmerName}>{user?.name || 'User'}</div>
              <div className={styles.farmerLoc}>{user?.role === 'admin' ? 'System Administrator' : 'Dambulla, NCP'}</div>
            </div>
          </div>
          <button onClick={logout} className={styles.logoutBtn}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
      
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}

function NavItem({ icon, label, href, active = false }: { icon: string; label: string; href: string; active?: boolean }) {
  return (
    <Link href={href} className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}>
      <span className={styles.navIcon}>{icon}</span>
      <span className={styles.navLabel}>{label}</span>
    </Link>
  );
}
