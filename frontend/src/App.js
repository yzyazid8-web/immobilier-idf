import React, { useState } from 'react';
import SearchForm from './components/SearchForm';
import ResultCard from './components/ResultCard';
import { predictPrice } from './services/api';

const App = () => {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await predictPrice(formData);
      setResult(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError("Commune non trouvée — vérifiez l'orthographe.");
      } else {
        setError("Erreur lors de l'estimation. Vérifiez que l'API est bien lancée.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>🏡 Estimateur Immobilier IDF</h1>
        <p style={styles.headerSub}>Powered by LightGBM · 470 000 transactions DVF</p>
      </header>

      <main style={styles.main}>
        <SearchForm onSubmit={handleSubmit} loading={loading} />

        {error && (
          <div style={styles.error}>
            ❌ {error}
          </div>
        )}

        {result && <ResultCard result={result} />}
      </main>

      <footer style={styles.footer}>
        <p>Données : DVF data.gouv.fr · Modèle : LightGBM + Optuna · MAE : 1 779€/m²</p>
      </footer>
    </div>
  );
};

const styles = {
  app:         { minHeight: '100vh', background: '#f8f9fa', display: 'flex', flexDirection: 'column' },
  header:      { background: '#378ADD', color: 'white', padding: '1.5rem 2rem', textAlign: 'center' },
  headerTitle: { margin: 0, fontSize: 28, fontWeight: 700 },
  headerSub:   { margin: '6px 0 0', fontSize: 13, opacity: 0.85 },
  main:        { flex: 1, padding: '2rem 1rem' },
  error:       { maxWidth: 600, margin: '0 auto 1rem', padding: '12px 16px', background: '#fee', border: '1px solid #fcc', borderRadius: 8, color: '#c33', fontSize: 14 },
  footer:      { textAlign: 'center', padding: '1rem', fontSize: 12, color: '#999', borderTop: '1px solid #eee', background: 'white' },
};

export default App;