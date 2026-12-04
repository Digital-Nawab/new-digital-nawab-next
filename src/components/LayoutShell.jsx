"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import FloatingDock from "@/components/FloatingDock";
import AutoPopup from "@/components/AutoPopup";
import { ThemeProvider } from "@/components/theme-provider.jsx";

export default function LayoutShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname]);

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      {!isAdmin && (
        <>
          <div className="lg:block hidden">
            <NavBar />
          </div>

          <div className="lg:hidden block">
            <div className="fixed top-0 left-0 w-full z-50 flex justify-center items-center p-1" />
            <FloatingDock />
          </div>
        </>
      )}

      {children}

      {!isAdmin && (
        <>
          <Footer />
          <AutoPopup />
        </>
      )}
    </ThemeProvider>
  );
}
