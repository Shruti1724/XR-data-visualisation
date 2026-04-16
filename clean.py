import pandas as pd

df = pd.read_csv("pollution_raw.csv")
df = df[["City", "Country", "AQI Value", "AQI Category"]]
df = df.dropna(subset=["AQI Value"])
df = df.drop_duplicates(subset=["City"])
df = df.sort_values("AQI Value", ascending=False)

# Pick cities evenly across the full range
indices = [int(i * (len(df)-1) / 19) for i in range(20)]
df = df.iloc[indices]

df.to_csv("assets/data/pollution.csv", index=False)
print("Done! Rows:", len(df))
print(df[["City", "AQI Value"]].to_string())
