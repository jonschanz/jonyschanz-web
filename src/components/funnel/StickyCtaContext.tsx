import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Ctx = { stickyVisible: boolean };
const StickyCtaContext = createContext<Ctx>({ stickyVisible: false });

export const StickyCtaProvider = ({ children }: { children: ReactNode }) => {
  const [stickyVisible, setStickyVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setStickyVisible(window.scrollY > window.innerHeight * 0.8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <StickyCtaContext.Provider value={{ stickyVisible }}>
      {children}
    </StickyCtaContext.Provider>
  );
};

export const useStickyCta = () => useContext(StickyCtaContext);
