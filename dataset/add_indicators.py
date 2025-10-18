import pandas as pd
import ta

# Read your Binance 4H data
df = pd.read_csv('ETH_4H_2019_2025.csv')

# Ensure timestamp is datetime
df['timestamp'] = pd.to_datetime(df['timestamp'])

# ===============================
# ✅ 1. RSI (Relative Strength Index)
# ===============================
df['rsi'] = ta.momentum.RSIIndicator(close=df['close'], window=14).rsi()

# ===============================
# ✅ 2. EMA (Exponential Moving Average)
# ===============================
df['ema_9'] = ta.trend.EMAIndicator(close=df['close'], window=9).ema_indicator()
df['ema_21'] = ta.trend.EMAIndicator(close=df['close'], window=21).ema_indicator()

# ===============================
# ✅ 3. ATR (Average True Range)
# ===============================
df['atr'] = ta.volatility.AverageTrueRange(
    high=df['high'], low=df['low'], close=df['close'], window=14
).average_true_range()

# ===============================
# ✅ 4. ADX (Average Directional Index)
# ===============================
df['adx'] = ta.trend.ADXIndicator(
    high=df['high'], low=df['low'], close=df['close'], window=14
).adx()

# ===============================
# 🔧 Optional Cleanup: Drop NaN rows (first few will be NaN due to window size)
# ===============================
df.dropna(inplace=True)

# ===============================
# 💾 Save the enhanced dataset
# ===============================
df.to_csv('ETH_4H_with_indicators.csv', index=False)

print("✅ Technical indicators added successfully!")
print(f"📁 Saved file: ETH_4H_with_indicators.csv")
print(df.head())
