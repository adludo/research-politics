import { districtCodeAnchor, type DistrictTile } from '../../data/elections/australia/victoria/victorian-district-tiles';
import styles from './district-tile-map.module.css';

export default function DistrictCodeKey({ districts }: { districts: readonly Pick<DistrictTile, 'code' | 'name'>[] }) {
  const entries = [...districts].sort((left, right) => left.name.localeCompare(right.name));

  return (
    <details className={styles.key}>
      <summary>District name key</summary>
      <dl>
        {entries.map(({ code, name }) => (
          <div key={code} id={districtCodeAnchor(code)}>
            <dt>{code}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
