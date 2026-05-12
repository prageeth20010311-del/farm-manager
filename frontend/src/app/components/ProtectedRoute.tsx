"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !token && pathname !== "/login") {
      router.push("/login");
    }
  }, [token, isLoading, router, pathname]);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'var(--green-pale)',
        color: 'var(--green)',
        fontSize: '1.2rem',
        fontWeight: 500
      }}>
        Loading GoviyaApp...
      </div>
    );
  }

  if (!token && pathname !== "/login") {
    return null;
  }

  return <>{children}</>;
}
