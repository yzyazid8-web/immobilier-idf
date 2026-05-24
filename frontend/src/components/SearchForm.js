import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { getCommunes } from '../services/api';

const SearchForm = ({ onSubmit, loading }) => {
  const [communes, setCommunes]   = useState([]);
  const [formData, setFormData]   = useState({
    nom_commune: '',
    surface_reelle_bati: '',
    nombre_pieces_principales: '',
    est_appartement: 1,
    latitude: '',
    longitude: '',
    annee: 2024,
  });

  // Chargement des communes au montage du composant
  useEffect(() => {
    getCommunes().then((data) => {
      setCommunes(data.map((c) => ({ value: c, label: c })));
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      surface_reelle_bati:       parseFloat(formData.surface_reelle_bati),
      nombre_pieces_principales: parseInt(formData.nombre_pieces_principales),
      latitude:                  parseFloat(formData.latitude),
      longitude:                 parseFloat(formData.longitude),
      annee:                     parseInt(formData.annee),
    });
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2 style={styles.title}> Estimateur de prix immobilier</h2>
      <p style={styles.subtitle}>Ile-de-France — basé sur 470 000 transactions réelles</p>

      <div style={styles.field}>
        <label style={styles.label}>Commune</label>
        <Select
          options={communes}
          onChange={(opt) => setFormData({ ...formData, nom_commune: opt.value })}
          placeholder="Rechercher une commune..."
          isSearchable
        />
      </div>

      <div style={styles.row}>
        <div style={styles.field}>
          <label style={styles.label}>Surface (m²)</label>
          <input
            type="number" min="5" max="1000"
            value={formData.surface_reelle_bati}
            onChange={(e) => setFormData({ ...formData, surface_reelle_bati: e.target.value })}
            style={styles.input} placeholder="ex: 65"
            required
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Nombre de pièces</label>
          <input
            type="number" min="1" max="20"
            value={formData.nombre_pieces_principales}
            onChange={(e) => setFormData({ ...formData, nombre_pieces_principales: e.target.value })}
            style={styles.input} placeholder="ex: 3"
            required
          />
        </div>
      </div>

      <div style={styles.row}>
        <div style={styles.field}>
          <label style={styles.label}>Latitude</label>
          <input
            type="number" step="0.0001"
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
            style={styles.input} placeholder="ex: 48.8566"
            required
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Longitude</label>
          <input
            type="number" step="0.0001"
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
            style={styles.input} placeholder="ex: 2.3522"
            required
          />
        </div>
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Type de bien</label>
        <div style={styles.toggle}>
          <button
            type="button"
            style={{
              ...styles.toggleBtn,
              background: formData.est_appartement === 1 ? '#378ADD' : '#eee',
              color: formData.est_appartement === 1 ? 'white' : '#333',
            }}
            onClick={() => setFormData({ ...formData, est_appartement: 1 })}
          >
            Appartement
          </button>
          <button
            type="button"
            style={{
              ...styles.toggleBtn,
              background: formData.est_appartement === 0 ? '#378ADD' : '#eee',
              color: formData.est_appartement === 0 ? 'white' : '#333',
            }}
            onClick={() => setFormData({ ...formData, est_appartement: 0 })}
          >
            Maison
          </button>
        </div>
      </div>

      <button type="submit" style={styles.submitBtn} disabled={loading}>
        {loading ? 'Estimation en cours...' : ' Estimer le prix'}
      </button>
    </form>
  );
};

const styles = {
  form:      { maxWidth: 600, margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' },
  title:     { fontSize: 24, fontWeight: 600, marginBottom: 4 },
  subtitle:  { fontSize: 13, color: '#666', marginBottom: 24 },
  field:     { marginBottom: 16, flex: 1 },
  label:     { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#333' },
  input:     { width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' },
  row:       { display: 'flex', gap: 16 },
  toggle:    { display: 'flex', gap: 8 },
  toggleBtn: { padding: '8px 20px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
  submitBtn: { width: '100%', padding: '12px', background: '#378ADD', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', marginTop: 8 },
};

export default SearchForm;