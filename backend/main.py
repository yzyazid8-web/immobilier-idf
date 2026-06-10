from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from schemas import PredictionRequest, PredictionResponse, HealthResponse

# Chargement des artefacts
BASE_DIR = Path(__file__).parent.parent

model               = joblib.load(BASE_DIR / "models/lgb_model.joblib")
feature_cols        = joblib.load(BASE_DIR / "models/feature_cols.joblib")
prix_median_commune = joblib.load(BASE_DIR / "models/prix_median_commune.joblib")
prix_median_dept    = joblib.load(BASE_DIR / "models/prix_median_dept.joblib")

# Mapping commune → infos géographiques
df_ref = pd.read_csv(
    BASE_DIR / "data/processed/dvf_features.csv",
    usecols=["nom_commune", "dept_encoded",
             "arrondissement", "distance_centre_km",
             "latitude", "longitude"]
)
df_ref = df_ref.drop_duplicates(subset=["nom_commune"])

app = FastAPI(
    title="Estimateur Immobilier IDF",
    description="API de prédiction du prix au m² en Île-de-France",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=False,
)


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(status="ok", model_loaded=model is not None)


@app.get("/communes")
def get_communes():
    """Retourne la liste des communes disponibles."""
    communes = sorted(prix_median_commune.index.tolist())
    return {"communes": communes, "total": len(communes)}


@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    """Estime le prix au m² d'un bien immobilier."""

    # Récupérer les infos géographiques de la commune
    commune_info = df_ref[df_ref["nom_commune"] == request.nom_commune]
    if commune_info.empty:
        raise HTTPException(
            status_code=404,
            detail=f"Commune '{request.nom_commune}' non trouvée"
        )

    commune_info = commune_info.iloc[0]

    # Target encoding
    prix_med_commune = prix_median_commune.get(request.nom_commune, None)
    dept             = int(commune_info["dept_encoded"])
    prix_med_dept    = prix_median_dept.get(dept, prix_median_commune.median())

    if prix_med_commune is None:
        prix_med_commune = prix_med_dept

    # Construction du vecteur de features
    features = {
        "prix_median_commune":       prix_med_commune,
        "distance_centre_km":        float(commune_info["distance_centre_km"]),
        "arrondissement":            int(commune_info["arrondissement"]),
<<<<<<< HEAD
        "latitude":                  float(commune_info["latitude"]),   # ← automatique
        "longitude":                 float(commune_info["longitude"]),  # ← automatique
=======
        "latitude":                  float(commune_info["latitude"]),
        "longitude":                 float(commune_info["longitude"]),
>>>>>>> feature/frontend
        "surface_reelle_bati":       request.surface_reelle_bati,
        "nombre_pieces_principales": request.nombre_pieces_principales,
        "ratio_pieces_surface":      request.nombre_pieces_principales / request.surface_reelle_bati,
        "est_appartement":           request.est_appartement,
        "annee":                     request.annee,
    }

    X = pd.DataFrame([features])[feature_cols]

    # Prédiction
    prix_m2    = float(model.predict(X)[0])
    prix_total = prix_m2 * request.surface_reelle_bati

    # Intervalle de confiance basé sur le MAE (1 777€/m²)
    MAE             = 1777
    intervalle_bas  = max(0, (prix_m2 - MAE) * request.surface_reelle_bati)
    intervalle_haut = (prix_m2 + MAE) * request.surface_reelle_bati

    # Niveau de fiabilité selon la commune
    if request.nom_commune in prix_median_commune.index:
        fiabilite = "Bonne — commune bien représentée dans les données"
    else:
        fiabilite = "Approximative — commune peu représentée"

    return PredictionResponse(
        prix_m2_estime    = round(prix_m2, 0),
        prix_total_estime = round(prix_total, 0),
        intervalle_bas    = round(intervalle_bas, 0),
        intervalle_haut   = round(intervalle_haut, 0),
        commune           = request.nom_commune,
        surface           = request.surface_reelle_bati,
        fiabilite         = fiabilite
    )