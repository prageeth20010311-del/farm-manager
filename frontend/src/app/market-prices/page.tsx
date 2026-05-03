"use client";

import { useState, useMemo } from "react";
import styles from "./page.module.css";

const initialVegetables = [
  { emoji: '🍅', name: 'Tomato', cat: 'fruit', price: 185, yesterday: 165, spark: [100, 112, 95, 130, 122, 148, 185], color: '#e05c5c' },
  { emoji: '🫘', name: 'Beans', cat: 'fruit', price: 220, yesterday: 210, spark: [180, 195, 210, 200, 215, 205, 220], color: '#52b788' },
  { emoji: '🥕', name: 'Carrot', cat: 'root', price: 140, yesterday: 152, spark: [160, 155, 148, 152, 150, 148, 140], color: '#e9a227' },
  { emoji: '🥬', name: 'Cabbage', cat: 'leafy', price: 95, yesterday: 95, spark: [90, 92, 95, 93, 96, 95, 95], color: '#3a86ff' },
  { emoji: '🍆', name: 'Brinjal', cat: 'fruit', price: 310, yesterday: 262, spark: [200, 220, 240, 255, 270, 280, 310], color: '#9b5de5' },
  { emoji: '🧅', name: 'Leeks', cat: 'leafy', price: 260, yesterday: 268, spark: [280, 275, 270, 265, 262, 265, 260], color: '#f15bb5' },
  { emoji: '🥒', name: 'Bitter Gourd', cat: 'fruit', price: 380, yesterday: 312, spark: [260, 280, 295, 310, 320, 340, 380], color: '#2d6a4f' },
  { emoji: '🎃', name: 'Pumpkin', cat: 'root', price: 45, yesterday: 53, spark: [70, 65, 60, 58, 55, 50, 45], color: '#e9a227' },
  { emoji: '🥦', name: 'Broccoli', cat: 'leafy', price: 290, yesterday: 275, spark: [240, 250, 260, 265, 270, 278, 290], color: '#52b788' },
  { emoji: '🧄', name: 'Garlic', cat: 'root', price: 480, yesterday: 460, spark: [420, 430, 440, 448, 455, 462, 480], color: '#888' },
  { emoji: '🥔', name: 'Potato', cat: 'root', price: 120, yesterday: 115, spark: [100, 105, 108, 110, 112, 116, 120], color: '#c68b2b' },
  { emoji: '🌿', name: 'Mukunuwenna', cat: 'leafy', price: 60, yesterday: 55, spark: [50, 52, 54, 55, 56, 57, 60], color: '#3a86ff' },
];

export default function MarketPrices() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedVegName, setSelectedVegName] = useState("Tomato");
  const [alertSet, setAlertSet] = useState<Record<string, boolean>>({});
  const [period, setPeriod] = useState("7d");

  const filteredVegetables = useMemo(() => {
    return initialVegetables.filter(v => {
      const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      
      if (filter === "all") return true;
      if (filter === "up") return v.price > v.yesterday;
      if (filter === "down") return v.price < v.yesterday;
      return v.cat === filter;
    });
  }, [search, filter]);

  const selectedVeg = initialVegetables.find(v => v.name === selectedVegName) || initialVegetables[0];

  const toggleAlert = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAlertSet(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.titleGroup}>
          <h1>Market Prices</h1>
          <p className={styles.dateTag}>Sunday, 3 May 2026 · Live rates</p>
        </div>
        <select className={styles.marketSelect}>
          <option>🏪 All Markets</option>
          <option>Pettah Market</option>
          <option>Dambulla Economic Centre</option>
          <option>Narahenpita</option>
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
        <StatCard label="Highest Today" value="Rs 380" change="Bitter Gourd ↑22%" up />
        <StatCard label="Lowest Today" value="Rs 45" change="Pumpkin ↓15%" down />
        <StatCard label="Most Active" value="Tomato" change="High trade volume" up />
        <StatCard label="Items Tracked" value="18" change="Updated 6:00 AM" />
      </section>

      <main className={styles.mainGrid}>
        {/* Table */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>All Vegetables</h2>
            <span className={styles.updatedTag}>🟢 Live · Last updated 6:05 AM</span>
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
                {filteredVegetables.map(v => (
                  <tr 
                    key={v.name} 
                    className={`${styles.row} ${selectedVegName === v.name ? styles.rowActive : ''}`}
                    onClick={() => setSelectedVegName(v.name)}
                  >
                    <td>
                      <div className={styles.vegCell}>
                        <div className={styles.vegEmoji}>{v.emoji}</div>
                        <div>
                          <div className={styles.vegNameText}>{v.name}</div>
                          <div className={styles.vegCat}>{v.cat}</div>
                        </div>
                      </div>
                    </td>
                    <td><div className={styles.priceText}>Rs {v.price}</div></td>
                    <td><div style={{ color: 'var(--muted)' }}>Rs {v.yesterday}</div></td>
                    <td>
                      <ChangeBadge 
                        val={v.price} 
                        old={v.yesterday} 
                      />
                    </td>
                    <td>
                      <div className={styles.sparkline}>
                        <Sparkline data={v.spark} />
                      </div>
                    </td>
                    <td>
                      <button 
                        className={`${styles.alertBtn} ${alertSet[v.name] ? styles.alertBtnSet : ''}`}
                        onClick={(e) => toggleAlert(v.name, e)}
                      >
                        {alertSet[v.name] ? '🔔' : '🔕'}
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
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h2 className={styles.cardTitle}>{selectedVeg.emoji} {selectedVeg.name}</h2>
              <div className={styles.chartTabs}>
                <button className={`${styles.chartTab} ${period === '7d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('7d')}>7D</button>
                <button className={`${styles.chartTab} ${period === '30d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('30d')}>30D</button>
                <button className={`${styles.chartTab} ${period === '90d' ? styles.chartTabActive : ''}`} onClick={() => setPeriod('90d')}>90D</button>
              </div>
            </div>
            <div className={styles.chartPrice}>Rs {selectedVeg.price}</div>
            <div className={`${styles.chartSub} ${selectedVeg.price > selectedVeg.yesterday ? styles.up : styles.down}`}>
              {selectedVeg.price > selectedVeg.yesterday ? '↑' : '↓'} Rs {Math.abs(selectedVeg.price - selectedVeg.yesterday)} from yesterday ({((Math.abs(selectedVeg.price - selectedVeg.yesterday) / selectedVeg.yesterday) * 100).toFixed(1)}%)
            </div>
            <div className={styles.chartArea}>
              <LineChart data={selectedVeg.spark} />
            </div>
            <div className={styles.xLabels}>
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Today</span>
            </div>
          </div>

          <div className={styles.moversCard}>
            <div className={styles.cardHeader} style={{ padding: '0 0 1rem', borderBottom: '1px solid var(--border)' }}>
              <h2 className={styles.cardTitle}>Top Movers Today</h2>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <p className={styles.moverSectionTitle}>Rising ↑</p>
              <MoverItem emoji="🍆" name="Brinjal" price="310" change="+18%" up />
              <MoverItem emoji="🥒" name="Bitter Gourd" price="380" change="+22%" up />
              <MoverItem emoji="🍅" name="Tomato" price="185" change="+12%" up />
              
              <p className={styles.moverSectionTitle} style={{ marginTop: '1.25rem' }}>Falling ↓</p>
              <MoverItem emoji="🎃" name="Pumpkin" price="45" change="-15%" down />
              <MoverItem emoji="🥕" name="Carrot" price="140" change="-8%" down />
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
