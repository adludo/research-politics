'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

type DistrictSelection = { name: string } & (
  | { view: 'tile'; target: HTMLButtonElement }
  | { view: 'victoria' | 'melbourne'; target: SVGUseElement; bottom: number }
);

interface DistrictMapSelection {
  highlightedDistrict: string | null;
  openSelection: DistrictSelection | null;
  selectDistrict: (district: DistrictSelection) => void;
  closePanel: () => void;
}

const SelectionContext = createContext<DistrictMapSelection | null>(null);

export function DistrictMapSelectionProvider({ children }: { children: ReactNode }) {
  const [lastSelection, setLastSelection] = useState<DistrictSelection | null>(null);
  const [expanded, setExpanded] = useState(false);
  const openSelection = expanded ? lastSelection : null;

  function closePanel() {
    openSelection?.target.focus();
    setExpanded(false);
  }

  function selectDistrict(district: DistrictSelection) {
    if (openSelection?.target === district.target) {
      closePanel();
      return;
    }

    setLastSelection(district);
    setExpanded(true);
  }

  return (
    <SelectionContext.Provider value={{
      highlightedDistrict: lastSelection?.name ?? null,
      openSelection,
      selectDistrict,
      closePanel,
    }}>
      {children}
    </SelectionContext.Provider>
  );
}

export function useDistrictMapSelection() {
  const selection = useContext(SelectionContext);
  if (!selection) throw new Error('District maps require a selection provider');
  return selection;
}
