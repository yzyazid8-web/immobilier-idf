import React from 'react';

const ResultCard = ({ result }) => {
  if (!result) return null;

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);

  const percentage = Math.round((result.prix_m2_estime / 10000) * 100);

  return (
    <div style={styles.card}>
      <h3 style={styles.title}> Estimation pour {result.commune}</h3>

      {/* Prix principal */}
      <div style={styles.mainPrice}>
        <p style={styles.priceLabel}>Prix estimé</p>
        <p style={styles.priceValue}>{formatPrice(result.prix_total_estime)}</p>
        <p style={styles.priceM2}>{formatPrice(result.prix_m2_estime)} / m²</p>
      </div>

      {/* Intervalle de confiance */}
      <div style={styles.interval}>
        <p style={styles.intervalLabel}>Fourchette estimée (± MAE : 1 779€/m2)</p>
        <div style={styles.intervalBar}>
          <span style={styles.intervalValue}>{formatPrice(result.intervalle_bas)}</span>
          <div style={styles.bar}>
            <div style={{ ...styles.barFill, width: `${percentage}%` }} />
          </div>
          <span style={styles.intervalValue}>{formatPrice(result.intervalle_haut)}</span>
        </div>
      </div>

      {/* Détails */}
      <div style={styles.details}>
        <div style={styles.detailRow}>
          <span style={styles.detailLabel}>Surface</span>
          <span style={styles.detailValue}>{result.surface} m2</span>
        </div>
        <div style={styles.detailRow}>
          <span style={styles.detailLabel}>Prix au m2</span>
          <span style={styles.detailValue}>{formatPrice(result.prix_m2_estime)}</span>
        </div>
        <div style={styles.detailRow}>
          <span style={styles.detailLabel}>Fiabilité</span>
          <span style={styles.detailValue}>{result.fiabilite}</span>
        </div>
      </div>

      {/* Avertissement */}
      <p style={styles.disclaimer}>
        Estimation basée sur 470 000 transactions DVF 2022-2024.
        Ne tient pas compte de l'état du bien, de l'étage ou des charges.
      </p>
    </div>
  );
};

const styles = {
  card:          { maxWidth: 600, margin: '2rem auto', padding: '2rem', background: 'white', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', fontFamily: 'sans-serif' },
  title:         { fontSize: 18, fontWeight: 600, marginBottom: 20, color: '#333' },
  mainPrice:     { textAlign: 'center', padding: '1.5rem', background: '#f0f7ff', borderRadius: 8, marginBottom: 20 },
  priceLabel:    { fontSize: 13, color: '#666', margin: 0 },
  priceValue:    { fontSize: 36, fontWeight: 700, color: '#378ADD', margin: '8px 0 4px' },
  priceM2:       { fontSize: 16, color: '#555', margin: 0 },
  interval:      { marginBottom: 20 },
  intervalLabel: { fontSize: 12, color: '#888', marginBottom: 8 },
  intervalBar:   { display: 'flex', alignItems: 'center', gap: 10 },
  intervalValue: { fontSize: 12, color: '#555', whiteSpace: 'nowrap' },
  bar:           { flex: 1, height: 8, background: '#eee', borderRadius: 4, overflow: 'hidden' },
  barFill:       { height: '100%', background: '#378ADD', borderRadius: 4 },
  details:       { borderTop: '1px solid #eee', paddingTop: 16, marginBottom: 16 },
  detailRow:     { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5f5f5' },
  detailLabel:   { fontSize: 13, color: '#666' },
  detailValue:   { fontSize: 13, fontWeight: 500, color: '#333' },
  disclaimer:    { fontSize: 11, color: '#999', textAlign: 'center', margin: 0 },
};

export default ResultCard;