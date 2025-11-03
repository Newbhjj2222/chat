import styles from "./StatsCard.module.css";

export default function StatsCard({ title, value }) {
  return (
    <div className={styles.statsCard}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.value}>{value}</p>
    </div>
  );
}
