#!/usr/bin/env python3
"""Injecte la clé `indicators` dans les 20 fichiers de configuration.

4 à 6 indicateurs structurants par workflow, chacun rattaché à l'étape ou à la
décision où il se mesure. Aucune cible n'est écrite : les cibles relèvent de la
doctrine de l'institution, pas de l'outil — le document laisse la colonne à remplir.

Familles : Délai · Qualité · Charge · Décision · Sécurité · Disponibilité
Sens     : "down" (à réduire, ▼) · "up" (à augmenter, ▲)
"""
import json
from pathlib import Path

HERE = Path(__file__).parent


def I(label, at, sens, famille):
    return {"label": label, "at": at, "sens": sens, "famille": famille}


IND = {
"collecte": [
  I("Délai production → réception",                    "Étape 2 → étape 10",        "down", "Délai"),
  I("Taux de rejets au contrôle local",                "Étape 5",                   "down", "Qualité"),
  I("Part transmise hors ligne",                       "Étape 8B · décision 7",     "down", "Disponibilité"),
  I("Délai de synchronisation différée",               "Étape 8B → étape 9",        "down", "Délai"),
  I("Taux d'accusés de réception obtenus",             "Étape 11",                  "up",   "Qualité"),
],
"qualification": [
  I("Délai de qualification",                          "Étape 1 → étape 12",        "down", "Délai"),
  I("Taux d'informations exploitables",                "Étape 10A · décision 9",    "up",   "Qualité"),
  I("Taux de doublons détectés",                       "Étape 6",                   "down", "Qualité"),
  I("Taux de mise en quarantaine",                     "Étape 10C · décision 9",    "down", "Sécurité"),
],
"structuration": [
  I("Délai de structuration",                          "Étape 1 → étape 14",        "down", "Délai"),
  I("Niveau de confiance moyen",                       "Étape 9",                   "up",   "Qualité"),
  I("Taux de prévalidation automatique",               "Étape 11A · décision 10",   "up",   "Qualité"),
  I("Taux d'incohérences détectées",                   "Étape 8",                   "down", "Qualité"),
  I("Charge de correction humaine",                    "Étape 11B · décision 10",   "down", "Charge"),
  I("Taux d'erreur résiduel après correction",         "Étape 12",                  "down", "Qualité"),
],
"validation": [
  I("Délai de validation",                             "Étape 1 → étape 16",        "down", "Délai"),
  I("Taux de recours à l'expertise",                   "Étape 8B · décision 7",     "down", "Charge"),
  I("Délai d'attente en revue d'expert",               "Étape 8B → étape 9",        "down", "Délai"),
  I("Taux de validation hiérarchique",                 "Étape 11B · décision 10",   "down", "Charge"),
  I("Taux d'informations à corriger",                  "Étape 14B · décision 13",   "down", "Qualité"),
  I("Taux de rejet ou de contestation",                "Étape 14C · décision 13",   "down", "Qualité"),
],
"memoire": [
  I("Délai validation → mise à disposition",           "Étape 1 → étape 11",        "down", "Délai"),
  I("Taux d'objets rattachés à leurs preuves",         "Étape 5",                   "up",   "Qualité"),
  I("Taux d'entités correctement liées",               "Étape 6",                   "up",   "Qualité"),
  I("Volume conservé hors échéance de rétention",      "Étape 9",                   "down", "Sécurité"),
],
"recherche": [
  I("Temps de réponse à une recherche",                "Étape 1 → étape 12",        "down", "Délai"),
  I("Taux de besoins opérationnels satisfaits",        "Étape 12",                  "up",   "Qualité"),
  I("Nombre de sources mobilisées par recherche",      "Étape 4",                   "up",   "Qualité"),
  I("Part de faits confirmés dans la restitution",     "Étape 10",                  "up",   "Qualité"),
  I("Taux de contradictions signalées",                "Étape 9",                   "down", "Qualité"),
],
"detection": [
  I("Délai signal → menace qualifiée",                 "Étape 3 → étape 12",        "down", "Délai"),
  I("Fraîcheur des données analysées",                 "Étape 4",                   "up",   "Qualité"),
  I("Taux d'anomalies confirmées après validation",    "Étape 11",                  "up",   "Qualité"),
  I("Taux de corrélations multi-source abouties",      "Étape 8",                   "up",   "Qualité"),
  I("Délai de réévaluation d'une hypothèse",           "Étape 9",                   "down", "Délai"),
],
"alertes": [
  I("Délai signal → confirmation",                     "Étape 1 → étape 8A",        "down", "Délai"),
  I("Taux de faux positifs",                           "Étape 8C · décision 7",     "down", "Qualité"),
  I("Délai notification → accusé de réception",        "Étape 10 → étape 11",       "down", "Délai"),
  I("Taux d'accusés non reçus",                        "Étape 11",                  "down", "Qualité"),
  I("Taux d'escalade hiérarchique",                    "Étape 15B · décision 14",   "down", "Décision"),
  I("Délai de clôture d'une alerte",                   "Étape 8A → étape 16",       "down", "Délai"),
],
"geospatial": [
  I("Délai besoin → carte diffusée",                   "Étape 1 → étape 16",        "down", "Délai"),
  I("Taux de localisations précises",                  "Étape 7A · décision 6",     "up",   "Qualité"),
  I("Taux de reprise de localisation",                 "Étape 7B · décision 6",     "down", "Qualité"),
  I("Taux de toponymes normalisés automatiquement",    "Étape 4",                   "up",   "Qualité"),
  I("Fraîcheur de la carte de situation diffusée",     "Étape 16",                  "up",   "Disponibilité"),
],
"production": [
  I("Délai de production",                             "Étape 1 → étape 12",        "down", "Délai"),
  I("Taux de produits publiés dans les délais",        "Étape 12",                  "up",   "Délai"),
  I("Taux de faits sourcés et vérifiables",            "Étape 9",                   "up",   "Qualité"),
  I("Taux de corrections en relecture",                "Étape 10",                  "down", "Qualité"),
  I("Charge de rédaction par produit",                 "Étape 6 → étape 8",         "down", "Charge"),
],
"brq": [
  I("Délai de production du BRQ",                      "Étape 1 → étape 13",        "down", "Délai"),
  I("Taux de publication à l'heure",                   "Étape 13",                  "up",   "Délai"),
  I("Taux d'incohérences détectées au contrôle",       "Étape 9",                   "down", "Qualité"),
  I("Charge de relecture humaine",                     "Étape 10",                  "down", "Charge"),
],
"decision": [
  I("Délai situation → décision officielle",           "Étape 1 → étape 8",         "down", "Délai"),
  I("Nombre de scénarios comparés par décision",       "Étape 4",                   "up",   "Qualité"),
  I("Taux de décisions appuyées sur un dossier complet", "Étape 5",                 "up",   "Qualité"),
  I("Délai décision → diffusion",                      "Étape 8 → étape 9",         "down", "Délai"),
],
"execution": [
  I("Délai décision → clôture de l'action",            "Étape 1 → étape 16A",       "down", "Délai"),
  I("Taux d'accusés de prise en compte",               "Étape 8",                   "up",   "Qualité"),
  I("Délai de remontée d'avancement",                  "Étape 10",                  "down", "Délai"),
  I("Taux d'actions conformes et dans les délais",     "Étape 13A · décision 12",   "up",   "Décision"),
  I("Taux d'escalade hiérarchique",                    "Étape 13C · décision 12",   "down", "Décision"),
  I("Taux de reprise après validation",                "Étape 16B · décision 15",   "down", "Qualité"),
],
"logistique": [
  I("Taux de disponibilité des moyens",                "Étape 3",                   "up",   "Disponibilité"),
  I("Délai événement → rétablissement",                "Étape 1 → étape 14",        "down", "Délai"),
  I("Taux de ruptures constatées",                     "Étape 1",                   "down", "Disponibilité"),
  I("Taux de recours à la substitution",               "Étape 8D · décision 7",     "down", "Disponibilité"),
  I("Taux de délais tenus",                            "Étape 13A · décision 12",   "up",   "Délai"),
  I("Taux de pannes récurrentes",                      "Étape 16",                  "down", "Qualité"),
],
"retex": [
  I("Délai fin de mission → enseignements diffusés",   "Étape 1 → étape 10",        "down", "Délai"),
  I("Taux de missions ayant donné lieu à un RETEX",    "Étape 2",                   "up",   "Qualité"),
  I("Écart moyen entre objectifs et résultats",        "Étape 3",                   "down", "Qualité"),
  I("Taux d'améliorations effectivement déployées",    "Étape 5 → étape 7",         "up",   "Qualité"),
],
"diffusion": [
  I("Délai information prête → transmission",          "Étape 1 → étape 10",        "down", "Délai"),
  I("Taux d'accusés de réception",                     "Étape 11",                  "up",   "Qualité"),
  I("Taux de consultations effectives",                "Étape 12",                  "up",   "Qualité"),
  I("Taux de refus ou de diffusion conditionnelle",    "Étape 8B · décision 7",     "down", "Sécurité"),
  I("Taux de révocations d'accès",                     "Étape 15B · décision 14",   "down", "Sécurité"),
  I("Délai de révocation après décision",              "Étape 14 → étape 15B",      "down", "Sécurité"),
],
"acces": [
  I("Temps de réponse à une demande d'accès",          "Étape 1 → étape 9A",        "down", "Délai"),
  I("Taux de refus d'accès",                           "Étape 9B · décision 8",     "down", "Sécurité"),
  I("Taux d'actions journalisées",                     "Étape 10",                  "up",   "Sécurité"),
  I("Taux de droits expirés non révoqués",             "Étape 11",                  "down", "Sécurité"),
  I("Anomalies d'accès détectées par période",         "Étape 11",                  "down", "Sécurité"),
],
"audit": [
  I("Taux d'actions tracées",                          "Étape 5",                   "up",   "Sécurité"),
  I("Complétude de la chaîne de responsabilité",       "Étape 2",                   "up",   "Sécurité"),
  I("Taux d'écarts aux politiques détectés",           "Étape 7",                   "down", "Sécurité"),
  I("Temps de restitution d'une chronologie",          "Étape 9 → étape 10",        "down", "Délai"),
],
"offline": [
  I("Taux de disponibilité des informations hors ligne", "Étape 2",                 "up",   "Disponibilité"),
  I("Durée d'autonomie sans synchronisation",          "Étape 7B · décision 6",     "up",   "Disponibilité"),
  I("Délai retour réseau → synchronisation",           "Étape 8 → étape 9",         "down", "Délai"),
  I("Taux de conflits de version à la synchronisation", "Étape 10",                 "down", "Qualité"),
  I("Taux de pertes d'information en mode déconnecté", "Étape 9",                   "down", "Qualité"),
],
"ia": [
  I("Temps de réponse de l'assistance",                "Étape 1 → étape 6",         "down", "Délai"),
  I("Taux de résultats acceptés",                      "Étape 9A · décision 8",     "up",   "Qualité"),
  I("Taux de résultats corrigés ou repris",            "Étape 9B · décision 8",     "down", "Qualité"),
  I("Taux d'affirmations sans source détectées",       "Étape 5",                   "down", "Qualité"),
  I("Temps d'analyse humaine par réponse",             "Étape 7",                   "down", "Charge"),
],
"orientation": [
  I("Délai besoin → restitution",                      "Étape 1 → étape 17",        "down", "Délai"),
  I("Taux de besoins satisfaits",                      "Étape 16A · décision 15",   "up",   "Qualité"),
  I("Part des besoins couverts par le fonds existant", "Étape 8B · décision 7",     "up",   "Charge"),
  I("Délai ordre de recherche → première réponse",     "Étape 10 → étape 13",       "down", "Délai"),
  I("Taux de relances ou de réorientations",           "Étape 16B · décision 15",   "down", "Qualité"),
],
"incident": [
  I("Délai détection → mesures conservatoires",        "Étape 1 → étape 6",         "down", "Délai"),
  I("Délai confirmation → révocation des accès",       "Étape 5A → étape 7",        "down", "Sécurité"),
  I("Délai de détermination du périmètre exposé",      "Étape 8",                   "down", "Sécurité"),
  I("Taux d'incidents confirmés",                      "Étape 5A · décision 4",     "down", "Sécurité"),
  I("Délai incident → clôture",                        "Étape 1 → étape 17",        "down", "Délai"),
  I("Taux d'incidents récurrents après remédiation",   "Étape 18",                  "down", "Qualité"),
],
}

if __name__ == "__main__":
    total = 0
    for key, inds in IND.items():
        path = HERE / f"{key}.config.json"
        cfg = json.loads(path.read_text(encoding="utf-8"))
        cfg["indicators"] = inds
        path.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        total += len(inds)
        print(f"  {key:<14} {len(inds)} indicateurs")
    print(f"\n{total} indicateurs répartis sur {len(IND)} workflows")
