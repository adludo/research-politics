'use client';

import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { DistrictTile } from '../../data/victorian-district-tiles';
import type { DistrictSeat } from '../../data/district-seat-map';
import AnchoredDetailPanel from './AnchoredDetailPanel';
import DistrictSeatDetails from './DistrictSeatDetails';
import { useDistrictMapSelection } from './DistrictMapSelection';
import styles from './district-tile-map.module.css';

export default function DistrictTileMap({ districts, seats, controls }: {
  districts: readonly DistrictTile[];
  seats: Readonly<Record<string, DistrictSeat>>;
  controls?: ReactNode;
}) {
  const { highlightedDistrict, openSelection, selectDistrict, closePanel } = useDistrictMapSelection();
  const selection = openSelection?.view === 'tile' ? openSelection : null;
  const panelId = useId();
  const mapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const map = mapRef.current;
    const panel = panelRef.current;
    if (!map || !panel || !selection) return;

    const positionPanel = () => {
      panel.style.top = `${selection.target.getBoundingClientRect().bottom - map.getBoundingClientRect().top}px`;
    };

    positionPanel();
    headingRef.current?.focus();
    const observer = new ResizeObserver(positionPanel);
    observer.observe(map);
    return () => observer.disconnect();
  }, [selection]);

  const districtKey = [...districts].sort((a, b) => a.name.localeCompare(b.name));
  const columns = Math.max(...districts.map(district => district.column));

  const rows = Math.max(...districts.map(district => district.row));
  const detail = districts.filter(district => district.inMelbourneDetail);
  const detailCells = new Set(detail.map(({ column, row }) => `${column},${row}`));
  const outline = detail.map(({ column, row }) => {
    const x = column - 1;
    const y = row - 1;

    // Draw only edges that do not border another inset district.
    return [
      !detailCells.has(`${column},${row - 1}`) && `M${x} ${y}h1`,
      !detailCells.has(`${column + 1},${row}`) && `M${column} ${y}v1`,
      !detailCells.has(`${column},${row + 1}`) && `M${x} ${row}h1`,
      !detailCells.has(`${column - 1},${row}`) && `M${x} ${y}v1`,
    ].filter(Boolean).join(' ');
  }).join(' ');

  return (
    <div ref={mapRef} className={styles.tileMap} onKeyDown={event => {
      if (event.key === 'Escape' && selection) closePanel();
    }}>
      {controls}
      <div className={styles.map}>
        <ul
          role="list"
          aria-label="Victoria’s Legislative Assembly districts"
          className={styles.grid}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {districts.map(({ name, code, column, row, inMelbourneDetail }) => {
            const seat = seats[name];
            const expanded = selection?.name === name;

            return (
              <li key={name} style={{ gridColumn: column, gridRow: row }}>
                <button
                  type="button"
                  className={styles.tile}
                  aria-label={inMelbourneDetail ? `${name} district, Melbourne detail area` : `${name} district`}
                  aria-expanded={expanded}
                  aria-description={seat?.label}
                  style={{ '--seat-colour': seat?.colour } as CSSProperties}
                  aria-controls={expanded ? panelId : undefined}
                  data-selected={highlightedDistrict === name || undefined}
                  onClick={event => selectDistrict({ name, view: 'tile', target: event.currentTarget })}
                >
                  <abbr title={name}>{code}</abbr>
                </button>
              </li>
            );
          })}
        </ul>
        {outline.trim() && (
          <svg className={styles.outline} viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={outline} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </div>
      {detail.length > 0 && (
        <p className={styles.legend}>
          <span className={styles.swatch} aria-hidden="true" />
          Melbourne’s inner suburbs and nearby districts shown in the detail map
        </p>
      )}
      <details className={styles.key}>
        <summary>District name key</summary>
        <dl>
          {districtKey.map(({ code, name }) => (
            <div key={code}>
              <dt>{code}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
      </details>
      {selection && (
        <AnchoredDetailPanel
          id={panelId}
          title={`${selection.name} district`}
          onClose={closePanel}
          panelRef={panelRef}
          headingRef={headingRef}
        >
          <DistrictSeatDetails seat={seats[selection.name]} className={styles.districtDescription} />
        </AnchoredDetailPanel>
      )}
    </div>
  );
}
