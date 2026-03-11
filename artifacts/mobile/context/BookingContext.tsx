import React, { createContext, useContext, useState, ReactNode } from "react";

export interface BookingDraft {
  trainNumber: string;
  trainName: string;
  source: string;
  destination: string;
  departureTime: string;
}

interface BookingContextType {
  draft: BookingDraft | null;
  setDraft: (draft: BookingDraft | null) => void;
}

const BookingContext = createContext<BookingContextType | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft | null>(null);

  return (
    <BookingContext.Provider value={{ draft, setDraft }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
