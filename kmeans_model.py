import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score, confusion_matrix, classification_report
import os

# --- 1. LOAD DATASETS ---
#data_path = "backend/src/api_logs/"
#df_normal = pd.read_csv(os.path.join(data_path, "normal_traffic.csv"))
#df_attack = pd.read_csv(os.path.join(data_path, "attack_traffic.csv"))

# Use the full absolute path to avoid any confusion
data_path = "/Users/arjungurung/Documents/lms project 2/backend/src/api_logs/"

df_normal = pd.read_csv(os.path.join(data_path, "normal_traffic.csv"))
df_attack = pd.read_csv(os.path.join(data_path, "attack_traffic.csv"))
print(f"Loaded {len(df_normal)} normal rows and {len(df_attack)} attack rows.")

# --- 2. PREPROCESSING & FEATURE SCALING ---
# We fit the scaler ONLY on normal data to establish a 'healthy' baseline
scaler = StandardScaler()
X_train = scaler.fit_transform(df_normal)
X_test = scaler.transform(df_attack)

# --- 3. SELECTING K (ELBOW METHOD) ---
# This generates the graph requested in your methodology feedback
wcss = []
for i in range(1, 11):
    kmeans = KMeans(n_clusters=i, init='k-means++', random_state=42)
    kmeans.fit(X_train)
    wcss.append(kmeans.inertia_)

plt.plot(range(1, 11), wcss)
plt.title('Elbow Method (Justifying K=3)')
plt.xlabel('Number of clusters')
plt.ylabel('WCSS')
plt.savefig('elbow_method_results.png')
print("✓ Elbow Method graph saved as 'elbow_method_results.png'")

# --- 4. CLUSTERING (TRAINING THE MODEL) ---
# Using K=3 as per methodology (Read, Write, and Error behaviors)
kmeans = KMeans(n_clusters=3, init='k-means++', random_state=42)
kmeans.fit(X_train)

# Calculate Silhouette Score (Clustering Metric)
sil_score = silhouette_score(X_train, kmeans.labels_)
print(f"✓ Silhouette Score: {sil_score:.4f}")

# --- 5. SETTING ANOMALY THRESHOLD ---
# Calculate Euclidean distance of each normal point to its assigned centroid
distances = kmeans.transform(X_train)
min_distances = np.min(distances, axis=1)

# Threshold = Maximum distance found in normal data (captures network noise)
threshold = np.max(min_distances)
print(f"✓ Anomaly Threshold set at: {threshold:.4f}")

# --- 6. PREDICTION (TESTING AGAINST ATTACKS) ---
# Calculate distance for malicious payloads
test_distances = kmeans.transform(X_test)
min_test_distances = np.min(test_distances, axis=1)

# If distance > threshold, it is an ANOMALY (1), else NORMAL (0)
predictions = [1 if d > threshold else 0 for d in min_test_distances]

# Evaluation Metrics
true_positives = sum(predictions)
tpr = (true_positives / len(df_attack)) * 100

print("\n--- API THREAT DETECTION RESULTS ---")
print(f"Total Attacks Simulated: {len(df_attack)}")
print(f"Attacks Successfully Blocked: {true_positives}")
print(f"True Positive Rate (TPR): {tpr:.2f}%")
print("-------------------------------------")