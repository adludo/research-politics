'use client';

import { useState, type ReactNode } from 'react';
import { victorianDistrictTiles } from '../../../data/victorian-district-tiles';
import { DistrictMapSelectionProvider } from '../../../components/ui/DistrictMapSelection';
import DistrictTileMap from '../../../components/ui/DistrictTileMap';
import ElectoralDistrictMaps from '../../../components/ui/ElectoralDistrictMaps';
import type { DistrictSeatMap } from '../../../data/district-seat-map';
import styles from './election.module.css';

function SnapshotToggle({ mapName, showProvisional, onChange }: {
  mapName: string;
  showProvisional: boolean;
  onChange: (showProvisional: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={`Show provisional results on the ${mapName} map`}
      aria-checked={showProvisional}
      className={styles.snapshotControl}
      onClick={() => onChange(!showProvisional)}
    >
      <span className={styles.beforeLabel}>Before election</span>
      <span className={styles.switchTrack} aria-hidden="true" />
      <span className={styles.provisionalLabel}>Provisional results</span>
    </button>
  );
}

export default function DistrictMapSnapshots({ before, provisional, beforeDescription, provisionalDescription }: {
  before: DistrictSeatMap;
  provisional: DistrictSeatMap;
  beforeDescription: ReactNode;
  provisionalDescription: ReactNode;
}) {
  const [showProvisional, setShowProvisional] = useState(false);
  const snapshot = showProvisional ? provisional : before;

  return (
    <DistrictMapSelectionProvider>
      <p aria-live="polite">{showProvisional ? provisionalDescription : beforeDescription}</p>
      <ul className={styles.seatLegend} aria-label="District party colours">
        {snapshot.legend.map(({ label, colour }) => (
          <li key={label}>
            <span aria-hidden="true" style={{ background: `color-mix(in srgb, ${colour} 48%, white)` }} />
            {label}
          </li>
        ))}
      </ul>
      <figure className={styles.electoralMap}>
        <ElectoralDistrictMaps
          seats={snapshot.seats}
          renderControls={mapName => (
            <SnapshotToggle mapName={mapName} showProvisional={showProvisional} onChange={setShowProvisional} />
          )}
        />
        <figcaption>
          Boundaries adapted from the Victorian Electoral Commission’s{' '}
          <a href="https://discover.data.vic.gov.au/dataset/vicmap-admin-state-assembly-polygon-2022">Vicmap Admin dataset</a>{' '}
          (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
        </figcaption>
      </figure>
      <figure className={styles.electoralMap}>
        <DistrictTileMap
          districts={victorianDistrictTiles}
          seats={snapshot.seats}
          controls={<SnapshotToggle mapName="District tile" showProvisional={showProvisional} onChange={setShowProvisional} />}
        />
        <figcaption>
          Each square represents one Legislative Assembly district. Tile positions are approximate.
        </figcaption>
      </figure>
    </DistrictMapSelectionProvider>
  );
}
