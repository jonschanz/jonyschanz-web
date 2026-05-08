import { createContext, useContext } from "react";

export interface LeadModalContextValue {
  open: (source?: string) => void;
}

export const LeadModalContext = createContext<LeadModalContextValue | null>(null);

export const useLeadModal = () => {
  const ctx = useContext(LeadModalContext);
  if (!ctx) throw new Error("useLeadModal must be used within LeadModalProvider");
  return ctx;
};
