import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchETHPrice } from './services/cryptoService';
import { calculatePrediction, PredictionResult } from './services/predictionService';
import { PriceChart } from './components/PriceChart';
import { PredictionCard } from './components/PredictionCard';

interface PriceData {
  timestamp: number;
  price: number;
}

function App() {
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceHistory, setPriceHistory] = useState<PriceData[]>([]);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchETHPrice();
      setCurrentPrice(data.currentPrice);
      setPriceHistory(data.priceHistory);
      const predictionResult = calculatePrediction(data.priceHistory);
      setPrediction(predictionResult);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, []);

  const getPriceChange = () => {
    if (priceHistory.length < 2) return { value: 0, percentage: 0 };
    const oldPrice = priceHistory[priceHistory.length - 25]?.price || priceHistory[0].price;
    const change = currentPrice - oldPrice;
    const percentage = (change / oldPrice) * 100;
    return { value: change, percentage };
  };

  const priceChange = getPriceChange();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-gray-900">ETH Price Dashboard</h1>
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
          <p className="text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>

        {loading && !currentPrice ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading market data...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
              <div className="flex items-baseline gap-4">
                <h2 className="text-5xl font-bold text-gray-900">
                  ${currentPrice.toFixed(2)}
                </h2>
                <div className={`text-xl font-semibold ${priceChange.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {priceChange.value >= 0 ? '+' : ''}
                  ${priceChange.value.toFixed(2)} ({priceChange.percentage >= 0 ? '+' : ''}
                  {priceChange.percentage.toFixed(2)}%)
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-2">24h Change</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <PriceChart priceHistory={priceHistory} />
              </div>
              <div>
                {prediction && (
                  <PredictionCard prediction={prediction} currentPrice={currentPrice} />
                )}
              </div>
            </div>

            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> This prediction model uses 4-hour timeframe technical analysis including EMA, MACD, RSI,
                moving averages, momentum indicators, and volatility measures. Data updates every second.
                Predictions are for informational purposes only and should not be considered financial advice.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
