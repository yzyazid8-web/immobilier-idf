import requests
import pandas as pd
import gzip
from io import BytesIO
from pathlib import Path

RAW_DATA_PATH = Path("data/raw")

DEPARTEMENTS_IDF = {
    "75": "Paris",
    "77": "Seine-et-Marne",
    "78": "Yvelines",
    "91": "Essonne",
    "92": "Hauts-de-Seine",
    "93": "Seine-Saint-Denis",
    "94": "Val-de-Marne",
    "95": "Val-d-Oise",
}

ANNEES = [2022, 2023, 2024]


def download_dvf(departement: str, annee: int) -> pd.DataFrame:
    """
    Télécharge les données DVF pour un département et une année donnés.
    Format : CSV compressé .gz
    """
    url = (
        f"https://files.data.gouv.fr/geo-dvf/latest/csv/"
        f"{annee}/departements/{departement}.csv.gz"
    )

    print(f"Téléchargement : {departement} ({annee})...")
    response = requests.get(url, timeout=60)
    response.raise_for_status()

    # Décompression du fichier .gz en mémoire
    with gzip.open(BytesIO(response.content), 'rt', encoding='utf-8') as f:
        df = pd.read_csv(f, low_memory=False)

    df["departement"] = departement
    df["annee"]       = annee

    print(f"{len(df):,} lignes — {departement} ({annee})")
    return df


def save_raw_data(df: pd.DataFrame, filename: str) -> None:
    """Sauvegarde le DataFrame dans data/raw/"""
    RAW_DATA_PATH.mkdir(parents=True, exist_ok=True)
    filepath = RAW_DATA_PATH / filename
    df.to_csv(filepath, index=False)
    print(f"\nSauvegardé : {filepath}")


if __name__ == "__main__":
    all_dfs = []

    for annee in ANNEES:
        for dept, nom in DEPARTEMENTS_IDF.items():
            df = download_dvf(dept, annee)
            all_dfs.append(df)

    df_all = pd.concat(all_dfs, ignore_index=True)
    print(f"\nDataset complet : {len(df_all):,} lignes — {df_all.shape[1]} colonnes")

    save_raw_data(df_all, "dvf_idf_2022_2024.csv")