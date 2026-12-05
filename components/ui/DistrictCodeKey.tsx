import { districtCodeAnchor, type DistrictCode } from '../../data/victorian-district-codes';
import styles from './district-code-key.module.css';

export default function DistrictCodeKey({ districts }: { districts: readonly DistrictCode[] }) {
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
