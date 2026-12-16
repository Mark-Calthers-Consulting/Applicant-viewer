import logo from '../assets/logo.png';
import styles from './DirectoryHero.module.css';

function MetricIcon({ type }) {
  return (
    <svg viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {type === 'pool' && <>
        <circle cx="104" cy="88" r="40" />
        <path d="M32 208c0-40 32-64 72-64s72 24 72 64M176 48c32 0 48 40 24 64M200 144c24 8 40 32 40 64" />
      </>}
      {type === 'jobs' && <>
        <rect x="32" y="72" width="192" height="144" rx="16" />
        <path d="M88 72V48a8 8 0 0 1 8-8h64a8 8 0 0 1 8 8v24M32 120c56 32 136 32 192 0M112 136h32" />
      </>}
      {type === 'month' && <>
        <rect x="40" y="48" width="176" height="176" rx="16" />
        <path d="M80 32v32M176 32v32M40 96h176m-112 64 16 16 32-40" />
      </>}
      {type === 'recent' && <>
        <path d="M40 192V48m0 144h176M72 152l48-48 32 24 64-72m-48 0h48v48" />
      </>}
    </svg>
  );
}

function DirectoryHero({ metrics, isLoading, hasError }) {
  const stats = [
    { key: 'totalPool', label: 'Total pool', icon: 'pool', title: 'All applications in the talent directory' },
    { key: 'jobRoles', label: 'Job roles', icon: 'jobs', title: 'Distinct roles represented in the applicant pool' },
    { key: 'thisMonth', label: 'This month', icon: 'month', title: `Applications received in ${metrics.monthLabel}` },
    { key: 'last7Days', label: 'Last 7 days', icon: 'recent', title: 'Applications received in the past seven days' },
  ];

  return (
    <div className={styles.hero}>
      <div className={styles.content}>
        <img src={logo} className={styles.logo} alt="Mark Calthers Consulting Limited" />
        <h1 className={styles.heading}>MCC Talent Directory</h1>
        <p className={styles.description}>Discover talented professionals from the applicant pool.</p>
        <dl className={styles.metrics} aria-label="Talent pool overview" aria-busy={isLoading}>
          {stats.map(stat => (
            <div className={styles.stat} key={stat.key} title={stat.title}>
              <dt className={styles.label}>
                <span className={styles.icon}><MetricIcon type={stat.icon} /></span>
                {stat.label}
              </dt>
              <dd className={styles.value}>
                {isLoading ? <>
                  <span className={styles.skeleton} aria-hidden="true" />
                  <span className={styles.srOnly}>Loading</span>
                </> : hasError ? <span aria-label="Unavailable">—</span> :
                  metrics[stat.key].toLocaleString('en-NG')}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default DirectoryHero;
