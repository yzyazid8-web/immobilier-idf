from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """Caractéristiques du bien à estimer"""
    nom_commune:               str
    surface_reelle_bati:       float = Field(..., gt=5, lt=1000)
    nombre_pieces_principales: int   = Field(..., ge=1, le=20)
    est_appartement:           int   = Field(..., ge=0, le=1)
    annee:                     int   = Field(default=2024, ge=2020, le=2025)

    model_config = {
        "json_schema_extra": {
            "example": {
                "nom_commune":               "Paris 15e Arrondissement",
                "surface_reelle_bati":       65.0,
                "nombre_pieces_principales": 3,
                "est_appartement":           1,
                "annee":                     2024
            }
        }
    }


class PredictionResponse(BaseModel):
    """Résultat de l'estimation"""
<<<<<<< HEAD
    prix_m2_estime:     float
    prix_total_estime:  float
    intervalle_bas:     float
    intervalle_haut:    float
    commune:            str
    surface:            float
    fiabilite:          str
=======
    prix_m2_estime:    float
    prix_total_estime: float
    intervalle_bas:    float
    intervalle_haut:   float
    commune:           str
    surface:           float
    fiabilite:         str
>>>>>>> feature/frontend


class HealthResponse(BaseModel):
    status:       str
    model_loaded: bool