import pandas as pd
import numpy as np

# Load dataset with indicators
df = pd.read_csv('ETH_4H_with_indicators.csv')

# ===============================
# 🔍 1. Head and Shoulders
# ===============================
def detect_head_and_shoulders(prices):
    pattern = [0]*len(prices)
    for i in range(2, len(prices)-2):
        left = prices[i-2]
        head = prices[i]
        right = prices[i+2]
        if head > left and head > right:
            pattern[i] = 1
    return pattern

# ===============================
# 🔍 2. Double Top
# ===============================
def detect_double_top(prices):
    pattern = [0]*len(prices)
    for i in range(2, len(prices)-2):
        if abs(prices[i] - prices[i-2]) < 0.005*prices[i]:
            if prices[i] > prices[i-1] and prices[i] > prices[i+1]:
                pattern[i] = 1
    return pattern

# ===============================
# 🔍 3. Ascending Triangle
# ===============================
def detect_ascending_triangle(highs, lows):
    pattern = [0]*len(highs)
    for i in range(4, len(highs)):
        if highs[i] < highs[i-1] and lows[i] > lows[i-1]:
            pattern[i] = 1
    return pattern

# ===============================
# 🔍 4. Flag Pattern
# ===============================
def detect_flag_pattern(prices):
    pattern = [0]*len(prices)
    for i in range(5, len(prices)):
        window = prices[i-5:i]
        arr = window.values  # ✅ convert Series to array
        if arr[0] < arr[-1] and np.ptp(arr) < 0.02 * arr[-1]:
            pattern[i] = 1
    return pattern


# Apply detections
df['head_and_shoulders'] = detect_head_and_shoulders(df['close'])
df['double_top'] = detect_double_top(df['close'])
df['ascending_triangle'] = detect_ascending_triangle(df['high'], df['low'])
df['flag_pattern'] = detect_flag_pattern(df['close'])

# Combine as one confidence value (optional)
df['pattern_confidence'] = df[['head_and_shoulders', 'double_top', 'ascending_triangle', 'flag_pattern']].sum(axis=1)

# Save new dataset
df.to_csv('ETH_4H_with_patterns.csv', index=False)

print("✅ Chart pattern detection complete!")
print(f"📁 Saved file: ETH_4H_with_patterns.csv")
print(df[['timestamp', 'close', 'head_and_shoulders', 'double_top', 'ascending_triangle', 'flag_pattern']].tail(10))
