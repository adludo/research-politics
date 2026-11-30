import type { DistrictTile } from '../../data/victorian-district-tiles';
import styles from './district-tile-map.module.css';

export default function DistrictTileMap({ districts }: { districts: readonly DistrictTile[] }) {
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
    <div className={styles.tileMap}>
      <div className={styles.map}>
        <ul
          role="list"
          aria-label="Victoria’s Legislative Assembly districts"
          className={styles.grid}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {districts.map(({ name, code, column, row, inMelbourneDetail }) => (
            <li key={name} style={{ gridColumn: column, gridRow: row }} aria-label={inMelbourneDetail ? `${name}, Melbourne detail area` : name}>
              <abbr title={name}>{code}</abbr>
            </li>
          ))}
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
    </div>
  );
}
