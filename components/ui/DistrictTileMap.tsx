import type { DistrictTilePanel } from '../../data/victorian-district-tiles';
import styles from './district-tile-map.module.css';

export default function DistrictTileMap({ panels }: { panels: readonly DistrictTilePanel[] }) {
  const districtKey = panels.flatMap(panel => panel.districts)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <div className={styles.panels}>
        {panels.map(({ title, districts }) => (
          <div key={title} className={styles.panel}>
            <h3>{title}</h3>
            <ul
              role="list"
              aria-label={title}
              className={styles.grid}
              style={{ gridTemplateColumns: `repeat(${Math.max(...districts.map(district => district.column))}, minmax(0, 1fr))` }}
            >
              {districts.map(({ name, code, column, row }) => (
                <li key={name} style={{ gridColumn: column, gridRow: row }} aria-label={name}>
                  <abbr title={name}>{code}</abbr>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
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
    </>
  );
}
