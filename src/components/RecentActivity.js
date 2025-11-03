import styles from "./dashboard.module.css";

export default function RecentActivity({ activities }) {
  return (
    <div className={styles.recentActivity}>
      <h2>Recent Activity</h2>
      <ul>
        {activities.map((act, idx) => (
          <li key={idx}>
            <span>{act.date}</span> - <span>{act.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
