const API_BASE_URL = "http://localhost:8000";

export async function fetchVegetables() {
  const response = await fetch(`${API_BASE_URL}/vegetables/`);
  if (!response.ok) throw new Error("Failed to fetch vegetables");
  return response.json();
}

export async function fetchMarkets() {
  const response = await fetch(`${API_BASE_URL}/markets/`);
  if (!response.ok) throw new Error("Failed to fetch markets");
  return response.json();
}

export async function fetchLatestPrices(marketId?: number) {
  const url = marketId ? `${API_BASE_URL}/prices/?market_id=${marketId}` : `${API_BASE_URL}/prices/`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch prices");
  return response.json();
}

export async function fetchFarmerCrops(farmerId: number) {
  const response = await fetch(`${API_BASE_URL}/farmers/${farmerId}/crops/`);
  if (!response.ok) throw new Error("Failed to fetch farmer crops");
  return response.json();
}

export async function fetchFarmerAlerts(farmerId: number) {
  const response = await fetch(`${API_BASE_URL}/farmers/${farmerId}/alerts/`);
  if (!response.ok) throw new Error("Failed to fetch farmer alerts");
  return response.json();
}
