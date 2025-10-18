interface PriceData {
  timestamp: number;
  price: number;
}

interface PriceChartProps {
  priceHistory: PriceData[];
}

export function PriceChart({ priceHistory }: PriceChartProps) {
  if (priceHistory.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading chart data...
      </div>
    );
  }

  const prices = priceHistory.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;

  const chartHeight = 200;
  const chartWidth = 100;

  const points = priceHistory
    .map((data, index) => {
      const x = (index / (priceHistory.length - 1)) * chartWidth;
      const y = chartHeight - ((data.price - minPrice) / priceRange) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">4-Hour Chart (Last 28 Days)</h3>
      <div className="relative">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-64"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <polyline
            fill="url(#chartGradient)"
            stroke="none"
            points={`0,${chartHeight} ${points} ${chartWidth},${chartHeight}`}
          />

          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="0.5"
            points={points}
          />
        </svg>

        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>28 days ago</span>
          <span>Now</span>
        </div>
      </div>
    </div>
  );
}
