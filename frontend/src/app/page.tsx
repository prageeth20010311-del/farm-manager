"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import { useAuth } from "./context/AuthContext";
import { fetchFarmerCrops, fetchLatestPrices, fetchFarmerAlerts } from "./api";

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();
  const [crops, setCrops] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Use farmerId from auth, default to 1 for admins or if not found (as fallback)
  const farmerId = user?.farmer_id || 1;

  useEffect(() => {
    if (authLoading || !user) return;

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
  }, [farmerId, user, authLoading]);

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
          <h1 className={styles.greeting}>Good Morning, {user?.name || 'Farmer'} 👋</h1>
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
          {/* Dynamic Weather Widget */}
          <WeatherCard />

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

function WeatherCard() {
  const [city, setCity] = useState("Dambulla");
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async (cityName: string) => {
    setLoading(true);
    setError("");
    try {
      // 1. Geocoding using Nominatim (Free)
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${cityName}&limit=1`);
      const geoData = await geoRes.json();
      
      if (!geoData || geoData.length === 0) throw new Error("City not found");
      
      const { lat, lon, display_name } = geoData[0];
      const displayNameShort = display_name.split(',')[0];

      // 2. Weather using Open-Meteo (Free, No Key)
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl&daily=uv_index_max&timezone=auto`);
      
      if (!weatherRes.ok) throw new Error("Weather data unavailable");
      
      const data = await weatherRes.json();
      
      // Map WMO codes to descriptions/icons
      const getCondition = (code: number) => {
        if (code === 0) return { text: "Clear Sky", icon: "☀️" };
        if (code <= 3) return { text: "Partly Cloudy", icon: "⛅" };
        if (code <= 48) return { text: "Foggy", icon: "🌫️" };
        if (code <= 67) return { text: "Rainy", icon: "🌧️" };
        if (code <= 77) return { text: "Snowy", icon: "❄️" };
        if (code <= 82) return { text: "Showers", icon: "🌦️" };
        return { text: "Thunderstorm", icon: "⛈️" };
      };

      const condition = getCondition(data.current.weather_code);

      setWeather({
        location: { name: displayNameShort, country: display_name.split(',').pop().trim() },
        current: {
          temp_c: data.current.temperature_2m,
          condition: condition,
          humidity: data.current.relative_humidity_2m,
          wind_kph: data.current.wind_speed_10m,
          pressure_mb: data.current.pressure_msl,
          uv: data.daily.uv_index_max[0]
        }
      });
    } catch (err) {
      setError("City not found or service unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeather(city);
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Weather</h2>
        {weather && (
          <span className={styles.cardBadge} style={{ background: 'var(--amber-pale)', color: '#8a5c00' }}>
            {weather.current.condition.text}
          </span>
        )}
      </div>
      
      <form onSubmit={handleSearch} className={styles.weatherSearch}>
        <input 
          type="text" 
          placeholder="Enter city..." 
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={styles.weatherInput}
        />
        <button type="submit" className={styles.weatherBtn}>Go</button>
      </form>

      {loading ? (
        <div className={styles.weatherLoading}>Updating weather...</div>
      ) : error ? (
        <div className={styles.weatherError}>{error}</div>
      ) : weather ? (
        <>
          <div className={styles.weatherMain}>
            <span style={{ fontSize: '3rem' }}>{weather.current.condition.icon}</span>
            <div>
              <div className={styles.tempValue}>{Math.round(weather.current.temp_c)}°</div>
              <p className={styles.weatherDesc}>{weather.location.name}, {weather.location.country}</p>
            </div>
          </div>
          <div className={styles.weatherMeta}>
            <WeatherMeta label="Humidity" value={`${weather.current.humidity}%`} />
            <WeatherMeta label="Wind" value={`${weather.current.wind_kph} km/h`} />
            <WeatherMeta label="Pressure" value={`${Math.round(weather.current.pressure_mb)} mb`} />
            <WeatherMeta label="UV Index" value={weather.current.uv} />
          </div>
        </>
      ) : null}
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
