import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div>
          <h1 className={styles.greeting}>Good Morning, Kamal 👋</h1>
          <p className={styles.dateTag}>Sunday, 3 May 2026 · Dambulla</p>
        </div>
        <div className={styles.searchBar}>
          <span>🔍</span>
          <span>Search crops, prices...</span>
        </div>
      </header>

      {/* Stats Row */}
      <section className={styles.statsRow}>
        <StatCard 
          icon="🥦" 
          label="Active Crops" 
          value="4" 
          change="↑ 1 added this week" 
          color="var(--green)" 
        />
        <StatCard 
          icon="📊" 
          label="Avg. Tomato Price" 
          value="Rs 185" 
          change="↑ 12% from yesterday" 
          color="var(--amber)" 
        />
        <StatCard 
          icon="🌧️" 
          label="Rain Forecast" 
          value="68%" 
          change="Tonight & tomorrow" 
          color="var(--sky)" 
        />
        <StatCard 
          icon="⚠️" 
          label="Alerts" 
          value="2" 
          change="Needs attention" 
          color="var(--red)" 
        />
      </section>

      <div className={styles.mainGrid}>
        {/* Market Prices */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Today's Vegetable Prices</h2>
            <span className={`${styles.cardBadge}`} style={{ background: 'var(--green-pale)', color: 'var(--green)' }}>Pettah Market</span>
          </div>
          <div className={styles.priceTable}>
            <PriceRow name="Tomato" price="Rs 185/kg" change="+12%" up dotColor="#e05c5c" />
            <PriceRow name="Beans" price="Rs 220/kg" change="+5%" up dotColor="#52b788" />
            <PriceRow name="Carrot" price="Rs 140/kg" change="-8%" dotColor="#e9a227" />
            <PriceRow name="Cabbage" price="Rs 95/kg" change="0%" flat dotColor="#3a86ff" />
            <PriceRow name="Brinjal" price="Rs 310/kg" change="+18%" up dotColor="#9b5de5" />
            <PriceRow name="Leeks" price="Rs 260/kg" change="-3%" dotColor="#f15bb5" />
          </div>

          <div className={styles.chartContainer}>
            <p className={styles.chartHeader}>Tomato — 7 day trend</p>
            <div className={styles.miniChart}>
              <Bar height="55%" />
              <Bar height="62%" />
              <Bar height="48%" />
              <Bar height="70%" />
              <Bar height="65%" />
              <Bar height="80%" />
              <Bar height="100%" active />
            </div>
            <div className={styles.chartLabels}>
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Today</span>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Weather */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Weather · Dambulla</h2>
              <span className={styles.cardBadge} style={{ background: 'var(--amber-pale)', color: '#8a5c00' }}>Partly Cloudy</span>
            </div>
            <div className={styles.weatherMain}>
              <span className={styles.weatherIcon}>⛅</span>
              <div>
                <div className={styles.tempValue}>28°</div>
                <p className={styles.weatherDesc}>Feels like 31° · Rain tonight</p>
              </div>
            </div>
            <div className={styles.weatherMeta}>
              <WeatherMeta label="Humidity" value="72%" />
              <WeatherMeta label="Wind" value="14 km/h" />
              <WeatherMeta label="UV Index" value="High 7" />
              <WeatherMeta label="Rainfall" value="68%" />
            </div>
          </div>

          {/* Alerts */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Alerts & Reminders</h2>
              <span className={styles.cardBadge} style={{ background: 'var(--amber-pale)', color: '#8a5c00' }}>2 Active</span>
            </div>
            <div className={styles.alertList}>
              <AlertItem 
                dotColor="var(--amber)" 
                text="Tomato price target Rs 180 reached — good time to sell" 
                time="Today, 6:30 AM" 
              />
              <AlertItem 
                dotColor="var(--red)" 
                text="Fertilize your Beans crop — scheduled for today" 
                time="Reminder · Due today" 
              />
              <AlertItem 
                dotColor="var(--green)" 
                text="Carrot harvest ready in 12 days" 
                time="Crop planner update" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* My Crops */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>My Crops</h2>
          <span className={styles.cardBadge} style={{ background: 'var(--green-pale)', color: 'var(--green)' }}>4 Active</span>
        </div>
        <div className={styles.cropsGrid}>
          <CropItem emoji="🍅" name="Tomato" stage="Flowering stage" progress={65} days="12 days" />
          <CropItem emoji="🥕" name="Carrot" stage="Root development" progress={82} days="12 days" />
          <CropItem emoji="🫘" name="Beans" stage="Germination" progress={20} days="38 days" />
          <CropItem emoji="🥬" name="Cabbage" stage="Head formation" progress={55} days="21 days" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, change, color }: any) {
  return (
    <div className={styles.statCard} style={{ color }}>
      <div className={styles.statIcon}>{icon}</div>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
      <div className={styles.statChange} style={{ color: change.includes('↑') ? 'var(--green)' : change.includes('↓') ? 'var(--red)' : 'inherit' }}>
        {change}
      </div>
    </div>
  );
}

function PriceRow({ name, price, change, up, flat, dotColor }: any) {
  return (
    <div className={styles.priceRow}>
      <div className={styles.vegInfo}>
        <div className={styles.vegDot} style={{ background: dotColor }} />
        <span className={styles.vegName}>{name}</span>
      </div>
      <div className={styles.priceInfo}>
        <span className={styles.priceValue}>{price}</span>
        <span className={styles.priceChange} style={{ 
          background: flat ? '#f0f0f0' : up ? 'var(--green-pale)' : 'var(--red-pale)',
          color: flat ? 'var(--muted)' : up ? 'var(--green)' : 'var(--red)'
        }}>
          {change}
        </span>
      </div>
    </div>
  );
}

function WeatherMeta({ label, value }: any) {
  return (
    <div className={styles.metaItem}>
      <div className={styles.metaLabel}>{label}</div>
      <div className={styles.metaValue}>{value}</div>
    </div>
  );
}

function AlertItem({ dotColor, text, time }: any) {
  return (
    <div className={styles.alertItem}>
      <div className={styles.alertDot} style={{ background: dotColor }} />
      <div>
        <p className={styles.alertText}>{text}</p>
        <p className={styles.alertTime}>{time}</p>
      </div>
    </div>
  );
}

function CropItem({ emoji, name, stage, progress, days }: any) {
  return (
    <div className={styles.cropItem}>
      <div className={styles.cropEmoji}>{emoji}</div>
      <div className={styles.cropContent}>
        <div className={styles.cropName}>{name}</div>
        <div className={styles.cropStage}>{stage}</div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className={styles.cropDays}>{days}</div>
    </div>
  );
}

function Bar({ height, active }: any) {
  return (
    <div 
      className={`${styles.bar} ${active ? styles.active : ''}`} 
      style={{ height }} 
    />
  );
}
