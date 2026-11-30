import type { DistrictTile } from '../../data/victorian-district-tiles';
import styles from './district-tile-map.module.css';

export default function DistrictTileMap({ districts }: { districts: readonly DistrictTile[] }) {
  const districtKey = [...districts].sort((a, b) => a.name.localeCompare(b.name));
  const columns = Math.max(...districts.map(district => district.column));

  return (
    <>
      <ul
        role="list"
        aria-label="Victoria’s Legislative Assembly districts"
        className={styles.grid}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {districts.map(({ name, code, column, row }) => (
          <li key={name} style={{ gridColumn: column, gridRow: row }} aria-label={name}>
            <abbr title={name}>{code}</abbr>
          </li>
        ))}
      </ul>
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
