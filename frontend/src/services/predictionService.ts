interface PriceData {
  timestamp: number;
  price: number;
}

export interface PredictionResult {
  trend: 'bullish' | 'bearish' | 'neutral';
  expectedRange: {
    low: number;
    high: number;
  };
  confidenceScore: number;
  analysis: {
    momentum: string;
    volatility: string;
    trend: string;
  };
}

export function calculatePrediction(priceHistory: PriceData[]): PredictionResult {
  if (priceHistory.length < 10) {
    return {
      trend: 'neutral',
      expectedRange: { low: 0, high: 0 },
      confidenceScore: 0,
      analysis: {
        momentum: 'Insufficient data',
        volatility: 'Unknown',
        trend: 'Not enough data for analysis',
      },
    };
  }

  const prices = priceHistory.map((d) => d.price);
  const currentPrice = prices[prices.length - 1];

  const sma20 = calculateSMA(prices.slice(-20));
  const sma50 = prices.length >= 50 ? calculateSMA(prices.slice(-50)) : sma20;
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);

  const rsi = calculateRSI(prices, 14);

  const recentPrices = prices.slice(-12);
  const volatility = calculateVolatility(recentPrices);
  const momentum = calculateMomentum(recentPrices);
  const trendStrength = calculateTrendStrength(prices.slice(-24));

  let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  let confidenceScore = 50;

  const macdSignal = ema12 - ema26;
  const isBullishMACD = macdSignal > 0;
  const isBearishMACD = macdSignal < 0;

  if (currentPrice > sma20 && sma20 > sma50 && momentum > 0 && rsi > 50 && isBullishMACD) {
    trend = 'bullish';
    confidenceScore = Math.min(95, 65 + (trendStrength * 30));
  } else if (currentPrice < sma20 && sma20 < sma50 && momentum < 0 && rsi < 50 && isBearishMACD) {
    trend = 'bearish';
    confidenceScore = Math.min(95, 65 + (trendStrength * 30));
  } else if (rsi > 70) {
    trend = 'bearish';
    confidenceScore = Math.min(80, 60 + (Math.abs(rsi - 70) / 30 * 20));
  } else if (rsi < 30) {
    trend = 'bullish';
    confidenceScore = Math.min(80, 60 + (Math.abs(30 - rsi) / 30 * 20));
  } else {
    confidenceScore = Math.max(30, 50 - (volatility * 20));
  }

  const volatilityFactor = volatility * currentPrice * 1.5;
  const expectedRange = {
    low: currentPrice - volatilityFactor,
    high: currentPrice + volatilityFactor,
  };

  const analysis = {
    momentum: momentum > 0.03
      ? 'Strong positive momentum on 4H'
      : momentum < -0.03
      ? 'Strong negative momentum on 4H'
      : 'Weak momentum',
    volatility: volatility > 0.05
      ? 'High volatility on 4H timeframe'
      : volatility > 0.02
      ? 'Moderate volatility'
      : 'Low volatility - consolidation phase',
    trend: trendStrength > 0.7
      ? `Strong ${trend} trend on 4H chart`
      : trendStrength > 0.4
      ? 'Moderate trend forming'
      : 'Weak trend - ranging market',
  };

  return {
    trend,
    expectedRange,
    confidenceScore: Math.round(confidenceScore),
    analysis,
  };
}

function calculateSMA(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0) / prices.length;
}

function calculateVolatility(prices: number[]): number {
  const mean = calculateSMA(prices);
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
  return Math.sqrt(variance) / mean;
}

function calculateMomentum(prices: number[]): number {
  if (prices.length < 2) return 0;
  const recentAvg = calculateSMA(prices.slice(-6));
  const olderAvg = calculateSMA(prices.slice(-12, -6));
  return (recentAvg - olderAvg) / olderAvg;
}

function calculateTrendStrength(prices: number[]): number {
  if (prices.length < 10) return 0;

  let upMoves = 0;
  let downMoves = 0;

  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) upMoves++;
    else if (change < 0) downMoves++;
  }

  const total = upMoves + downMoves;
  if (total === 0) return 0;

  return Math.abs(upMoves - downMoves) / total;
}

function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const multiplier = 2 / (period + 1);
  let ema = calculateSMA(prices.slice(0, period));

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return ema;
}

function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}
