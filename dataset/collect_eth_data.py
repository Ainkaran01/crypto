import ccxt
import pandas as pd
import time
from datetime import datetime, timedelta
from tqdm import tqdm

# Initialize Binance exchange
exchange = ccxt.binance()

symbol = 'ETH/USDT'
timeframe = '4h'
limit = 1000  # Binance max candles per request

# Start date (5 years back)
since = exchange.parse8601('2019-01-01T00:00:00Z')

# Empty list to store all data
all_data = []

print("📡 Fetching 5 years of ETH/USDT 4-hour data from Binance...")

# Loop until we reach current date
while True:
    # Fetch batch of OHLCV data
    data = exchange.fetch_ohlcv(symbol, timeframe=timeframe, since=since, limit=limit)
    if not data:
        break
    all_data += data
    
    # Move the timestamp forward to next candle after last one fetched
    since = data[-1][0] + (4 * 60 * 60 * 1000)
    
    # Binance rate limit protection
    time.sleep(exchange.rateLimit / 1000)
    
    # Stop when reached current time
    if since > exchange.milliseconds():
        break

# Convert to DataFrame
df = pd.DataFrame(all_data, columns=['timestamp','open','high','low','close','volume'])

# Convert timestamp to readable datetime
df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')

# Save to CSV
df.to_csv('ETH_4H_2019_2025.csv', index=False)

print("✅ Data collection complete!")
print(f"📁 Saved file: ETH_4H_2019_2025.csv")
print(f"📊 Total candles collected: {len(df)}")

# Preview first few rows
print(df.head())

import matplotlib.pyplot as plt

plt.figure(figsize=(12,6))
plt.plot(df['timestamp'], df['close'])
plt.title('ETH/USDT Price (4H)')
plt.xlabel('Time')
plt.ylabel('Price (USD)')
plt.show()
