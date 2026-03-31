import streamlit as st
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.cm as cm
import io
import os
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score, silhouette_samples
from matplotlib.lines import Line2D

# --- PAGE SETUP ---
st.set_page_config(page_title="API Threat Intelligence Lab", layout="wide")

# --- DATA LOADING ---
path = "backend/src/api_logs/"
normal_file = os.path.join(path, "normal_traffic.csv")
attack_file = os.path.join(path, "attack_traffic.csv")
live_file = os.path.join(path, "live_owasp_traffic.csv")

st.title("🛡️ API Threat Detection Research Dashboard")
st.markdown("---")

# Check if files exist
if not os.path.exists(normal_file) or not os.path.exists(attack_file):
    st.error(f"Missing CSV files in {path}. Please run your data collection first.")
    st.stop()

# Load datasets
df_normal = pd.read_csv(normal_file)
df_attack = pd.read_csv(attack_file)
df_live = pd.read_csv(live_file) if os.path.exists(live_file) else None

# --- SIDEBAR CONFIGURATION ---
st.sidebar.header("🔬 Model Configuration")
k_val = st.sidebar.slider("Number of Clusters (K)", 2, 6, 3)
threshold_pct = st.sidebar.slider("Anomaly Sensitivity (Percentile)", 90, 100, 99)
st.sidebar.markdown("---")
st.sidebar.write(f"**Normal Baseline Size:** {len(df_normal)} records")

# --- GLOBAL ML ENGINE ---
scaler = StandardScaler()
X_train = scaler.fit_transform(df_normal)
X_sim = scaler.transform(df_attack)

kmeans = KMeans(n_clusters=k_val, init='k-means++', random_state=42, n_init=10)
kmeans.fit(X_train)
labels = kmeans.labels_
centroids = kmeans.cluster_centers_

# Anomaly Threshold logic
distances_train = np.min(kmeans.transform(X_train), axis=1)
threshold = np.percentile(distances_train, threshold_pct)

# --- TABS SETUP ---
tab1, tab2 = st.tabs(["🔬 Research & Technical Validation", "🛡️ Operational Security Monitor"])

# ==========================================
# TAB 1: RESEARCH & TECHNICAL VALIDATION
# ==========================================
with tab1:
    st.header("Technical Clustering Metrics")
    
    m1, m2, m3 = st.columns(3)
    sil = silhouette_score(X_train, labels)
    m1.metric("Silhouette Score", f"{sil:.3f}")
    m2.metric("Geometric Threshold", f"{threshold:.2f}")
    m3.metric("Normal Baseline", len(df_normal))

    st.subheader("📍 Behavioral Cluster Visualization (PCA)")
    pca = PCA(n_components=2)
    X_train_2d = pca.fit_transform(X_train)
    X_sim_2d = pca.transform(X_sim)
    centroids_2d = pca.transform(centroids)
    
    fig_pca, ax_pca = plt.subplots(figsize=(12, 6))
    ax_pca.scatter(X_train_2d[:, 0], X_train_2d[:, 1], c=labels, cmap='viridis', s=20, alpha=0.3)
    ax_pca.scatter(X_sim_2d[:, 0], X_sim_2d[:, 1], c='red', marker='x', s=40, alpha=0.5)
    for i, center in enumerate(centroids_2d):
        ax_pca.scatter(center[0], center[1], c='white', edgecolors='black', marker='o', s=300)
        ax_pca.annotate(f"C{i+1}", (center[0], center[1]), fontsize=10, fontweight='bold', ha='center', va='center')
    ax_pca.set_title("PCA API Behavior Mapping")
    legend_elements = [Line2D([0], [0], marker='o', color='w', label='Normal Traffic', markerfacecolor='purple'),
                       Line2D([0], [0], marker='x', color='red', label='Detected Attacks')]
    ax_pca.legend(handles=legend_elements)
    st.pyplot(fig_pca)
    
    pca_buf = io.BytesIO()
    fig_pca.savefig(pca_buf, format="png", dpi=300, bbox_inches='tight')
    st.download_button("📥 Download PCA Cluster Map", pca_buf.getvalue(), "pca_clusters.png", "image/png")

    st.subheader("📊 Silhouette Analysis: Cluster Consistency")
    sample_values = silhouette_samples(X_train, labels)
    fig_sil, ax_sil = plt.subplots(figsize=(10, 5))
    y_lower = 10
    for i in range(k_val):
        ith_cluster_values = sample_values[labels == i]
        ith_cluster_values.sort()
        size_cluster_i = ith_cluster_values.shape[0]
        y_upper = y_lower + size_cluster_i
        color = cm.nipy_spectral(float(i) / k_val)
        ax_sil.fill_betweenx(np.arange(y_lower, y_upper), 0, ith_cluster_values, facecolor=color, alpha=0.7)
        y_lower = y_upper + 10
    ax_sil.axvline(x=sil, color="red", linestyle="--")
    st.pyplot(fig_sil)
    
    sil_buf = io.BytesIO()
    fig_sil.savefig(sil_buf, format="png", dpi=300, bbox_inches='tight')
    st.download_button("📥 Download Silhouette Diagram", sil_buf.getvalue(), "silhouette_plot.png", "image/png")

    st.subheader("📐 Elbow Method: Selection Justification")
    wcss = []
    for i in range(1, 11):
        wcss.append(KMeans(n_clusters=i, random_state=42, n_init=10).fit(X_train).inertia_)
    fig_elbow, ax_elbow = plt.subplots(figsize=(10, 4))
    ax_elbow.plot(range(1, 11), wcss, marker='o', color='purple')
    ax_elbow.axvline(x=k_val, color='red', linestyle='--')
    plt.tight_layout()
    st.pyplot(fig_elbow)
    
    elb_buf = io.BytesIO()
    fig_elbow.savefig(elb_buf, format="png", dpi=300, bbox_inches='tight')
    st.download_button("📥 Download Elbow Graph", elb_buf.getvalue(), "elbow_graph.png", "image/png")

# ==========================================
# TAB 2: OPERATIONAL SECURITY MONITOR
# ==========================================
with tab2:
    st.header("🛡️ API Threat Intelligence Monitor")
    
    sim_distances = np.min(kmeans.transform(X_sim), axis=1)
    results = df_attack.copy()
    results['Distance'] = sim_distances
    results['Detected'] = results['Distance'] > threshold
    
    def classify_threat(row):
        if not row['Detected']: return "Passed (False Negative)"
        if row['payload_length'] > 1000: return "Buffer Overflow"
        if row['special_char_count'] > 15: return "Injection (SQLi/XSS)"
        if row['url_length'] > 60: return "Path Traversal / BOLA"
        return "Generic Logic Anomaly"

    results['Threat_Type'] = results.apply(classify_threat, axis=1)

    c1, c2, c3, c4 = st.columns(4)
    total = len(results)
    blocked = results['Detected'].sum()
    passed = total - blocked
    sim_tpr = (blocked/total)*100
    c1.metric("Total Malicious Requests", total)
    c2.metric("Blocked by ML", blocked, delta="Secure")
    c3.metric("Passed (Bypassed)", passed, delta="Risk", delta_color="inverse")
    c4.metric("Simulated TPR", f"{sim_tpr:.1f}%")

    col_pie, col_bar = st.columns([1, 1])
    
    with col_pie:
        st.subheader("Threat Category Distribution")
        threat_counts = results[results['Detected'] == True]['Threat_Type'].value_counts()
        fig_pie, ax_pie = plt.subplots(figsize=(6,6))
        threat_counts.plot(kind='pie', autopct='%1.1f%%', ax=ax_pie, colors=['#ff4b4b', '#ff9f1a', '#1d3557', '#457b9d'])
        ax_pie.set_ylabel("")
        st.pyplot(fig_pie)
        
        pie_buf = io.BytesIO()
        fig_pie.savefig(pie_buf, format="png", dpi=300, bbox_inches='tight')
        st.download_button("📥 Download Threat Pie Chart", pie_buf.getvalue(), "threat_distribution.png", "image/png")

    with col_bar:
        st.subheader("Benchmark: Simulated vs. Live OWASP")
        if df_live is not None:
            X_live = scaler.transform(df_live)
            live_dist = np.min(kmeans.transform(X_live), axis=1)
            live_blocked = sum(live_dist > threshold)
            live_tpr = (live_blocked/len(df_live))*100
            
            # Create comparison bar chart
            fig_compare, ax_compare = plt.subplots(figsize=(8, 6))
            categories = ['Simulated Attacks', 'Live OWASP Payloads']
            tpr_values = [sim_tpr, live_tpr]
            ax_compare.bar(categories, tpr_values, color=['#1f77b4', '#d62728'])
            ax_compare.set_ylabel("True Positive Rate (%)")
            ax_compare.set_ylim(0, 105)
            for i, v in enumerate(tpr_values):
                ax_compare.text(i, v + 2, f"{v:.1f}%", ha='center', fontweight='bold')
            
            st.pyplot(fig_compare)
            
            comp_buf = io.BytesIO()
            fig_compare.savefig(comp_buf, format="png", dpi=300, bbox_inches='tight')
            st.download_button("📥 Download Benchmark Bar Chart", comp_buf.getvalue(), "benchmark_comparison.png", "image/png")
        else:
            st.info("Live OWASP traffic file not found for comparison.")

    st.subheader("📜 Security Alert Log (Detailed View)")
    st.dataframe(results[results['Detected'] == True][['Threat_Type', 'payload_length', 'special_char_count', 'status_code']].head(50), use_container_width=True)

    st.markdown("---")
    csv_report = results.to_csv(index=False).encode('utf-8')
    st.download_button("📥 Download Full Security Audit (CSV)", csv_report, "security_audit_report.csv", "text/csv")