import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>Agriculture App</h1>
        <p className={styles.description}>
          Welcome to the Farm Manager Frontend!
        </p>
      </main>
    </div>
  );
}
