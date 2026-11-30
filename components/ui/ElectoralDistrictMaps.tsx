'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { boundaryAsset, districtTargets, melbourneView, victoriaView } from '../../data/victorian-district-map';
import AnchoredDetailPanel from './AnchoredDetailPanel';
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

type View = (typeof views)[number];

interface DistrictSelection {
  id: string;
  name: string;
  view: View;
  bottom: number;
  target: SVGUseElement;
}

export default function ElectoralDistrictMaps() {
  const [lastSelection, setLastSelection] = useState<(DistrictSelection & { expanded: boolean }) | null>(null);
  const selection = lastSelection?.expanded ? lastSelection : null;
  const panelId = useId();
  const statewideClipId = useId();
  const mapsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  function closePanel() {
    if (!selection) return;
    selection.target.focus();
    setLastSelection({ ...selection, expanded: false });
  }

  function selectDistrict(district: DistrictSelection) {
    if (selection?.id === district.id && selection.view.id === district.view.id) {
      closePanel();
    } else {
      setLastSelection({ ...district, expanded: true });
    }
  }

  useLayoutEffect(() => {
    const maps = mapsRef.current;
    const panel = panelRef.current;
    const map = selection?.target.ownerSVGElement;
    if (!maps || !panel || !map || !selection) return;

    const { y, height } = selection.view.bounds;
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

                      const highlighted = lastSelection?.id === id && lastSelection.view.id === view.id;
                      const expanded = highlighted && lastSelection.expanded;
                      const activate = (target: SVGUseElement) => selectDistrict({ id, name, view, bottom, target });

                      return (
                        <use
                          key={id}
                          href={`${boundaryAsset}#district-${id}`}
                          className={styles.target}
                          role="button"
                          tabIndex={0}
                          aria-label={`${name} district`}
                          aria-expanded={expanded}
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
          <p className={styles.districtDescription}>Victorian Legislative Assembly district</p>
        </AnchoredDetailPanel>
      )}
    </div>
  );
}
