import pandas as pd

# Load dataset with indicators + patterns
df = pd.read_csv('ETH_4H_with_patterns.csv')

# ===============================
# 🔍 Trend Labeling Logic
# ===============================
def get_trend_label(row):
    if row['ema_9'] > row['ema_21'] and row['rsi'] > 55:
        return 1   # Uptrend
    elif row['ema_9'] < row['ema_21'] and row['rsi'] < 45:
        return -1  # Downtrend
    else:
        return 0   # Sideways / Neutral

df['trend_label'] = df.apply(get_trend_label, axis=1)

# ===============================
# 🔍 Optional: Future Return (for range prediction)
# ===============================
df['future_return'] = df['close'].shift(-1) - df['close']

# Drop last row (no future value)
df.dropna(inplace=True)

# Save final dataset
df.to_csv('ETH_4H_final_dataset.csv', index=False)

print("✅ Trend labeling complete!")
print(f"📁 Saved file: ETH_4H_final_dataset.csv")
print(df[['timestamp', 'close', 'ema_9', 'ema_21', 'rsi', 'trend_label']].tail(10))
