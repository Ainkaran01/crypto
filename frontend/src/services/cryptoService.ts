interface PriceData {
  timestamp: number;
  price: number;
}

interface CryptoData {
  currentPrice: number;
  priceHistory: PriceData[];
}

export async function fetchETHPrice(): Promise<CryptoData> {
  try {
    const klineResponse = await fetch(
      'https://api.binance.com/api/v3/klines?symbol=ETHUSDT&interval=4h&limit=168'
    );

    if (!klineResponse.ok) {
      throw new Error('Failed to fetch ETH price from Binance');
    }

    const klineData = await klineResponse.json();

    const priceHistory: PriceData[] = klineData.map((candle: any[]) => ({
      timestamp: candle[0],
      price: parseFloat(candle[4]),
    }));

    const tickerResponse = await fetch(
      'https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT'
    );

    if (!tickerResponse.ok) {
      throw new Error('Failed to fetch current ETH price');
    }

    const tickerData = await tickerResponse.json();
    const currentPrice = parseFloat(tickerData.price);

    return {
      currentPrice,
      priceHistory,
    };
  } catch (error) {
    console.error('Error fetching ETH price:', error);
    throw error;
  }
}
