'use client';

import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { boundaryAsset, districtTargets, melbourneView, victoriaView } from '../../data/elections/australia/victoria/victorian-district-map';
import type { DistrictSeat } from '../../data/district-seat-map';
import AnchoredDetailPanel from './AnchoredDetailPanel';
import DistrictSeatDetails from './DistrictSeatDetails';
import { useDistrictMapSelection } from './DistrictMapSelection';
import styles from './ElectoralDistrictMaps.module.css';

const views = [
  {
    id: 'victoria',
    title: 'Victoria',
    description: 'Statewide districts outside the blurred Melbourne detail area',
    bounds: victoriaView,
    image: boundaryAsset,
  },
  {
    id: 'melbourne',
    title: 'Melbourne detail',
    description: 'District boundaries in and around Melbourne',
    bounds: melbourneView,
    image: `${boundaryAsset}#melbourne`,
  },
] as const;

export default function ElectoralDistrictMaps({ seats, renderControls }: {
  seats: Readonly<Record<string, DistrictSeat>>;
  renderControls?: (mapName: string) => ReactNode;
}) {
  const { highlightedDistrict, openSelection, selectDistrict, closePanel } = useDistrictMapSelection();
  const selection = openSelection?.view === 'tile' ? null : openSelection;
  const panelId = useId();
  const statewideClipId = useId();
  const mapsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const maps = mapsRef.current;
    const panel = panelRef.current;
    const map = selection?.target.ownerSVGElement;
    if (!maps || !panel || !map || !selection) return;

    const { y, height } = selection.view === 'victoria' ? victoriaView : melbourneView;
    const positionPanel = () => {
      const rect = map.getBoundingClientRect();
      panel.style.top = `${rect.top - maps.getBoundingClientRect().top + (selection.bottom - y) / height * rect.height}px`;
    };

    positionPanel();
    headingRef.current?.focus();
    const observer = new ResizeObserver(positionPanel);
    observer.observe(maps);
    observer.observe(map);
    return () => observer.disconnect();
  }, [selection]);

  const { x: insetX, y: insetY, width: insetWidth, height: insetHeight } = melbourneView;

  return (
    <div ref={mapsRef} className={styles.maps} onKeyDown={event => {
      if (event.key === 'Escape' && selection) closePanel();
    }}>
      <div className={styles.views}>
        {views.map(view => {
          const { x, y, width, height } = view.bounds;
          const statewide = view.id === 'victoria';

          return (
            <div key={view.id} className={styles.view}>
              <p>{view.title}</p>
              {renderControls?.(view.title)}
              <div className={styles.map}>
                <img src={view.image} alt="" width={width} height={height} loading="lazy" />
                <svg
                  className={styles.targets}
                  viewBox={`${x} ${y} ${width} ${height}`}
                  role="group"
                  aria-label={view.description}
                >
                  {statewide && (
                    <defs>
                      <clipPath id={statewideClipId}>
                        <path
                          clipRule="evenodd"
                          d={`M0 0H${width}V${height}H0ZM${insetX} ${insetY}h${insetWidth}v${insetHeight}H${insetX}Z`}
                        />
                      </clipPath>
                    </defs>
                  )}
                  <g clipPath={statewide ? `url(#${statewideClipId})` : undefined}>
                    {districtTargets.map(([id, name, statewideBottom, melbourneBottom]) => {
                      const bottom = statewide ? statewideBottom : melbourneBottom;
                      if (bottom === null) return null;

                      const seat = seats[name];
                      const highlighted = highlightedDistrict === name;
                      const expanded = selection?.name === name && selection.view === view.id;
                      const activate = (target: SVGUseElement) => selectDistrict({ name, view: view.id, bottom, target });

                      return (
                        <use
                          key={id}
                          href={`${boundaryAsset}#district-${id}`}
                          className={styles.target}
                          role="button"
                          tabIndex={0}
                          aria-label={`${name} district`}
                          aria-expanded={expanded}
                          aria-description={seat?.label}
                          style={{ '--seat-colour': seat?.colour } as CSSProperties}
                          aria-controls={expanded ? panelId : undefined}
                          data-selected={highlighted || undefined}
                          onClick={event => activate(event.currentTarget)}
                          onKeyDown={event => {
                            if (event.key !== 'Enter' && event.key !== ' ') return;
                            event.preventDefault();
                            if (!event.repeat) activate(event.currentTarget);
                          }}
                        />
                      );
                    })}
                  </g>
                </svg>
              </div>
              {statewide && <small>See the Melbourne detail for districts inside the dashed outline.</small>}
            </div>
          );
        })}
      </div>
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
