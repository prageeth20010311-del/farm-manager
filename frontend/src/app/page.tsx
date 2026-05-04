"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import { fetchFarmerCrops, fetchLatestPrices, fetchFarmerAlerts } from "./api";

export default function Home() {
  const [crops, setCrops] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const farmerId = 1; // Default farmer for prototype

  useEffect(() => {
    async function loadData() {
      try {
        const [cropsData, pricesData, alertsData] = await Promise.all([
          fetchFarmerCrops(farmerId),
          fetchLatestPrices(),
          fetchFarmerAlerts(farmerId)
        ]);
        setCrops(cropsData);
        setPrices(pricesData.slice(0, 6)); // Limit for dashboard
        setAlerts(alertsData);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activeCropCount = crops.filter(c => c.is_active).length;
  const alertCount = alerts.filter(a => !a.is_triggered).length;

  // Find tomato price specifically for the stat card if available
  const tomatoPrice = prices.find(p => p.vegetable.name === 'Tomato')?.price_today || "185";
  const tomatoPriceYesterday = prices.find(p => p.vegetable.name === 'Tomato')?.price_yesterday || "165";
  const tomatoDiff = ((Number(tomatoPrice) - Number(tomatoPriceYesterday)) / Number(tomatoPriceYesterday) * 100).toFixed(1);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div>
          <h1 className={styles.greeting}>Good Morning, Kamal 👋</h1>
          <p className={styles.dateTag}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Dambulla</p>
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
          value={activeCropCount.toString()} 
          change="Updated live" 
          color="var(--green)" 
        />
        <StatCard 
          icon="📊" 
          label="Avg. Tomato Price" 
          value={`Rs ${tomatoPrice}`} 
          change={`↑ ${tomatoDiff}% from yesterday`} 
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
          value={alertCount.toString()} 
          change="Needs attention" 
          color="var(--red)" 
        />
      </section>

      <div className={styles.mainGrid}>
        {/* Market Prices */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Today's Vegetable Prices</h2>
            <span className={`${styles.cardBadge}`} style={{ background: 'var(--green-pale)', color: 'var(--green)' }}>Live Feed</span>
          </div>
          <div className={styles.priceTable}>
            {prices.length > 0 ? prices.map(p => (
              <PriceRow 
                key={p.id}
                name={p.vegetable.name} 
                price={`Rs ${p.price_today}/kg`} 
                change={`${p.price_today >= p.price_yesterday ? '+' : ''}${((p.price_today - p.price_yesterday) / p.price_yesterday * 100).toFixed(0)}%`} 
                up={p.price_today >= p.price_yesterday} 
                dotColor={p.vegetable.color || "#52b788"} 
              />
            )) : (
              <p style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
                {loading ? "Loading prices..." : "No price data available. Run seed script."}
              </p>
            )}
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
              <span className={styles.cardBadge} style={{ background: 'var(--amber-pale)', color: '#8a5c00' }}>{alertCount} Active</span>
            </div>
            <div className={styles.alertList}>
              {alerts.length > 0 ? alerts.map(a => (
                <AlertItem 
                  key={a.id}
                  dotColor={a.is_triggered ? "var(--green)" : "var(--amber)"} 
                  text={`${a.vegetable.name} target price Rs ${a.target_price} ${a.direction}`} 
                  time="Status updated" 
                />
              )) : (
                <p style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.8rem' }}>No active alerts.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* My Crops */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>My Crops</h2>
          <span className={styles.cardBadge} style={{ background: 'var(--green-pale)', color: 'var(--green)' }}>{activeCropCount} Active</span>
        </div>
        <div className={styles.cropsGrid}>
          {crops.length > 0 ? crops.map(c => (
            <CropItem 
              key={c.id}
              emoji={c.vegetable.emoji} 
              name={c.vegetable.name} 
              stage={c.stage} 
              progress={65} // In a real app, calculate based on planted_on
              days={`${c.total_harvest_days} days`} 
            />
          )) : (
            <p style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
              {loading ? "Loading crops..." : "No active crops. Add some in the database!"}
            </p>
          )}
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
