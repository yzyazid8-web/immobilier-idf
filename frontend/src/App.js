import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:8001";

function App() {
  const [communes, setCommunes] = useState([]);
  const [form, setForm] = useState({
    nom_commune:               "",
    surface_reelle_bati:       "",
    nombre_pieces_principales: "",
    est_appartement:           "1",
    annee:                     "2024",
  });
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/communes`)
      .then(res => setCommunes(res.data.communes))
      .catch(err => console.error("Erreur communes:", err));
  }, []);

  const communesFiltrees = communes.filter(c =>
    c.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 8);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const selectCommune = (commune) => {
    setForm({ ...form, nom_commune: commune });
    setSearch("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    console.log("Payload:", {
      nom_commune: form.nom_commune,
      surface:     form.surface_reelle_bati,
      pieces:      form.nombre_pieces_principales,
    });

    if (!form.nom_commune) {
      setError("Veuillez sélectionner une commune dans la liste.");
      setLoading(false);
      return;
    }
    if (!form.surface_reelle_bati) {
      setError("Veuillez renseigner la surface.");
      setLoading(false);
      return;
    }
    if (!form.nombre_pieces_principales) {
      setError("Veuillez renseigner le nombre de pièces.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        nom_commune:               form.nom_commune,
        surface_reelle_bati:       parseFloat(form.surface_reelle_bati),
        nombre_pieces_principales: parseInt(form.nombre_pieces_principales),
        est_appartement:           parseInt(form.est_appartement),
        annee:                     parseInt(form.annee),
      };
      const res = await axios.post(`${API_URL}/predict`, payload);
      setResult(res.data);
    } catch (err) {
      console.log("Erreur complète:", err.response?.data);
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map(d => `${d.loc?.join(".")} — ${d.msg}`).join(", "));
      } else {
        setError(detail || "Erreur de connexion à l'API");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.app}>
      <div style={styles.header}>
        <h1 style={styles.title}>🏠 Estimateur Immobilier IDF</h1>
        <p style={styles.subtitle}>
          Estimez le prix au m² de votre bien en Île-de-France
        </p>
        <div style={styles.badges}>
          {["LightGBM", "Optuna", "SHAP", "DVF Data"].map(b => (
            <span key={b} style={styles.badge}>{b}</span>
          ))}
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>📋 Caractéristiques du bien</h2>
          <form onSubmit={handleSubmit}>

            <div style={styles.field}>
              <label style={styles.label}>Commune *</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Rechercher une commune..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setForm({ ...form, nom_commune: "" });
                }}
              />
              {search && communesFiltrees.length > 0 && (
                <div style={styles.dropdown}>
                  {communesFiltrees.map(c => (
                    <div
                      key={c}
                      style={styles.dropdownItem}
                      onMouseDown={() => selectCommune(c)}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              )}
              {form.nom_commune && (
                <div style={styles.selectedCommune}>
                  ✅ {form.nom_commune}
                  <span
                    style={{ marginLeft: "10px", cursor: "pointer", color: "#ef4444" }}
                    onClick={() => setForm({ ...form, nom_commune: "" })}
                  >
                    ✕
                  </span>
                </div>
              )}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Surface (m²) *</label>
              <input
                style={styles.input}
                type="number"
                name="surface_reelle_bati"
                value={form.surface_reelle_bati}
                onChange={handleChange}
                placeholder="ex: 65"
                min="6" max="999"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Nombre de pièces *</label>
              <input
                style={styles.input}
                type="number"
                name="nombre_pieces_principales"
                value={form.nombre_pieces_principales}
                onChange={handleChange}
                placeholder="ex: 3"
                min="1" max="20"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Type de bien *</label>
              <select
                style={styles.input}
                name="est_appartement"
                value={form.est_appartement}
                onChange={handleChange}
              >
                <option value="1">Appartement</option>
                <option value="0">Maison</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Année de référence</label>
              <select
                style={styles.input}
                name="annee"
                value={form.annee}
                onChange={handleChange}
              >
                {[2024, 2023, 2022, 2021, 2020].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              style={loading ? styles.btnDisabled : styles.btn}
              disabled={loading}
            >
              {loading ? "Estimation en cours..." : "🔍 Estimer le prix"}
            </button>
          </form>
        </div>

        {error && <div style={styles.error}>⚠️ {error}</div>}

        {result && (
          <div style={styles.result}>
            <h2 style={styles.cardTitle}>📊 Estimation</h2>

            <div style={styles.priceMain}>
              <div style={styles.priceLabel}>Prix estimé au m²</div>
              <div style={styles.priceValue}>
                {result.prix_m2_estime.toLocaleString("fr-FR")} €/m²
              </div>
            </div>

            <div style={styles.priceTotal}>
              <div style={styles.priceTotalLabel}>Prix total estimé</div>
              <div style={styles.priceTotalValue}>
                {result.prix_total_estime.toLocaleString("fr-FR")} €
              </div>
            </div>

            <div style={styles.intervalle}>
              <span style={styles.intervalleLabel}>Fourchette :</span>
              <span style={styles.intervalleValue}>
                {result.intervalle_bas.toLocaleString("fr-FR")} €
                {" — "}
                {result.intervalle_haut.toLocaleString("fr-FR")} €
              </span>
            </div>

            <div style={styles.fiabilite}>
              <span style={styles.fiabiliteLabel}>Fiabilité :</span>
              <span style={styles.fiabiliteValue}>{result.fiabilite}</span>
            </div>

            <div style={styles.metaInfo}>
              <span>📍 {result.commune}</span>
              <span>📐 {result.surface} m²</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    background: "#0f172a",
    fontFamily: "'Segoe UI', sans-serif",
  },
  header: {
    background:   "#1e293b",
    borderBottom: "1px solid #334155",
    padding:      "28px 32px",
    marginBottom: "32px",
  },
  title:    { color: "#f1f5f9", fontSize: "26px", margin: "0 0 6px" },
  subtitle: { color: "#94a3b8", fontSize: "14px", margin: "0 0 14px" },
  badges:   { display: "flex", gap: "8px", flexWrap: "wrap" },
  badge: {
    background:   "#0f172a",
    color:        "#38bdf8",
    padding:      "3px 10px",
    borderRadius: "20px",
    fontSize:     "12px",
    border:       "1px solid #0284c7",
  },
  content: {
    maxWidth: "600px",
    margin:   "0 auto",
    padding:  "0 24px 48px",
  },
  card: {
    background:   "#1e293b",
    borderRadius: "12px",
    padding:      "24px",
    marginBottom: "20px",
  },
  cardTitle: { color: "#f1f5f9", fontSize: "16px", margin: "0 0 20px" },
  field:     { marginBottom: "16px", position: "relative" },
  label: {
    color:        "#94a3b8",
    fontSize:     "13px",
    display:      "block",
    marginBottom: "6px",
  },
  input: {
    width:        "100%",
    background:   "#0f172a",
    border:       "1px solid #334155",
    borderRadius: "8px",
    padding:      "10px 12px",
    color:        "#f1f5f9",
    fontSize:     "14px",
    boxSizing:    "border-box",
  },
  dropdown: {
    position:     "absolute",
    top:          "100%",
    left:         0,
    right:        0,
    background:   "#1e293b",
    border:       "1px solid #334155",
    borderRadius: "8px",
    zIndex:       100,
    maxHeight:    "200px",
    overflowY:    "auto",
  },
  dropdownItem: {
    padding:      "10px 12px",
    color:        "#f1f5f9",
    fontSize:     "13px",
    cursor:       "pointer",
    borderBottom: "1px solid #334155",
  },
  selectedCommune: {
    marginTop:  "6px",
    color:      "#34d399",
    fontSize:   "13px",
    display:    "flex",
    alignItems: "center",
  },
  btn: {
    width:        "100%",
    padding:      "12px",
    background:   "#0284c7",
    border:       "none",
    borderRadius: "8px",
    color:        "#ffffff",
    fontWeight:   "bold",
    fontSize:     "15px",
    cursor:       "pointer",
    marginTop:    "8px",
  },
  btnDisabled: {
    width:        "100%",
    padding:      "12px",
    background:   "#1e3a4f",
    border:       "none",
    borderRadius: "8px",
    color:        "#475569",
    fontWeight:   "bold",
    fontSize:     "15px",
    cursor:       "not-allowed",
    marginTop:    "8px",
  },
  error: {
    background:   "#450a0a",
    border:       "1px solid #ef4444",
    borderRadius: "8px",
    padding:      "12px 16px",
    color:        "#fca5a5",
    marginBottom: "20px",
    fontSize:     "14px",
  },
  result: {
    background:   "#1e293b",
    borderRadius: "12px",
    padding:      "24px",
    marginBottom: "20px",
    borderLeft:   "4px solid #0284c7",
  },
  priceMain:       { marginBottom: "16px" },
  priceLabel:      { color: "#94a3b8", fontSize: "13px", marginBottom: "4px" },
  priceValue:      { color: "#38bdf8", fontSize: "36px", fontWeight: "bold" },
  priceTotal: {
    background:   "#0f172a",
    borderRadius: "8px",
    padding:      "16px",
    marginBottom: "16px",
  },
  priceTotalLabel: { color: "#94a3b8", fontSize: "13px", marginBottom: "4px" },
  priceTotalValue: { color: "#f1f5f9", fontSize: "24px", fontWeight: "bold" },
  intervalle: {
    color:        "#94a3b8",
    fontSize:     "13px",
    marginBottom: "10px",
  },
  intervalleLabel: { marginRight: "8px" },
  intervalleValue: { color: "#f1f5f9" },
  fiabilite: {
    color:        "#94a3b8",
    fontSize:     "13px",
    marginBottom: "16px",
  },
  fiabiliteLabel: { marginRight: "8px" },
  fiabiliteValue: { color: "#34d399" },
  metaInfo: {
    display:    "flex",
    gap:        "20px",
    color:      "#64748b",
    fontSize:   "12px",
    borderTop:  "1px solid #334155",
    paddingTop: "12px",
  },
};

export default App;