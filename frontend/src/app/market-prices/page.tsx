"use client";

import { useEffect, useState, useMemo } from "react";
import styles from "./page.module.css";
import { fetchVegetables, fetchMarkets, fetchLatestPrices } from "../api";

export default function MarketPrices() {
  const [vegetables, setVegetables] = useState<any[]>([]);
  const [markets, setMarkets] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedVegName, setSelectedVegName] = useState("Tomato");
  const [alertSet, setAlertSet] = useState<Record<string, boolean>>({});
  const [period, setPeriod] = useState("7d");

  useEffect(() => {
    async function loadData() {
      try {
        const [vegData, marketData, priceData] = await Promise.all([
          fetchVegetables(),
          fetchMarkets(),
          fetchLatestPrices()
        ]);
        setVegetables(vegData);
        setMarkets(marketData);
        setPrices(priceData);
      } catch (error) {
        console.error("Error loading market data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredPrices = useMemo(() => {
    return prices.filter(p => {
      const matchesSearch = p.vegetable.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      
      if (filter === "all") return true;
      if (filter === "up") return p.price_today > p.price_yesterday;
      if (filter === "down") return p.price_today < p.price_yesterday;
      return p.vegetable.category === filter;
    });
  }, [search, filter, prices]);

  const selectedPrice = prices.find(p => p.vegetable.name === selectedVegName) || prices[0];

  const toggleAlert = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAlertSet(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const highestPrice = useMemo(() => [...prices].sort((a, b) => Number(b.price_today) - Number(a.price_today))[0], [prices]);
  const lowestPrice = useMemo(() => [...prices].sort((a, b) => Number(a.price_today) - Number(b.price_today))[0], [prices]);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.titleGroup}>
          <h1>Market Prices</h1>
          <p className={styles.dateTag}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Live rates</p>
        </div>
        <select className={styles.marketSelect}>
          <option value="all">🏪 All Markets</option>
          {markets.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </header>

      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <div className={styles.searchInput}>
          <span>🔍</span>
          <input 
            type="text" 
            placeholder="Search vegetable..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <FilterButton label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        <FilterButton label="Leafy" active={filter === "leafy"} onClick={() => setFilter("leafy")} />
        <FilterButton label="Root" active={filter === "root"} onClick={() => setFilter("root")} />
        <FilterButton label="Fruit Veg" active={filter === "fruit"} onClick={() => setFilter("fruit")} />
        <FilterButton label="↑ Rising" active={filter === "up"} onClick={() => setFilter("up")} />
        <FilterButton label="↓ Falling" active={filter === "down"} onClick={() => setFilter("down")} />
      </div>

      {/* Stats Row */}
      <section className={styles.statsRow}>
        <StatCard 
          label="Highest Today" 
          value={highestPrice ? `Rs ${highestPrice.price_today}` : "..."} 
          change={highestPrice ? `${highestPrice.vegetable.name} ↑${((highestPrice.price_today - highestPrice.price_yesterday)/highestPrice.price_yesterday*100).toFixed(0)}%` : ""} 
          up 
        />
        <StatCard 
          label="Lowest Today" 
          value={lowestPrice ? `Rs ${lowestPrice.price_today}` : "..."} 
          change={lowestPrice ? `${lowestPrice.vegetable.name} ↓${Math.abs((lowestPrice.price_today - lowestPrice.price_yesterday)/lowestPrice.price_yesterday*100).toFixed(0)}%` : ""} 
          down 
        />
        <StatCard label="Most Active" value="Tomato" change="High trade volume" up />
        <StatCard label="Items Tracked" value={prices.length.toString()} change="Updated live" />
      </section>

      <main className={styles.mainGrid}>
        {/* Table */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>All Vegetables</h2>
            <span className={styles.updatedTag}>🟢 Live · {loading ? "Updating..." : "Last updated recently"}</span>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Vegetable</th>
                  <th>Price / kg</th>
                  <th>Yesterday</th>
                  <th>Change</th>
                  <th>7-Day Trend</th>
                  <th>Alert</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrices.map(p => (
                  <tr 
                    key={p.id} 
                    className={`${styles.row} ${selectedVegName === p.vegetable.name ? styles.rowActive : ''}`}
                    onClick={() => setSelectedVegName(p.vegetable.name)}
                  >
                    <td>
                      <div className={styles.vegCell}>
                        <div className={styles.vegEmoji}>{p.vegetable.emoji}</div>
                        <div>
                          <div className={styles.vegNameText}>{p.vegetable.name}</div>
                          <div className={styles.vegCat}>{p.vegetable.category}</div>
                        </div>
                      </div>
                    </td>
                    <td><div className={styles.priceText}>Rs {p.price_today}</div></td>
                    <td><div style={{ color: 'var(--muted)' }}>Rs {p.price_yesterday}</div></td>
                    <td>
                      <ChangeBadge 
                        val={p.price_today} 
                        old={p.price_yesterday} 
                      />
                    </td>
                    <td>
                      <div className={styles.sparkline}>
                        <Sparkline data={[100, 112, 95, 130, 122, 148, 185]} /> {/* Placeholder for trend */}
                      </div>
                    </td>
                    <td>
                      <button 
                        className={`${styles.alertBtn} ${alertSet[p.vegetable.name] ? styles.alertBtnSet : ''}`}
                        onClick={(e) => toggleAlert(p.vegetable.name, e)}
                      >
                        {alertSet[p.vegetable.name] ? '🔔' : '🔕'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel */}
        <div className={styles.rightPanel}>
          {selectedPrice && (
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <h2 className={styles.cardTitle}>{selectedPrice.vegetable.emoji} {selectedPrice.vegetable.name}</h2>
                <div className={styles.chartTabs}>
                  <button className={`${styles.chartTab} ${period === '7d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('7d')}>7D</button>
                  <button className={`${styles.chartTab} ${period === '30d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('30d')}>30D</button>
                  <button className={`${styles.chartTab} ${period === '90d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('90d')}>90D</button>
                </div>
              </div>
              <div className={styles.chartPrice}>Rs {selectedPrice.price_today}</div>
              <div className={`${styles.chartSub} ${selectedPrice.price_today > selectedPrice.price_yesterday ? styles.up : styles.down}`}>
                {selectedPrice.price_today > selectedPrice.price_yesterday ? '↑' : '↓'} Rs {Math.abs(selectedPrice.price_today - selectedPrice.price_yesterday)} from yesterday ({((Math.abs(selectedPrice.price_today - selectedPrice.price_yesterday) / selectedPrice.price_yesterday) * 100).toFixed(1)}%)
              </div>
              <div className={styles.chartArea}>
                <LineChart data={[100, 112, 95, 130, 122, 148, 185]} />
              </div>
              <div className={styles.xLabels}>
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Today</span>
              </div>
            </div>
          )}

          <div className={styles.moversCard}>
            <div className={styles.cardHeader} style={{ padding: '0 0 1rem', borderBottom: '1px solid var(--border)' }}>
              <h2 className={styles.cardTitle}>Top Movers Today</h2>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <p className={styles.moverSectionTitle}>Rising ↑</p>
              {prices.filter(p => p.price_today > p.price_yesterday).slice(0, 3).map(p => (
                <MoverItem key={p.id} emoji={p.vegetable.emoji} name={p.vegetable.name} price={p.price_today} change={`+${((p.price_today - p.price_yesterday)/p.price_yesterday*100).toFixed(0)}%`} up />
              ))}
              
              <p className={styles.moverSectionTitle} style={{ marginTop: '1.25rem' }}>Falling ↓</p>
              {prices.filter(p => p.price_today < p.price_yesterday).slice(0, 2).map(p => (
                <MoverItem key={p.id} emoji={p.vegetable.emoji} name={p.vegetable.name} price={p.price_today} change={`${((p.price_today - p.price_yesterday)/p.price_yesterday*100).toFixed(0)}%`} down />
              ))}
            </div>
          </div>

          <div className={styles.alertHint}>
            🔔 <strong>Price Alerts:</strong> Tap the bell icon on any vegetable to set a target price notification.
          </div>
        </div>
      </main>
    </div>
  );
}

function FilterButton({ label, active, onClick }: any) {
  return (
    <button 
      className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ''}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function StatCard({ label, value, change, up, down }: any) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
      <div className={`${styles.statChange} ${up ? styles.up : down ? styles.down : ''}`}>
        {change}
      </div>
    </div>
  );
}

function ChangeBadge({ val, old }: any) {
  const p = (((val - old) / old) * 100).toFixed(1);
  const up = val > old;
  const down = val < old;
  const flat = val === old;
  
  return (
    <span className={`${styles.changeBadge} ${up ? styles.bgUp : down ? styles.bgDown : styles.bgFlat}`}>
      {up ? '↑' : down ? '↓' : '–'} {Math.abs(Number(p))}%
    </span>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  return (
    <>
      {data.map((v, i) => {
        const h = Math.round(10 + ((v - min) / range) * 14);
        return (
          <div 
            key={i} 
            className={`${styles.sparkBar} ${i === data.length - 1 ? styles.sparkBarActive : ''}`} 
            style={{ height: `${h}px` }}
          />
        );
      })}
    </>
  );
}

function MoverItem({ emoji, name, price, change, up, down }: any) {
  return (
    <div className={styles.moverItem}>
      <div className={styles.moverLeft}>
        <span className={styles.moverEmoji}>{emoji}</span>
        <div>
          <div className={styles.moverName}>{name}</div>
          <div className={styles.moverPrice}>Rs {price}/kg</div>
        </div>
      </div>
      <div className={`${styles.moverChange} ${up ? styles.up : down ? styles.down : ''}`}>
        {change}
      </div>
    </div>
  );
}

function LineChart({ data }: { data: number[] }) {
  const W = 300, H = 140, pad = 10;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  
  const xs = data.map((_, i) => pad + i * (W - 2 * pad) / (data.length - 1));
  const ys = data.map(v => H - pad - ((v - min) / range) * (H - 2 * pad));
  
  const lineD = 'M' + xs.map((x, i) => `${x} ${ys[i]}`).join(' L');
  const areaD = lineD + ` L${xs[xs.length - 1]} ${H} L${xs[0]} ${H} Z`;
  
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#52b788" stopOpacity="0.2"/>
          <stop offset="100%" stopColor="#52b788" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={areaD} fill="url(#areaGrad)" />
      <path d={lineD} fill="none" stroke="#2d6a4f" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
