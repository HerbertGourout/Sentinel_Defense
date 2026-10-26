# SENTINEL DEFENSE — Capability Architecture · journal des révisions

À lire avec `sentinel-capability-architecture.md` (étape 1, rédigé en v1.1), `sentinel-capability-fiches.md`
(étape 2, rédigé en v1.0) et `sentinel-capability-flows.md` (flux de capacité). Les documents Word et les
sources de génération sont à jour des révisions ci-dessous ; les deux synthèses Markdown citées n'ont pas
été réécrites.

## 26 octobre 2026 : antithèses résiduelles dans les textes lus

Le contrôle d'écriture des supports du séminaire, qui refuse toute antithèse dans un texte projeté, a relevé
six tournures « X et non Y » ou « X, pas Y » restées dans des textes du corpus que les présentations citent :
la synthèse de l'étape 1 (deux fois), le point 22, l'effet souverain de CS07, la réserve sur les types de
capacité et celle du dossier de projet, l'éclairage de la fiche FD3, deux textes du constat de la Phase 0, et
une phrase du générateur de l'étape 1. Toutes reformulées sans changer le sens (« prise par le commandement,
que la plateforme prépare et trace » ; « plutôt qu'en capacités de niveau 1 » ; « par le chiffrement seul,
sans effacement »…). Les adjectifs composés (« non classifié », « non répudiable ») restent tels quels.

## 25 octobre 2026 : document Étape 1, analyse fine et corrections

Relecture du document Étape 1 confrontée au graphe, à la demande du commanditaire (la ligne « offline » ne se
trouvait pas à sa place dans la matrice de traçabilité).

- Matrice de traçabilité : rangée dans l'ordre des capacités, comme le texte l'annonçait (offline, CS01,
  apparaissait au milieu des logigrammes de CS09 ; geospatial et les logigrammes de CS09 étaient aussi hors
  ordre). Le générateur trie à l'affichage ; l'ordre de `MATRIX` ne change pas.
- Sous-capacités de la matrice alignées sur les plages de L2 : orientation (CS01.1 et CS01.7, et non CS01.6, qui
  est celle de la collecte), recherche (CS04.1 à CS04.6), brq (CS06.1 à CS06.6). Un contrôle du générateur fait
  désormais échouer le document si une ligne ne cite pas toutes les sous-capacités de sa capacité qui la
  désignent (CS09.7, diffuse, est exclue).
- Contrôles de la matrice : orientation 5 (confrontation au fonds), structuration 3 (parcours selon la nature
  établie), production 11 (classification et adaptation), diffusion 5 et 6 (décision du contrôle des accès).
- Page de garde : date du corpus lue dans le graphe (elle portait le 26 septembre) ; statut « proposition, à
  valider par l'institution » (il portait « Capability Map validée ») ; nombre de capacités et fourchette des
  sous-capacités comptés (« entre 3 et 7 » était faux : 5 à 7).
- Section 2 : réserve ajoutée sur les durées citées dans les effets, qui sont des objectifs (point 22).
- Section 7 : titre « questions ouvertes et décisions prises » ; paragraphe de clôture calculé depuis le registre
  et les fiches de décision (il ignorait les points 23 à 36 et la fiche du point 24).
- Synthèse (content.js) : les dix fiches détaillées existent ; la phrase qui les annonçait « à produire » est
  corrigée. Point 36 : tournure en antithèse reformulée.

## 25 octobre 2026 (suite) : tous les documents dérivés relus contre le corpus

Relecture de chaque document de `docx/ref/capability/` confronté aux dumps, au registre et aux révisions du 10
au 18 octobre, qu'une partie des textes rédigés à la main n'avait pas suivies.

**Renvois de service décalés.** Le 12 octobre, alertes, incident et orientation ont été renumérotés (deux
services déplacés en fin de liste dans chacun). La chaîne vérifie qu'une référence existe, pas qu'elle désigne
le bon service : une vingtaine de renvois antérieurs pointaient un autre service. Corrigés dans les fiches de décision (FD1 à FD4 :
confinement et révocation incident C06–C07, périmètre exposé C08), les fiches de capacité (orientation C10,
alertes C10, incident C07, collecte C05), le modèle agentique et ses schémas, l'architecture analytique (incident
C08 et C20, offline C07, alertes C13) et le point 17 (orientation C09). Outil de relevé : comparaison des
dumps successifs dans l'historique, puis `git blame` des lignes qui citent un service renuméroté.

**Corpus (content.js).**
- CS01.1 : « orientation : étapes 1 à 8D ». L'étape 8D (plan de recherche d'urgence, 10 octobre) n'était dans
  aucune plage : orientation C23 n'était rattaché à aucune sous-capacité (389 services sur 390 dans les fiches).
- CS09.7 : « collecte : étape 6 » (sécurisation de la transmission) au lieu de l'étape 4 (identification).
- Point 10 élargi aux systèmes connexes de l'institution (gestion du personnel) : cinq textes le citaient déjà
  pour les effectifs et les habilitations, ce que son libellé ne couvrait pas.
- Matrice decision : les étapes 6 et 8 portent un service (decision C05, C06) ; seule l'étape 7 n'en a aucun.
- Synthèse : trois cent quatre-vingt-dix cartes (et non trois cent quatre-vingt-huit).
- brq.mmd : apostrophes typographiques remplacées par l'apostrophe droite des vingt-quatre autres logigrammes ;
  référence Word renouvelée.

**Pages de garde.** Les six générateurs qui écrivaient une date (26 et 21 septembre, 13 octobre) lisent la date
du corpus dans le graphe.

**Fiches de décision.** Astérisques de mise en forme imprimés tels quels (« **par le chiffrement** ») retirés.

**Profils et outils.** Alignés sur les points 26 à 36 et la frontière qualification et structuration : recherche
dans le fonds par le service commun (orientation), coupure de réseau renvoyée au hors ligne (collecte, continuité),
lieux repris de la structuration (geospatial, recherche), situation reprise de la recherche et cartes de
l'analyse géospatiale (decision, brq), décision d'accès rendue par le contrôle des accès (diffusion, ia),
mécanisme commun de retrait (diffusion, incident), criticité reprise de la détection (alertes). Composants :
escalade à validation 11B (et non à la décision 10), délais à alertes 16 et logistique 12, échelles depuis
detection 10. Vigilances : H43 et Gate 1 (brq), point 35 (continuité). Les règles d'écriture s'appliquent aux
composants communs.

**Architecture analytique, tableaux de bord, modèle conceptuel de données.** Nombres calculés (23 tableaux de la
proposition, 4 à 7 indicateurs par logigramme, part du maillon MT) ; liste des étapes humaines lue dans le
graphe (elle en omettait cinq logigrammes) ; famille 6 couverte par ia et homologation dès le pilote, seule la
consommation de calcul relevant de la couche 10 ; « ce qui reste à instruire » limité aux points ouverts. Modèle
de données : position née en structuration (point 29), situation à recherche 12 (point 30), habilitation
suspendue en urgence (point 32), preuve d'officialisation (point 33), échelles depuis detection 10 (point 26),
restitution selon le point 25, relations de l'incident et de l'atteinte (point 35).

**Fiches de capacité (étape 2).** CS01 va jusqu'à la restitution validée ; CS02 situe le second niveau de
doublon en CS03.2 (point 9) et reprend la lecture préliminaire ; CS04 cite le contrôle humain de recherche à
l'étape 11 et reprend les lieux de CS02 ; CS05 reprend gravité et confiance de la détection ; CS09 compte ses
étapes de gouvernance hors CS09 dans les dumps (seize, et non dix-huit), cite la décision d'accès du contrôle des
accès et les étapes humaines d'ia, habilitations, homologation et continuité ; CS10 ajoute continuite 19 et les
passages vers retex 1. Maturité : CS09.6 et le cycle des habilitations, décidés (points 6 et 7), passent au niveau
« Intégré ». Réserve des durées (`reserves.js`, clé `apport`) affichée sous les apports. Production et BRQ :
arbitrage au Gate 1 sur le verdict de H43.

**Note d'accompagnement.** Point 35 cité parmi les questions ouvertes de l'autorité de sécurité ; point 1 tranché
au Gate 1 ; lignes de base établies par la Phase 0 (c2, c6) ; « Par où entrer » complété par le modèle
conceptuel de données, l'architecture analytique, les tableaux de bord, Profils et outils et le kit du
diagnostic ; vérifiabilité limitée à ce qui est contrôlé (documents de logigramme, à l'octet près hors
métadonnées).

**Modèle agentique.** Lecture préliminaire en T1 (qualification C03), reprise en T2 ; étape 3A humaine ; voie
réflexe (alertes C22) dans la production d'alerte ; agent BRQ soumis à H43 ; point 35 en T9 ; renvoi à Profils et
outils pour l'architecture technique.

**Kit du diagnostic.** Loi nationale citée nommément remplacée par un renvoi entre crochets (le dépôt ne nomme
aucun pays). Méthodes de 35 hypothèses alignées sur les instruments qui les servent, contrôle rendu
bidirectionnel (la liste des « exceptions » de triangulation était fausse). Origines : H07 et F1 avec la
structuration, H16 en structuration (point 29), H25 avec le contrôle des accès (point 28) ; H43 mesure aussi le
déclenchement ; F2 part du compte rendu immédiat (voie réflexe). Groupes de discussion ouverts au niveau 3.
Verdict « non établie » ; rapport d1 portant le verdict de H43 pour le Gate 1 ; tableau de couverture lu dans
le registre (il omettait le point 1) ; version du formulaire numérique dérivée de la date du corpus.

## 18 octobre 2026 (soir) : production et BRQ, l'arbitrage confié au diagnostic

Question du commanditaire : pourquoi un logigramme propre au BRQ à côté de la production ? Constat : étapes 1 à 8
identiques, treize services quasi doublons, mêmes sous-capacités de CS06 ; trois différences seulement
(déclenchement planifié, heure limite, validation de sécurité séparée de la relecture).

- Registre des hypothèses : **H43** (thème « Produits et diffusion », priorité haute) : le BRQ suit-il un circuit
  propre ? Infirmée, le BRQ devient un gabarit du catalogue et brq fusionne avec production. Couverte par le
  questionnaire (F10) et le guide d'entretien (production) ; le gabarit du rapport d1 ne fige plus le nombre
  d'hypothèses.
- Point 1 : les trois différences sont écrites, et l'arbitrage se tranche au Gate 1 sur le verdict de H43 ;
  instruit aussi par la composante c2.
- Fiche CS06 : la condition « relecture humaine du BRQ non marquée contrôle humain » était périmée (l'étape 10
  du BRQ est marquée contrôle humain) : retirée ; l'hypothèse de la fiche renvoie au diagnostic.

## 18 octobre 2026 (suite) : Phase 0, la chaîne documentaire éprouvée de bout en bout

Constat : le pilote fait passer des documents de la lecture à la validation puis au fonds consulté, mais deux
maillons n'étaient éprouvés par aucune composante : qualification (qui porte désormais la lecture
préliminaire) et memoire (le fonds que la recherche interroge).

- `projet_content.js` : c5 (prototypes) éprouve aussi qualification et memoire ; c6 (pilote et recette) éprouve
  qualification, structuration, validation, memoire et production, soit la chaîne du terrain au produit.
  La Phase 0 touche désormais 18 logigrammes sur 25.
- Bilan des tableaux de bord : le tableau 3 (structuration et connaissance, indicateurs de la mémoire) passe du
  premier déploiement au socle du pilote.

## 18 octobre 2026 : qualification et structuration, cinq chevauchements résiduels

L'option A (17 octobre) avait corrigé les services de lecture ; une relecture ligne à ligne des deux logigrammes
relève cinq recouvrements restants, corrigés ici avec leurs effets sur les autres sources.

- **Étapes 2 et 3 de la structuration** : l'étape 2 devient « Reprise de la lecture préliminaire » (format,
  type et qualité établis à la qualification ; mise en page et langue) ; la décision 3 devient « Parcours selon
  la nature établie » : elle aiguille, elle ne redétermine pas.
- **Domaine métier** : fixé à la qualification (étape 4, C03), repris par la structuration (étape 7, C06).
- **Manques et incohérences** : la qualification contrôle le document (pièces, champs obligatoires, mentions
  attendues ; étape 5, C04) ; la structuration contrôle les valeurs extraites (champs vides après extraction,
  valeurs improbables, contradictions ; étape 8, C07). Point 36 complété.
- **Conservation de l'original** : la structuration fait le lien entre la fiche et sa source (étape 13, C13) ;
  la conservation relève de la mémoire (memoire : étape 2). La qualification ne garde que la version initiale
  d'un document renvoyé et la preuve d'une quarantaine.
- **Unité et mission** : la qualification vérifie la provenance (unité productrice, mission ou dossier associés
  à la collecte, collecte : étape 4) ; la structuration rattache les unités et les opérations dont parle le
  contenu.
- Effets ailleurs : sous-capacités CS01.5, CS02.1 et CS02.4 ; point 9 complété ; Profils et outils (contrôles de
  qualité, référentiels, archiviste, stockage de la structuration) ; modèle de données (information, lecture
  préliminaire, fiche structurée) ; registre des hypothèses du diagnostic (doublons : qualification et mémoire).
  Références Word des deux logigrammes renouvelées.

## 17 octobre 2026 (soir) : alignements avant consolidation

- Sous-capacités (`content.js`) : descriptions de CS04.4 (lieux repris de CS02), CS05.5 (gravité et confiance
  reprises de la détection), CS07.1 (situation reprise de CS04) et CS09.2 (décision demandée au contrôle des
  accès) alignées sur les points 26 à 36 ; les intitulés ne changent pas.
- Fiches de capacité (`fiches_content.js`) : CS01 (hors ligne porté par offline), CS02 (preuve d'officialisation,
  conservation par CS03), CS04 (ambiguïtés de lieux restantes), CS07 (situation reprise de CS04).
- Date du corpus : `build_graph.js` la lit dans la dernière entrée datée de ce journal ; elle était écrite en
  dur au 26 septembre 2026. L'explorateur affiche désormais « corpus du 17 octobre 2026 ».
- Mission : capture du registre de l'explorateur refaite (36 points, point 35 ouvert) ; présentations de
  projection régénérées depuis le graphe, et leurs PDF.
- CLAUDE.md : règle « pas de doublon entre logigrammes », date du corpus, documents dérivés ajoutés.

## 17 octobre 2026 (suite) : chevauchements entre logigrammes, analyse et résolution

Analyse systématique : chaque service comparé à tous les services des autres logigrammes (intitulé et puces,
183 paires proches) et chaque étape à toutes les autres, puis examen paire par paire au regard des passages
déclarés. Quatre familles : vrais doublons, frontières sans passage, contrôles successifs, mécanismes communs.

- **Registre, points 26 à 36** (neuf « Décision prise », un « À confirmer », une règle) : détection et alertes ;
  collecte et hors ligne ; diffusion et contrôle des accès ; structuration et géospatial (lieux) ; recherche et
  aide à la décision (situation) ; géospatial et production (cartes) ; révocation d'urgence et habilitations ;
  validation et mémoire (archivage) ; orientation et recherche (service commun de recherche, aiguillage des
  besoins) ; incident et continuité (point 35, à confirmer : arbitrage entre preuves et rétablissement, à
  instruire avec l'autorité de sécurité ; instruit par la composante c3) ; contrôles successifs (classification,
  complétude, corrections). Production et BRQ (point 1) et exécution et logistique (point 3) étaient déjà au
  registre.
- **Logigrammes** (33 modifications dans 10 sources `.mmd`) : alertes C01 devient « Réception centralisée des
  signaux », étapes 1, 6 et 7 et services C04, C05 reprennent la détection ; collecte 8B, 9 et services C06, C08,
  C09 renvoient au logigramme offline ; diffusion 5, 6 et services C05, C06, C07 (« Application de la décision
  d'accès ») renvoient au contrôle des accès ; geospatial 3 à 5 et C04, C05 reprennent la structuration ;
  decision 2 et C01 reprennent la recherche ; production 7 et C07 reprennent les cartes géospatiales ;
  incident 6, 7 et C07 ; validation 15 renommée « Officialisation et versement à la mémoire » ; orientation 5
  et C21 ; continuite 10 et 14. Références Word des dix logigrammes renouvelées ; recueil régénéré.
- **Passages** : six ajoutés (diffusion 5 vers acces 1, memoire 11 vers geospatial 3, geospatial 14 vers
  production 7, incident 7 vers habilitations 2, incident 6 vers continuite 9, continuite 10 vers incident 1).
- **Profils et outils** : chapitre « Les composants communs » (onze composants : accusé de réception, délais
  et escalade, ouverture et clôture, dossier et décision bornée, décision d'accès, retrait des accès, recherche
  dans le fonds, hors ligne, journalisation, échelles, retour d'expérience local), étapes vérifiées dans le
  graphe ; dix-sept rôles et usages alignés.
- **Application** : le test qui comptait les points concernant CS09 passe de 14 à 18.
- **Discours des logigrammes** (interne) : source alignée et document 04 régénéré.

## 17 octobre 2026 : frontière qualification et structuration, une seule lecture du contenu

Question du commanditaire : qualifier une photo suppose d'en extraire des données ; n'y a-t-il pas chevauchement
avec la structuration, qui commence par la reconnaissance du contenu ? Constat : oui. Qualification C03 et
structuration C01 détectaient toutes deux le type de document ; qualification C02 et structuration C01 évaluaient
toutes deux la qualité ; qualification C04 et C06 vérifiaient les champs attendus et les termes critiques avant
toute lecture, que seule la structuration faisait (étapes 4 et 5).

- Retenu (option A) : la qualification fait une **lecture préliminaire**, conservée ; la structuration la reprend
  sans refaire la reconnaissance. Ordre des logigrammes et frontière CS01 / CS02 inchangés.
- `qualification.mmd` : C03 porte la lecture préliminaire ; C04 et C06 s'appuient sur elle ; C05 compare aussi les
  images. `structuration.mmd` : C01 reprend le format, le type et la qualité établis à la qualification, puis
  analyse la mise en page et la langue et choisit la lecture complète. Références Word des deux logigrammes
  renouvelées ; recueil des logigrammes régénéré.
- Point 9 : « Hypothèse » sur les doublons devient « Décision prise » sur la frontière complète (une seule
  lecture, deux niveaux de doublon). L'alternative écartée, placer la lecture avant la qualification, est notée.
- Profils et outils : lecture préliminaire confiée à l'ingénieur document de la qualification, avec la
  reconnaissance de texte et la transcription ; la structuration la reprend.
- Modèle de données : objet « Lecture préliminaire » (naît à qualification 4, repris à structuration 2 et 4).
- Discours des logigrammes (document interne, non suivi) : source mise à jour pour la qualification et la
  structuration ; document 04 régénéré.

## 16 octobre 2026 (soir, suite) : modèle conceptuel de données

Nouveau document « Modèle conceptuel de données » (`archi/donnees/donnees_content.js`, générateur
`build_donnees_docx.js`, ajouté à `build.sh docs`, déposé dans `docx/ref/capability/`).

- 51 objets en 14 domaines (opérationnel, gouvernance et sécurité, technique, pilotage et préfiguration) et
  8 référentiels partagés. Chaque objet porte ses attributs propres, ses états, l'étape qui le fait naître,
  celles qui le font évoluer, ses relations et ses formes de stockage (candidats de Profils et outils).
- Attributs communs (identifiant, classification, provenance, horodatages, identifiant de mission, version,
  statut) et principes : aucun objet sans étape, original conservé, traces non modifiables, référentiels avec
  propriétaire, un modèle commun et plusieurs formes de stockage.
- Cycle de vie de l'information : état atteint à chacune des treize étapes, de « brute » à « officielle ».
- Contrôles du générateur : chaque étape existe dans le graphe, chaque relation et chaque forme de stockage
  existe, les 25 logigrammes créent ou font évoluer au moins un objet, aucun tiret long ni antithèse.
- Écarts laissés visibles : la mission n'est créée par aucun logigramme (point 17) ; ligne de base, corpus de
  test et données d'enquête naissent au diagnostic de la Phase 0.
- Hors graphe : `DataAsset` reste vide (patrimoine réel, inventorié au ministère par le Data Assessment).
  Faire entrer ces objets dans le graphe demanderait d'abord une évolution de `schema.md`.

## 16 octobre 2026 (soir) : schéma des dépendances, toutes les boucles tracées

Question du commanditaire : la carte des capacités, présentée de façon séquentielle, reste-t-elle valide alors
que l'information collectée, qualifiée, structurée et validée revient au circuit de l'orientation ? Réponse : la
carte (niveau 1) reste valide, elle dit ce que l'État acquiert et se lit dans le sens du cycle ; le schéma des
dépendances, lui, ne montrait pas les boucles déclarées.

- `build_deps_svg.py` trace désormais **toutes** les dépendances de `content.js` (DEPS) et échoue si l'une n'est
  pas tracée ou si un lien tracé n'est pas déclaré. Les libellés sont lus dans DEPS (renvois d'étapes retirés).
- Ajouts visibles : retour CS02 vers CS01 (seule une information validée est restituée au demandeur ; validation
  étape 16, orientation étape 14), CS01 vers CS05 (danger immédiat), aller-retour CS01 et CS06 (question qui
  appelle une analyse), CS07 vers CS04 (demande du commandement), CS03 vers CS01 (socle), CS10 vers CS03.
- Corrigés : le schéma traçait un lien CS02 vers CS04 non déclaré (la connaissance officialisée va à CS03) et
  faisait partir les retours de CS10 vers CS01 (ils vont à CS02, CS05 et CS09).
- Document Étape 1 : le schéma était affiché avec un rapport hauteur sur largeur écrit en dur, qui l'écrasait de
  moitié ; les proportions sont lues dans le PNG. La section 6 dit que le cycle se referme par des boucles.
- **Carte des capacités (niveau 1)** : un arc « boucle de retour » de CS02 vers CS01, dont le texte est lu dans
  DEPS, et une entrée de légende ; la carte des capacités elle-même ne change pas. Le pied de la carte, abîmé
  par un remplacement mécanique des tirets, est rétabli, et le nombre de logigrammes y est lu dans COMPTES.
  Proportions de l'image lues dans le PNG dans le document Étape 1.
- **Annexe A.2** (`dependencies.mmd`) : les mêmes boucles y sont ajoutées.

## 16 octobre 2026 (suite) : bilan des tableaux de bord indispensables

Bilan des tableaux de bord, côté opérationnel et côté technique, confronté à l'architecture analytique
(`archi/analytique/analytique_content.js`, document Architecture analytique).

- **Sept tableaux ajoutés** (24 à 30, marqués `origine: 'bilan'`), absents de la proposition analysée :
  besoins de renseignement et couverture (orientation), alertes actives et permanence (alertes), exploitation
  et disponibilité de la plateforme (continuite), terrain et synchronisation hors ligne (offline), capacité et
  ressources de calcul (point 20), chaîne logicielle et mise en service des versions (homologation et
  composante c4), lecture automatique des documents (structuration). Chaque référence de service est vérifiée
  par `build_graph.js`.
- **Tableau 19** : la vue des habilitations est explicite (demandes incomplètes, revues dues, retraits en
  attente, comptes sans titulaire) et cite habilitations C10, C14, C15, C20, C21, C23.
- **Références périmées corrigées** après la renumérotation des logigrammes : supervision consolidée des
  alertes en alertes C13 (C15 auparavant) ; tableau de couverture du plan en orientation C12 et mesure de la
  couverture en C14 ; clôture des alertes en C17, contrôle d'efficacité des incidents en incident C17 ;
  retrait effectif et absence d'accès résiduel en habilitations C20 et C21 ; ensemble de démarrage
  « alertes C13–C17 ». Même correction dans la couche agentique (mémoire opérationnelle, moteur, terminaison).
- **Nombre d'indicateurs calculé** : le corpus écrivait 111, 129 ou « cent vingt-neuf » selon les textes ; il
  y en a 131. `COMPTES.indicateurs` (`content.js`) est vérifié par `build_graph.js` comme les logigrammes, les
  étapes et les services, et les points 20 et 22, la fiche CS10, la couche agentique 10 et la synthèse
  analytique le lisent. Le titre de la section 5 du document analytique compte les tableaux.

## 16 octobre 2026 : diagnostic terrain, registre des hypothèses

Premier document du kit d'enquête de la Phase 0 (composante c2) : le **registre des hypothèses** que le
diagnostic terrain confirme, nuance ou infirme (`archi/diagnostic/hypotheses_content.js`, générateur
`build_hypotheses_docx.js`, document déposé dans `docx/ref/capability/`).

- 42 hypothèses en onze thèmes : naissance et forme des documents, circuits, délais et blocages, volumes et
  qualité, archives, orientation, produits et diffusion, alerte, équipements et énergie, sécurité et accès,
  adoption.
- Chaque hypothèse porte son origine dans le cadre (rubrique du dossier de projet, logigramme, point
  d'architecture, indicateur de bout en bout, ligne de base), la question de recherche, les méthodes
  (questionnaire, entretien, groupe de discussion, observation, documents, inventaire), ce que l'on relève,
  les niveaux, sites et populations, le critère de confirmation et l'effet sur le cadre si elle est infirmée.
- Contrôles du générateur : chaque origine existe dans le corpus ; les logigrammes confrontés par c2, les
  points d'architecture qu'elle instruit, ses indicateurs et les trois lignes de base sont tous couverts.
- Aucun chiffre posé à l'avance : seules les hypothèses de dimensionnement du dossier (électricité, latence)
  sont citées, à remplacer par les mesures. Aucun lieu, aucune unité, aucun nom : les sites restent des types.
- Les instruments (questionnaire, guides d'entretien, grille d'observation) seront construits à partir de ce
  registre, chaque question renvoyant à une hypothèse.
- Le registre, relu par le commanditaire, est retenu tel quel.

**Note méthodologique et plan d'échantillonnage** (`methode_content.js`, `build_methode_docx.js`) : objectifs,
questions de recherche par thème, six méthodes reliées aux hypothèses qu'elles servent (comptées dans le
registre), démarche par niveau, typologie des sites et types de documents repris du dossier de projet, effectifs
proposés avec leur origine (un site par type ; 3 000 documents numérisés et 800 annotés, dans les fourchettes
du dossier ; les autres effectifs restent des paramètres à fixer avec l'institution), critères de choix des
sites, populations par fonction, déroulé, rôles, éthique et confidentialité, contrôle de la qualité, livrables.
Trois hypothèses de priorité haute reposent sur une seule méthode (H10, H14, H17 : mesure directe) ; la note
les signale.

**Instruments d'enquête** (`instruments_content.js`, `build_instruments_docx.js`, `build_xlsform.py`) :
questionnaire de 70 questions en dix sections, filtré par niveau ; huit guides d'entretien par population
(ouverture commune, questions ouvertes, relances) ; guide du groupe de discussion ; grille d'observation pour
six types de flux, avec les étapes des logigrammes de référence lues dans le graphe ; tableau de couverture
des hypothèses. Le questionnaire existe en formulaire numérique XLSForm (KoboToolbox, ODK), converti sans
erreur par pyxform. Contrôle du générateur : chaque hypothèse prévue pour une méthode a au moins une question
dans l'instrument correspondant (deux trous comblés à la première génération : H04 en entretien, H06 en
observation). Aucune donnée nominative recueillie.

**Cadre administratif et éthique** et **analyse et restitution** (`cadre_content.js`, `analyse_content.js`,
`build_cadre_analyse_docx.js`) : lettre d'introduction, note d'information et consentement oral sans nom,
engagement de confidentialité, protocole de traitement des données (loi n° 29-2019), manuel de l'enquêteur ;
plan d'analyse, formules des lignes de base et des indicateurs de bout en bout (définitions lues dans le
graphe), règles de verdict et niveaux de preuve, gabarit du rapport de site, matrice des écarts préremplie
avec les étapes des huit logigrammes confrontés, gabarit du rapport « pratiques et contraintes » avec le
tableau des 42 hypothèses. Modèles à compléter : aucun nom, aucun lieu réel. Le kit d'enquête de la
composante c2 est complet (six documents et le formulaire numérique).

## 14 octobre 2026 (suite) : orientation, ce qui se passe entre l'étape 13 et l'étape 14, et réponse qui appelle une analyse

Origine : lecture du logigramme d'orientation. Lu seul, il semblait restituer une réponse sans passer par la
qualification, la structuration et la validation, alors que ces étapes ont lieu dans les autres logigrammes
pendant que l'orientation attend leur issue. Second constat : une réponse se constituait par simple
assemblage d'éléments validés, sans voie vers la production du renseignement quand la question demande une
analyse.

- **Clarification** (orientation) : l'étape 13 nomme le circuit complet (« qualification, de structuration
  et de validation ») ; la note de légende dit qu'entre l'étape 13 et l'étape 14 l'information suit ces
  trois logigrammes et que l'orientation n'en reçoit que l'issue, à l'étape 14.
- **Réponse qui appelle une analyse** : l'étape 16A confie « une question qui appelle une analyse » à la
  production du renseignement, « dont le produit validé entre dans la réponse » ; l'étape 1 de la production
  accueille ce déclencheur. Deux passages (orientation 16A vers production 1 ; production 12 vers
  orientation 16A) et deux flux déclarés entre capacités (`DEPS`) : CS01 vers CS06 (orientation) et CS06
  vers CS01 (retour). 42 flux, 67 passages, aucun hors flux, aucun flux spécifique sans passage.
- **Explorateur** : le parcours d'une capacité accepte qu'une même étape extérieure soit à la fois entrée et
  sortie (aller et retour avec la production) ; son portail de sortie porte un identifiant propre, et le
  clic sélectionne l'étape. Tests mis à jour (voisins de CS01 : CS06 ajouté).

Références Word renouvelées (orientation, production) ; documents d'architecture, recueil, présentations et
explorateur construit régénérés.

## 14 octobre 2026 : logigrammes d'une même capacité reliés entre eux

Origine : vérification de la connexité de chaque capacité (passages entre ses propres logigrammes). Trois
capacités n'étaient pas reliées de l'intérieur : CS01 (l'orientation n'avait qu'un lien d'appui avec la
collecte, et aucun dans le sens qui fait passer le besoin à l'action), CS04 (recherche et analyse
géospatiale sans aucun passage) et CS09 (assistance IA, homologation et continuité isolées du reste).

- **Textes complétés** (là où le passage logique n'était nommé par aucune étape) :
  - collecte, étape 1 : « … fait de renseignement ou ordre de recherche reçu » ;
  - recherche, étape 7 : « … lus sur la situation territoriale partagée » ;
  - geospatial, étape 1 : « … ou approfondissement d'une recherche de situation » ;
  - ia, étape 2 : « … périmètre et agent inscrit au registre des agents et des outils » ;
  - homologation, étape 13 : « corrections humaines relevées dans l'assistance IA ».
- **Dix passages ajoutés** (`passages_content.js`, 55 puis 65) : orientation 10 vers collecte 1 ;
  collecte 12 vers orientation 13 ; geospatial 17 vers recherche 7 ; recherche 7 vers geospatial 1 ;
  homologation 11 vers ia 2 ; habilitations 12 vers ia 2 ; ia 9B vers homologation 13 ; audit 8 vers
  continuite 5 et 15 ; habilitations 12 vers continuite 5. Les quatre derniers étaient déjà justifiés par
  le texte existant (sauvegarde des « journaux d'audit, habilitations », « continuité du journal d'audit »).
  Aucun passage hors des flux déclarés.
- **Laissé tel quel** : production et BRQ restent parallèles (mêmes entrées, mêmes sorties) ; c'est la
  conséquence visible du point d'architecture 1, toujours ouvert.

Références Word renouvelées (collecte, recherche, geospatial, ia, homologation) ; documents d'architecture,
recueil des logigrammes et présentations régénérés. Parcours de capacité : nombres écrits en lettres
jusqu'à vingt (CS09 compte onze passages internes), citations placées sans chevauchement.

## 13 octobre 2026 : profils et outils de réalisation

Nouveau document `SENTINEL_DEFENSE_Capability_Architecture_Profils_Outils.docx` (et son PDF, déposés dans
`docx/ref/capability/`). Il répond à la question : pour réaliser chaque logigramme, qui intervient, pour faire
quoi, avec quels outils. Comme le modèle agentique, c'est une **option de réalisation, à valider en Phase 0** ;
la carte des capacités n'en dépend pas.

- Source : `archi/realisation_content.js` (catalogue de 32 profils rangés dans les sept familles de ressources
  du dossier de projet, plus les deux interlocuteurs de l'institution ; catalogue de 55 besoins techniques
  rangés dans les onze couches de la plateforme, chacun avec des outils open source « ou équivalent ») et
  `archi/realisation/logigrammes_a..e.js` (un chapitre par logigramme : enjeu, profils et rôle, outils et
  usage, ce que la Phase 0 doit éprouver).
- Hors du graphe : les couches `Technology` et `LogicalService` restent vides et se construisent au ministère.
- Contrôle (`archi/realisation_check.js`, appelé par le générateur) : les 25 logigrammes décrits ; chaque
  profil, outil et service cité existe ; chaque service habilitant est couvert par au moins un profil du
  programme et au moins un outil ; le référent métier figure partout ; aucun élément du catalogue inutilisé
  (sauf profils transverses) ; règles d'écriture ; aucun effectif, durée, montant ni pourcentage.
- Les outils déjà nommés par le dossier sont repris (PostgreSQL répliqué, Keycloak, coffre de secrets,
  Kubernetes, modèles et plongements locaux, OCR). Le coffre de secrets est proposé sous sa branche libre
  (OpenBao), la licence de Vault ayant changé : le document demande de vérifier la licence de chaque
  candidat au moment du choix.
- Génération : `bash build.sh docs` (ou `node archi/build_realisation_docx.js`).

## 12 octobre 2026 (soir) : défauts relevés en expliquant les logigrammes

Origine : la réécriture du discours des logigrammes (explication, chapitre par chapitre, de ce que la
plateforme apporte) a obligé à lire les 390 services un par un. Sept défauts du corpus en sont sortis.

- **Détection, criticité** (étape 10 et son service) : « Probabilité » figurait parmi les éléments, alors
  que le cadre s'interdit tout score de probabilité (note d'accompagnement ; réponse « une criticité
  explicable »). Retiré.
- **Validation, rangement des étapes** : la revue de l'expert (9) tombait dans le chapitre « étapes 10 à
  12 » et la décision de l'autorité (12) dans le chapitre « étapes 13 à 16 », parce que l'ordre de
  déclaration du schéma les plaçait après les décisions 10 et 13. Ordre rétabli : chaque chapitre contient
  exactement les étapes que son titre annonce.
- **Homologation, arbitrage** (17) : trois suites annoncées, une seule issue tracée, sans libellé. Issues
  nommées : « Retrait », « Maintien aux mêmes conditions » (vers le parc maîtrisé), la boucle « Nouvelle
  homologation » existant déjà.
- **Habilitations** : le maintien confirmé et l'ajustement menaient sans condition à la fin de droits.
  Issue nommée « Événement de fin de droits ».
- **Logistique** : deux sorties sans libellé, nommées « Action rétablie » et « Enseignements capitalisés ».
- **Retour d'expérience** : les éléments des dix services étaient des mots isolés et deux services
  portaient un intitulé anglais ou un sigle (« Knowledge Evolution », « Diffusion des RETEX »). Réécrits en
  phrases, en français (« Évolution des connaissances », « Diffusion des enseignements »).
- **Valeurs ajoutées en antithèse** : vingt-six formules du type « …, pas … » ou « … et non … », lues dans
  les documents Word, reformulées sans changer leur sens (orientation, recherche, alertes, geospatial,
  decision, execution, logistique, acces, incident, offline, continuite, homologation, habilitations).
  Deux durées du corpus sont conservées telles quelles (« en quelques minutes ») : ce sont des objectifs.

Références Word renouvelées (seize logigrammes), documents d'architecture déposés régénérés.

Discours des logigrammes (usage interne, hors dépôt) : les tableaux qui recopiaient les services sont
remplacés par des textes « à dire » chapitre par chapitre ; la génération vérifie que chaque chapitre a
son texte et que chaque service est expliqué une fois, dans le chapitre de son étape.

## 12 octobre 2026 (suite) : audit de cohérence du corpus

Origine : audit systématique demandé par le porteur du projet après la correction de l'orientation. Un
script a interrogé le graphe et les sources (flux déclarés sans passage, passages hors flux, premières et
dernières étapes sans passage, branches sans suite, décisions sans libellé, marquage des contrôles humains,
références d'étapes et de services dans les textes, décomptes écrits, jalons et livrables, règles
d'écriture), puis les textes concernés ont été lus un par un.

### Corrigé

- **Décomptes de la synthèse de l'étape 1** : le texte disait 412 étapes et 388 services ; le corpus en a
  416 et 390 depuis la voie réflexe. Les nombres viennent désormais de `COMPTES` (content.js), écrits en
  lettres par une fonction, et `build_graph.js` échoue s'ils ne sont plus ceux du graphe. Le point 12 ne
  cite plus de nombre.
- **Marquage « contrôle humain »** : cinq étapes dont le titre dit la validation humaine étaient classées
  métier ou gouvernance (brq 10, production 10, detection 11, recherche 11, ia 9A). Elles sont marquées
  humaines ; les contrôles déclarés de ces logigrammes (content.js, MATRIX) et le point 1 suivent.
- **Orientation, branche « réponse immédiate » (8B)** : elle n'avait aucune suite. Elle rejoint la
  constitution de la réponse (16A) puis la restitution ; le service C09 ne renvoie plus à un
  « logigramme de recherche » ambigu.
- **Branches sans suite** : la clôture pour fausse alerte (alertes 10C) et le classement sans suite
  (incident 5C) rejoignent le retour d'expérience de leur logigramme, où leur comptage est annoncé.
- **Flux déclarés sans passage, passages hors flux (point 23)** : tous résorbés. Carte complétée (CS10 vers
  CS03 en retour, CS07 vers CS04 en orientation, en plus des deux flux de la révision précédente) et
  passages nommés par les étapes : mémoire 11 vers détection 2, production 4 et BRQ 4 (« mémoire
  nationale ») ; production 12 et BRQ 13 vers décision 2 (« produits d'intelligence ») ; exécution 17 vers
  mémoire 1 (compte rendu validé à l'étape 14) ; retex 7 vers structuration 6 (référentiels) ; décision 8
  vers recherche 1 et geospatial 1 (demande du commandement) ; orientation 8A vers détection 1 (périmètre
  de surveillance) ; offline 9 vers collecte 10 (synchronisation différée). Le point 23 passe à « Décision
  prise ». Retex 11 est renommé « Enseignements intégrés » : il portait le même intitulé que la dernière
  étape de la mémoire nationale.
- **Phase 0** : les deux indicateurs de bout en bout sans ligne de base (prévision contre réalité, effet
  attendu contre effet observé) sont mesurés par le pilote (composante 6).
- Références Word renouvelées : orientation, détection, recherche, production, BRQ, assistance IA,
  alertes, incident, aide à la décision, RETEX. Documents d'architecture déposés et PDF de l'étape 1
  régénérés ; tests de l'explorateur recalés.

### Relevé, laissé en l'état (choix de conception, à confirmer avec l'institution)

- Logigrammes dont la première étape n'est nommée par aucun autre logigramme : accès, audit, assistance
  IA, continuité, homologation, habilitations. Ils sont déclenchés par un événement (demande, action,
  événement de gestion du personnel) et non par la sortie d'un autre processus ; c'est voulu, mais
  l'assistance IA n'a ni appelant ni retour nommés : qui la sollicite, et où va son résultat, reste à écrire.
- Deux refus terminaux sans suite (homologation 10C, habilitations 9C) : états finaux journalisés.
- Décision « nature du contenu » (structuration 3) : six issues sans libellé, les cibles portant elles-mêmes
  la nature ; lisible, laissé tel quel.
- Qualification, mémoire, accès, audit, mode déconnecté : aucune étape humaine marquée ; documenté dans les
  fiches et les discours comme un point à arrêter avec l'institution (part de l'automatique).
- Production et BRQ partagent cinq intitulés d'étapes : objet du point 1 (arbitrage), inchangé.
- Composante 1 (lancement) sans famille de livrable alors que le jalon 0 l'exige : le dossier fixe quatorze
  familles ; à trancher avec le dossier, pas ici.
- Les rattachements des points et des fiches aux logigrammes se font par mot-clé (« recherche »,
  « production », « validation »…) : relus un par un, aucun faux rattachement restant.

## 12 octobre 2026 : orientation, restitution sur information validée

Origine : relecture du logigramme d'orientation par le porteur du projet. Constat : les réponses reçues des
capteurs servaient à mesurer la couverture du besoin (étape 14), à constituer la réponse (étape 16A) et à la
restituer (étape 17) sans attendre la qualification (CS01.5) ni la validation (CS02), alors que la branche
« réponse immédiate » (8B) répond, elle, depuis la mémoire nationale, donc sur information validée ; le
niveau de confiance de l'étape 14 n'avait pas de base ; et le besoin clos entrait dans la mémoire nationale
par l'étape « Information officiellement validée » sans être passé par la validation (passage hors flux
déclaré, point 23).

Retenu : restitution sur information validée par défaut, réponse d'urgence marquée non validée puis
consolidée (même logique que la voie réflexe des alertes). Point d'architecture 25, « Décision prise ».

- `docx/orientation.mmd` et `.config.json` : étapes 13, 14, 16A, 17, 18 et 19 réécrites ; services C15
  (statut de validation), C17 (couverture comptée sur les réponses validées, urgence), C18 (éléments validés
  et non validés distingués), C20 (marquage « non validé », réponse consolidée), C21 (dossier de recherche
  conservé, enseignements au retour d'expérience), C22 (statut de validation) ; nouvel indicateur « Part des
  réponses d'urgence remises non validées » (étape 17, à réduire). Sous-titre et note de légende à jour.
- `archi/passages_content.js` : le passage « orientation 18 vers memoire 1 » (hors flux) est remplacé par
  « orientation 18 vers retex 1 » (enseignements versés au retour d'expérience, flux déclaré vers CS10) ;
  nouveau passage « validation 16 vers orientation 14 » (information officielle).
- `archi/content.js` : flux CS02 vers CS01 (retour, statut de validation) et CS03 vers CS01 (socle, que la
  confrontation au fonds à l'étape 5 supposait déjà : le passage « memoire 11 vers orientation 5 » n'est
  plus hors flux) ; CS01.7, logigramme d'orientation (contrib, produits, contrôles) et point 23 mis à jour.
- `archi/fiches_content.js` : CS01, garantie « contrôle humain » et nouvelle condition de réussite (délai de
  retour de la validation).
- Documents impactés : logigramme d'orientation (référence renouvelée), étape 1, fiche CS01, flux de
  capacité CS01, CS02, CS03 et CS10 ; explorateur (parcours de CS01, carte des flux).

## 11 octobre 2026 : documents d'architecture déposés remis à jour

- Les seize documents d'architecture de `docx/ref/capability/` (étape 1, fiches, fiches de décision, note,
  modèle agentique, architecture analytique, dix flux de capacité) sont régénérés : ils portent les passages
  entre logigrammes, la voie réflexe, le flux CS01 vers CS05 et les points 23 et 24. Le PDF de l'étape 1
  reste celui du 10 octobre : il est à réexporter depuis le document régénéré.
- Deux retouches faites dans Word sur l'étape 1 déposée sont reportées dans la source, pour survivre aux
  régénérations : « décider en connaissance de cause » (`content.js`, synthèse) et le retrait de la légende
  du visuel exécutif (`build_archi_docx.js`).
- Les dix copies `_1` des flux de capacité, sans source dans le générateur et identiques aux anciennes
  versions, sont laissées en l'état.

## 10 octobre 2026 : l'incident parmi les entrées du guichet de l'orientation

La carte C01 de l'orientation (« Guichet unique des demandes de renseignement ») reçoit l'élément
« Incident signalé par une unité », en accord avec l'étape 1, qui cite désormais l'incident parmi les
déclencheurs. Référence de l'orientation renouvelée ; `check` : 0 écart.

## 10 octobre 2026 : voie réflexe de l'incident terrain

Demande : qu'un incident constaté par une unité (une intrusion, par exemple) soit traité sans attendre
l'expression d'un besoin de renseignement, le commandement n'étant pas encore informé.

- **Principe** : l'incident n'entre pas par l'orientation. Il entre par la collecte ; l'alerte prévient le
  commandement sans attendre la qualification ; l'orientation n'intervient qu'ensuite, s'il faut comprendre.
  Le corpus décrit le circuit de l'information, pas la réaction elle-même.
- **Collecte**, étape 5 : un danger immédiat fait l'objet d'un compte rendu immédiat qui déclenche l'alerte
  (texte précisé, numérotation inchangée).
- **Gestion des alertes** : décision 2 « Danger immédiat ? », étape 3A « Notification immédiate du
  commandement » (contrôle humain, service C22 « Alerte réflexe »), étape 3B « Qualification sans urgence ».
  Les étapes 2 à 18 deviennent 4 à 20 ; plages de CS05.5, CS05.6 et CS10.5, contrôles de la matrice, point 2,
  fiches, modèle agentique, architecture analytique et passages mis à jour. Indicateur ajouté : « Délai
  signal → notification réflexe ».
- **Orientation**, étape 1 : « incident ou alerte confirmée » parmi les déclencheurs ; décision 7 : quatrième
  issue « Besoin urgent », étape 8D « Plan de recherche d'urgence » (service C23 « Recherche d'urgence »).
- **Aide à la décision**, étape 1 : « alerte immédiate » parmi les situations à traiter.
- **Numérotation des services** : `mermaid2docx.js` accepte `senFixed` dans la configuration ; C22 et C23
  gardent leur numéro sans décaler les références existantes. Option inutilisée par les 23 autres
  logigrammes ; le contrôle confirme que la modification du générateur ne change aucun autre document.
- **Carte** : flux déclaré CS01 vers CS05 (« Danger immédiat signalé par une unité »), établi par le passage
  collecte 5 vers alertes 1. Trois passages ajoutés : collecte 5 vers alertes 1, alertes 3A vers decision 1,
  alertes 10A vers orientation 1.
- **Doctrine** : point 24 (« Manque ») et fiche de décision 5 ; seuil du danger immédiat, délai du compte
  rendu et autorité de permanence restent à fixer par le commandement. Instruit par la composante 2 de la
  Phase 0.
- **Références** : les documents de collecte, gestion des alertes, orientation et aide à la décision sont
  renouvelés dans `docx/ref/` et restent à relire par l'institution. La référence de collecte modifiée
  localement le 4 octobre est conservée dans `docx/out/`. `check` : 0 écart, 25 références sur 25.

## 10 octobre 2026 : passages entre logigrammes et parcours d'une capacité

Demande : montrer comment une capacité fonctionne de bout en bout, comment ses logigrammes s'enchaînent et
vers quelle capacité, et quel logigramme, part sa sortie.

- **Source** : `passages_content.js`, 40 passages d'un logigramme à l'autre. Règle : un passage n'est retenu
  que si le texte d'une étape le nomme ; chaque ligne porte une citation que `build_graph.js` vérifie mot
  pour mot dans l'étape de départ ou d'arrivée. Deux natures : `suite` (la sortie devient l'entrée) et
  `appui` (l'étape puise dans ce que l'autre met à disposition).
- **Graphe** : arête `PASSES_TO` ; propriété calculée `Step.capability` ; `DEPENDS_ON.passages` compte les
  passages qui réalisent chaque flux déclaré ; réserve `PASSES_TO` dans `reserves.js` ; `schema.md` complété.
- **Constat** : quatre passages sont hors des flux déclarés et touchent tous la mémoire nationale
  (orientation 18, homologation 18 et retex 11 vers memoire 1 ; memoire 11 vers orientation 5). Cinq flux
  déclarés n'ont aucun passage établi dans le texte : CS03 vers CS05, CS03 vers CS06, CS06 vers CS07,
  CS08 vers CS03, CS10 vers CS02. Rien n'est comblé : **point 23** ajouté au registre (« À confirmer »),
  instruit par la composante 2 de la Phase 0 (diagnostic métier).
- **Documents** : les dix flux de capacité portent les passages sur chaque carte de logigramme, et leurs
  nœuds d'entrée et d'effet citent les étapes de passage et les flux sans passage établi. Le registre de
  l'étape 1 et la note d'accompagnement comptent le point 23. La copie déposée dans `docx/ref/capability/`
  n'est pas remplacée : elle reste à rafraîchir après relecture. `check` : 0 écart.
- **Explorateur** : vue « Parcours d'une capacité » (`#/parcours/CS01`) ; l'inspecteur d'une étape cite le
  texte qui justifie chacun de ses passages.

## 29 septembre 2026 : une écriture sans tics de rédaction automatique

Demande : retirer des documents tout effet pouvant laisser croire à une rédaction par l'IA, à commencer par
les tirets longs.

- **Tirets longs** : plus aucun dans le texte des 66 documents remis (sources de 18 générateurs et contenus,
  25 configurations et sources de logigrammes, schémas SVG, dossier v3). Incises entre virgules ou
  parenthèses, explications après deux-points, « - » après un identifiant ; renvois « clé : étapes … »
  (`map_services.js` accepte les deux formes). Les garanties déléguées, repérées jusque-là par un tiret
  initial, commencent par « Assurée par … » ou « Non portée … » ; fiches et explorateur lisent cette forme,
  et les comptes de la matrice des garanties sont inchangés.
- **Flèches** : retirées des phrases et des notations de tableau (chaînes réécrites, « vers », « à »,
  deux-points). Les noms d'indicateurs (« Délai besoin → restitution ») et les schémas les conservent.
- **Puces** « ▪ » remplacées par « • ».
- **Formules** : une quarantaine d'antithèses et de chutes (« X, pas Y », « …, jamais … », « un plan jamais
  testé est un rituel », « une preuve, pas une hypothèse ») réécrites en énoncés simples, dont quatorze
  valeurs ajoutées de logigrammes.
- Au passage, la Phase 0 ne dit plus « le cadre d'architecture déjà livré » (étape préalable).
- Contrôle : balayage des 66 documents ; `check` à 0 écart sur les références renouvelées ; tests verts.

## 29 septembre 2026 — Bell MT et interligne 1,5

Demande : Bell MT et un interligne de 1,5 pour tous les documents Word.

- **Police** : Bell MT dans la charte (`charte.js`), le générateur de l'étape 1 et celui des logigrammes
  (`mermaid2docx.js`), ainsi que dans les schémas embarqués (générateurs SVG). Bell MT est livrée avec
  Office ; sur un poste qui ne l'a pas, Word la remplace par une police voisine.
- **Interligne 1,5** pour le texte courant (`body()`, `bullets()`, paragraphes libres, sous-titre et ligne
  de statistiques des logigrammes). Les cellules de tableau et les schémas des logigrammes gardent un
  interligne serré, pour tenir sur la page — choix retenu avec l'utilisateur.
- **Effet** : Bell MT étant un peu plus étroite que Calibri, huit logigrammes gagnent une page ; les fiches
  passent de 99 à 95 pages, l'étape 1 de 25 à 26. Aucun débordement relevé à la relecture visuelle.
- Les 51 références de `docx/ref` sont renouvelées ; `check` à 0 écart. Les documents du dossier de
  mission suivent la même charte.

## 29 septembre 2026 — Des documents présentés comme une version unique

Constat : à la lecture, certains documents laissaient paraître des versions plus anciennes — numéros de
version successifs (v1.1 à v1.5) et leur historique en tête de document, « fait suite à… », « les vingt-deux
du cadrage initial et les trois écrits après analyse des manques », « le logigramme manquant a été écrit »,
« (point 16 fermé) », « désormais », « jusqu'ici », « État au 26 septembre », et, dans le modèle agentique
et l'architecture analytique, tout un récit de « rebasage » d'un « modèle initial » (C1–C10, W01–W17,
« dix-sept logigrammes initiaux », « chez nous »). Un document remis doit se lire comme la version unique.

- **Réécrit au présent, sans perte de fond** (77 passages dans 12 sources) : `content.js` (introduction,
  notes de la matrice, points 5, 6, 7 et 16 — « portés par un logigramme dédié »), `fiches_content.js`,
  `reserves.js`, `analytique_content.js`, `agentique_content.js` (colonne « Choix de découpage et points de
  vigilance » au lieu de « Écarts avec le modèle initial ») et les générateurs Word et SVG.
- **Versions** : tous les documents d'architecture portent `v1.0` ; « Fait suite à » devient « Se lit
  avec ». La légende des documents de capacité (« W01… ») suit les cartes (« L01… »).
- **Inchangé** : la nature des points du registre (« Décision prise » reste une décision du dossier, pas
  une étape de son histoire), le vocabulaire métier des logigrammes (« signal d'origine », « révision des
  droits », « demande initiale »), et ce journal, dont c'est l'objet.
- Contrôle : 66 documents relus mécaniquement ; `check` à 0 écart ; tests de l'explorateur verts.

## 27 septembre 2026 — « Logigramme » plutôt que « workflow »

Demande : au Congo, le terme d'usage pour un processus décrit pas à pas est « logigramme » ; « workflow »
n'y est pas courant. Tous les documents remis doivent l'employer.

- **Sources** : `archi/vocabulaire_logigramme.js` remplace le mot dans le texte des sources — titres et
  notes des 25 configurations, boîtes SENTINEL DEFENSE des `.mmd`, contenus (`content.js`,
  `fiches_content.js`, `decisions_content.js`, `note_content.js`, `projet_content.js`, analytique,
  agentique, `reserves.js`) et gabarits des générateurs Word et SVG : 274 remplacements. Le code n'est
  pas touché (30 occurrences écartées : propriétés `workflows`, accès `.workflow`). Les cartes des
  documents de capacité passent de « Workflow W01 » à « Logigramme L01 ».
- **Documents** : les 25 documents de logigramme et les 26 documents d'architecture de `docx/ref/` sont
  régénérés ; les premiers sont renommés `SENTINEL_DEFENSE_Logigramme_*.docx`. Aucun « workflow » ne
  subsiste dans les 51 documents ; le contrôle `check` repasse à 0 écart sur les références renouvelées.
- **Explorateur** : les libellés de l'interface suivent (« Logigramme… », « Place dans le logigramme »).
- **Inchangé** : l'identifiant technique `workflow` (type `Workflow`, clés, `wf:`), le contenu des
  processus, leurs étapes et leurs services.

## 26 septembre 2026 — Le détail du dossier de projet sur chaque composante de la Phase 0

Demande : qu'une carte de la Phase 0 ouverte donne autant de détail qu'une carte de capacité.

- **Source** : `projet_content.js` reçoit `DOSSIER` — pour chaque composante et pour le jalon final, les
  sections des diapositives de cadrage : objectifs, périmètre et démarche du diagnostic (quatre niveaux,
  typologie des sites, documents, méthodes, ce qu'il faut documenter), contraintes réseau et énergie
  (hypothèses de dimensionnement), architecture à trois niveaux, plan de reprise, architecture souveraine
  du Lab, stratégie de validation, corpus et seuils d'extraction à démontrer, chaîne OCR/IA, RAG, mode
  déconnecté, pilote, sécurité (chiffrement, identités, audit), support et formation, rapports, scénarios
  et décisions de fin de phase ; conditions Go / No-Go et livrables obligatoires sur le Gate 4.
- **Retiré** : les montants et le chiffrage, les noms de lieux, les institutions nommées, la composition
  des instances et les titulaires de rôles (profils du contrôle d'accès compris) — la composition et la
  désignation relèvent de l'institution.
- **Garde-fous** (`build_graph.js`) : sections bien formées et rattachées à une composante ou un jalon
  existant ; aucun montant ni nom de lieu dans les nœuds de la Phase 0 et le constat.
- **Réserve** `dossier` : les seuils, volumes et ordres de grandeur sont ceux que la Phase 0 doit
  vérifier, pas des engagements.

## 26 septembre 2026 — La Phase 0 du dossier de projet rattachée au cadre

Demande : intégrer à l'explorateur, pour la présentation, les éléments du dossier de projet
(diaporama du cabinet HIDIYA, version du 26 septembre) — sans en faire une seconde source de vérité.

### Ce qui entre, et d'où

- **Source** : `corpus/archi/projet_content.js` (nouveau). Le **constat** (six difficultés), le
  **programme** de la Phase 0 — préfiguration et expérimentation, douze mois, trois raisons, quatre
  résultats —, ses **neuf composantes** (objectif, activités, livrables, calendrier indicatif), ses
  **quatorze familles de livrables** et ses **cinq jalons**. Textes repris du dossier ; deux choses en
  sont délibérément retirées : **le budget et les prix** (proposition commerciale, non architecture) et
  **toute désignation de pays, de lieu ou d'unité** (le dépôt est générique).
- **Apport propre** : le rattachement de chaque composante au cadre — points du registre qu'elle instruit
  (`ADDRESSES`), workflows et sous-capacités qu'elle met à l'épreuve (`EXERCISES`), indicateurs de bout
  en bout dont elle établit la ligne de base (`BASELINES`, au titre du point 22). Ce rattachement est
  une **proposition à valider** ligne à ligne.
- **Graphe** : types `Programme`, `Workstream`, `Deliverable`, `Gate` ; arêtes `HAS_WORKSTREAM`,
  `HAS_GATE`, `PRODUCES`, `REQUIRES`, `ADDRESSES`, `EXERCISES`, `BASELINES` ; `meta.constat`
  (schema.md mis à jour d'abord). `build_graph.js` vérifie les références, le calendrier, qu'un livrable
  est produit par une composante et exigé par un seul jalon, et que **chaque point encore ouvert est
  instruit par au moins une composante** (les dix-sept le sont). Le mois d'un jalon est **calculé**.
- **Réserves** : `reserves.js` reçoit `Programme`, `Workstream`, `Gate` — proposition à valider par
  l'institution, calendrier indicatif, franchissement d'un jalon prononcé par elle.

### Ce qui ne change pas

`RoadmapItem` reste vide : la Phase 0 prépare la trajectoire, elle ne la fixe pas ; la trajectoire se
construit au ministère. Aucun point d'architecture n'est fermé par cette entrée : une composante
**instruit** un point, elle ne le tranche pas. Aucun document Word n'est modifié (contrôle `check` :
0 écart).

## 26 septembre 2026 — Les documents d'architecture rattrapés par les trois workflows du 21

Point de départ : un jeu de documents déposé dans `docx/ref/capability/` — Étape 1, Fiches, Architecture
analytique, et les dix flux de capacité CS01 à CS10, chacun en double (`_1`, copies byte-identiques) —,
datés des 20 et 21 septembre, c'est-à-dire **avant** l'écriture de `continuite`, `homologation` et
`habilitations`. Demande : les analyser et les mettre réellement à jour.

### Ce que la comparaison a montré

Texte extrait de chaque ancien document et confronté au document régénéré du jour :

- **CS01 à CS08** : identiques au caractère près. Rien à faire.
- **CS09, CS10, Étape 1, Fiches, Analytique** : les documents régénérés avaient bien intégré les trois
  workflows — segments, services, indicateurs, points 6, 7 et 16 passés à « Décision prise ».
- Mais **une couche de prose écrite à la main était restée à l'état du 20 septembre** — 22 workflows,
  320 services, 111 indicateurs — dans cinq générateurs, et le bilan analytique imprimait
  « undefined relève de la plateforme ». Autrement dit : les chiffres calculés suivaient le corpus, les
  phrases qui les commentaient non.

### Ce qui était périmé, et où (sources seulement — les `.docx` sont dérivés)

| Source | Ce qui était écrit | Ce qui est écrit |
|---|---|---|
| `fiches_content.js`, CS09 énoncé | « Cinq workflows la réalisent ; deux de ses sept sous-capacités n'ont pas encore de workflow » | huit workflows, dont trois écrits pour combler des manques ; sept sous-capacités couvertes, CS09.7 diffuse |
| `fiches_content.js`, CS09 garantie *résilience* | « sauvegarde et reprise : À confirmer avec les parties prenantes » | sauvegarde, réplication souveraine, restaurabilité, exercice de reprise, restauration ordonnée (`continuite`, étapes 5 à 8 et 14) |
| `fiches_content.js`, CS09 conditions | « le cycle de vie administratif des habilitations n'est pas couvert » ; « cinq workflows et 25 étapes de gouvernance réparties dans les autres » | couvert par `habilitations` (point 7 fermé), réserves hors corpus rappelées ; huit workflows et **dix-huit** étapes de gouvernance hors CS09 — le 25 d'origine était le total sur les 22 workflows d'alors (18 + 7), lu dans les exports |
| `fiches_content.js`, CS10 énoncé | « vingt-deux workflows » | vingt-cinq |
| `content.js`, matrice, ligne `acces` | « le cycle de vie administratif des habilitations n'est pas couvert » | porté par `habilitations` (point 7 fermé) ; `acces` en vérifie l'application |
| `build_archi_docx.js` | cartouche « 22 documents A3 », « 320 services » ; « Aucun workflow existant signale un manque » ; « Aucun nouveau workflow n'est créé. Les vingt-deux… » ; « État au 21 septembre… 320 services… points 16 à 20 à instruire » | dénombrements **lus dans les exports** (`N_WF`, `N_SVC`) ; aucune sous-capacité sans workflow, CS09.7 diffuse ; vingt-deux du cadrage plus trois après analyse des manques ; état au 26 septembre, points 6, 7, 16 fermés, 17 à 20 à instruire, fiches de décision pour 8, 13, 14, 19 |
| `build_fiches_docx.js` | « assemblées depuis les vingt-deux workflows » | nombre lu dans les exports |
| `build_analytique_docx.js` | « 22 workflows », « cent onze indicateurs » (trois fois), « 320 services » ; bilan : `${cnt.plateforme}` → **undefined** | `N_WF`, `N_IND`, `N_SVC` lus dans les données ; le bilan n'énumère que les statuts présents — le tableau 16 était passé à « partiel » le 21, vidant la catégorie « plateforme » |
| `build_agentique_docx.js`, `agentique_content.js` | « 320 services des 22 workflows », « Vingt-deux workflows » ; « cinq mécanismes que le corpus ne porte pas » ; préalable « trancher le cycle de vie des agents (point 16) » ; T9 sans `habilitations` ni `homologation` | dénombrements lus ; cinq mécanismes révélés, un comblé depuis (point 16 fermé) ; préalable réduit à l'orchestration ; périmètre et écart de T9 complétés — les décisions d'habilitation et d'homologation restent humaines (étapes citées), aucun agent n'y décide |
| `build_capa_flows.js` | commentaires « 22 workflows » | 25 |
| `build_graph.js` | `corpus: '21 septembre 2026'` | 26 septembre 2026 |

Principe appliqué partout où c'était possible : **un dénombrement imprimé est lu dans les exports du
générateur, jamais recopié**. Ce document a porté « 22 workflows » pendant cinq jours après l'ajout de
trois workflows ; ce ne pourra plus arriver pour ces chiffres-là. Les nombres en toutes lettres qui
restent dans la prose (« vingt-deux du cadrage initial », « vingt-trois tableaux ») sont des faits
historiques ou des constantes du document analysé, pas des états du corpus.

### Effets dérivés

- La garantie *résilience* de CS09 passe de « à confirmer » à « portée en propre » : la matrice des
  garanties compte désormais **50 portées, 12 assurées ailleurs, 8 à confirmer** (49, 12 et 9 avant).
  Le test de l'explorateur qui lit ces états dans le texte du corpus passe ; le README est aligné.
- Versions : Étape 1 **v1.5**, Fiches **v1.4**, Architecture analytique **v1.1**, Modèle agentique
  **v1.1**, toutes datées du 26 septembre 2026 ; les mentions « fait suite à » se citent mutuellement à
  ces versions. Note d'accompagnement et fiches de décision restent en v1.0 : leur contenu ne change pas.
- Le document des fiches de décision, régénéré, rattrape une modification de `decisions_content.js` du
  23 septembre qui n'avait jamais été reconstruite (« Ces quatre questions »). Les `.docx` de `archi/`
  ne sont pas suivis par git : rien ne signale qu'ils traînent derrière leurs sources. La seule voie sûre
  est `bash build.sh docs` avant tout dépôt.
- `bash build.sh check` : 0 écart sur les 25 documents de workflow, tous référencés — `continuite` a
  sa référence depuis le 21 ; `CLAUDE.md` le disait encore « sans référence ».

### Ce qui n'a pas bougé

Les 25 documents de workflow, les dix flux de capacité CS01 à CS10 (régénérés byte-identiques : leurs
sources n'ont pas changé), le graphe en nombre de nœuds et d'arêtes (1 232 et 4 185), le corpus des
`.mmd`. Aucune donnée métier ajoutée ; aucune valeur inventée — le 18 des étapes de gouvernance est
compté dans `dump/*.json` (`governance`).

### Le dossier `docx/ref/capability/`

Rafraîchi avec les documents régénérés du jour, byte-identiques à ceux de `archi/`, `archi/analytique/`,
`archi/agentique/` et `archi/flows/`. Les doubles `_1` sont conservés tels que déposés (copies
identiques, sans rôle). Trois documents qui manquaient au dépôt initial y sont ajoutés pour que
l'ensemble soit complet : modèle d'exploitation agentique, fiches de décision, note d'accompagnement.
Ce dossier n'est pas lu par `build.sh check` (qui ne contrôle que les workflows) : il se rafraîchit
avec `bash build.sh docs`, puis copie.

## 24 septembre 2026 (suite 2) — Enrichir les vues, pas les remplacer

Correction d'une erreur d'appréciation de ma part. Le constat de départ était juste — l'écran mettait
moins en avant que les documents ce que SENTINEL DEFENSE apporte — mais j'en avais tiré la mauvaise
conclusion : refaire la vue capacité à l'image du schéma Word, en abandonnant l'arbre de lecture.

Ce n'était pas la demande. **La logique en arbre est celle de l'écran, elle convient, et elle reste.**
Ce qui manquait est ajouté par-dessus, à sa place, dans les deux vues.

### Vue capacité — l'arbre est restauré, et encadré

Retour au dendrogramme : capacité → sous-capacités → workflows → services de la sous-capacité choisie.
S'y ajoutent, dans la colonne de la capacité, les deux nœuds que le document pose :

- au-dessus, l'**entrée** — ce qui déclenche la capacité, et de qui elle reçoit ;
- au-dessous, l'**effet souverain** — les effets attendus, et à qui elle fournit.

C'est le seul endroit où le dossier énonce l'apport ; il n'existait à l'écran que dans l'inspecteur.

### Vue workflow — chaque étape porte son apport

Le document de workflow met, à droite de chaque étape, une cellule SENTINEL DEFENSE : le service
habilitant, ses points, et sa **valeur ajoutée** en italique après un filet tireté orange. L'écran
reprend l'essentiel au pied de l'étape — référence `Cnn`, intitulé, valeur ajoutée, même filet tireté —
plutôt qu'en seconde colonne : la forme du flux ne change pas, et l'apport cesse d'être réservé à qui
clique. Quatorze étapes de `structuration` sur vingt et une en portent un ; un contrôle vérifie que
chaque étape affiche exactement les services que le graphe lui rattache.

### Ce qui reste de l'essai précédent

`capabilityFraming` (l'entrée et l'effet d'une capacité, composés depuis le graphe) et la correction de
`orient()` — une arête garde son rapport au sens de lecture, au lieu d'être forcée sur l'axe — sont
conservés : la première sert le cadre, la seconde est un défaut réel, indépendant de la mise en page.

## 24 septembre 2026 (suite) — La vue capacité reprend le schéma du document

Constat de l'utilisateur : **les schémas de l'écran mettent moins en avant que les documents Word ce que
SENTINEL DEFENSE apporte**, et l'écran doit représenter les documents fidèlement, sans surcharge.

Vérification faite sur la source (`archi/flows/CS01.mmd`, produit par `build_capa_flows.js`), le constat
est exact et plus profond qu'un défaut de mise en avant : **les deux schémas n'étaient pas le même**.

| | Document Word de capacité | Vue « focus » de l'écran |
|---|---|---|
| structure | chaîne : entrée → sous-capacités dans l'ordre de lecture → effet souverain | quatre colonnes en éventail |
| ce qui est produit | **nœud d'effet souverain** portant les effets attendus | rien dans le schéma |
| ce qui déclenche | **nœud d'entrée** | rien dans le schéma |
| services | énumérés dans la carte du segment de workflow | colonne à part, seulement pour la sous-capacité choisie |

L'effet souverain est précisément l'endroit où le dossier énonce l'apport. Il n'existait à l'écran que
dans l'inspecteur, donc seulement pour qui cliquait la capacité.

### Ce qui a été fait

`focusLayout` reprend le schéma du document : nœud d'entrée, chaîne des sous-capacités dans l'ordre de
lecture du corpus, nœud d'effet souverain qui énumère les effets attendus, et pour chaque sous-capacité
ses segments de workflow — « SENTINEL DEFENSE », l'intitulé, la plage d'étapes, cinq services puis le
nombre restant, exactement comme la carte du document. Onze contrôles.

Deux écarts avec le document, assumés et commentés dans le code :

- les **décisions de parcours** d'une capacité (D1 et ses branches) sont dans `flows_design.js` mais pas
  dans le graphe : on ne les dessine pas plutôt que de les réinventer dans l'application. C'est le
  candidat naturel à une prochaine évolution du schéma ;
- les phrases « Reçoit de … » et « Fournit à … » ne citent que les capacités, le texte de chaque
  dépendance restant sur l'arête « Alimente » de l'inspecteur, où le document le met aussi.

Un piège évité de justesse : la dépendance générique « toutes les capacités → CS10 » est expansée en dix
arêtes à l'export (`all: true`). Prises telles quelles, elles faisaient dire à CS01 « fournit à toutes
les capacités » là où le document dit « fournit à CS02 » — le document l'écarte du nœud d'effet, cet
apport-là étant porté par le cadre transverse. Un contrôle fige la phrase exacte.

### Deux effets de bord, tous deux bénéfiques

- **La colonne de services disparaît** : les services sont énumérés dans le segment, comme dans le
  document. La mise en page ne dépend donc plus de la sous-capacité choisie — ce qui supprime à la
  racine le déplacement au clic signalé la veille, au lieu de le compenser.
- **`orient()` préservait mal les orientations.** Il forçait toutes les arêtes sur l'axe de lecture ;
  la vue capacité en mêle deux par fidélité (chaîne verticale, liens pointillés horizontaux vers les
  segments). Une arête garde désormais son rapport au sens de lecture : celles qui le suivaient le
  suivent, celles qui le traversaient le traversent encore.

## 24 septembre 2026 — Six gênes signalées à l'usage, six causes distinctes

Constats d'un utilisateur qui prépare une soutenance. Aucun n'était visible depuis le code ; chacun a
demandé une mesure pour trouver sa cause, et aucune n'était celle qu'on aurait devinée.

### « Le schéma se déplace quand je clique sur une carte »

Ce n'est pas la vue qui bouge — son facteur de zoom et sa translation sont inchangés, mesurés. Ce sont
**les nœuds**. `focusLayout` centrait toutes ses colonnes sur une hauteur calculée à partir de la colonne
de services de la sous-capacité **choisie** : en choisir une plus fournie déplaçait d'un coup la capacité,
les sept sous-capacités et les workflows — 168 px sur CS01, les douze nœuds. La hauteur de référence est
désormais celle de la plus longue colonne de la capacité, donc constante : 0 nœud déplacé.

`autoPanOnNodeFocus` de React Flow, qui recadre la vue sur le nœud qui prend le focus, est désactivé par
la même occasion : il n'était pas en cause ici, mais il l'aurait été au premier clic près d'un bord.

### « Du texte apparaît avant le graphe »

React Flow n'applique le `style` d'une arête **qu'à son tracé**. Le libellé garde son opacité propre :
pendant la révélation, les « Oui » et « Non » d'une décision flottaient sur un schéma encore vide,
opacité 1 sur un trait à 0. L'opacité est maintenant passée aussi au libellé et à son fond. Contrôle :
0 libellé visible sans son arête.

### « Les capacités du menu n'ont aucun lien avec les workflows »

Juste : la liste des 25 workflows ne disait pas de quelle capacité ils relèvent, alors que le graphe le
sait — une arête `REALIZED_BY` par workflow, et la répartition est exacte. Ils sont groupés par capacité
(4 · 2 · 1 · 2 · 2 · 2 · 1 · 2 · 8 · 1 = 25).

### « Le fond est noir une seconde puis redevient blanc »

La feuille de style posait le thème sombre sur `:root` et l'application basculait sur la charte dans un
effet, après le premier rendu. Pour qui travaille en charte, chaque rafraîchissement passait donc par
une image sombre.

Deux corrections, et un changement de défaut demandé : **la charte claire devient le thème par défaut**
— c'est celle des documents Word remis à l'institution — et c'est elle que porte `:root`, de sorte que le
premier rendu est déjà le bon. `main.tsx` pose l'attribut **avant** le premier rendu, pas dans un effet.
Un test vérifie que `:root` porte bien le thème par défaut : la propriété qui empêche le clignotement.

### Une légende pendant la présentation

Demandée à l'essai. En déroulant un flux, une légende nomme en grand le chapitre courant puis l'étape
qui vient d'apparaître — deux textes du corpus, rien de rédigé à l'écran. Une étape sur deux ne révèle
que des liens : la fonction remonte alors à la dernière qui a fait apparaître un nœud, sinon la légende
clignoterait à chaque pas. Elle ne s'affiche pas quand le schéma est montré en entier : il n'y aurait
rien de « courant » à désigner.

### Une alerte de la console, trouvée en chemin

React avertissait à chaque rendu : `borderColor` est un raccourci pour les quatre côtés, et les nœuds
posent un accent `borderLeftColor`. Mêler les deux laisse l'ordre d'application indéterminé. Tous les
raccourcis de bordure sont remplacés par des propriétés nommées côté par côté. Console propre.

## 23 septembre 2026 (suite 3) — Le mode présentation, pour une soutenance en salle

Origine : l'explorateur va servir de support de présentation devant le ministère. Jusqu'ici il n'avait
jamais été jugé autrement que sur un bureau, à 1680 px. Mesuré à 1920 × 1080, en pixels de projection,
deux défauts bloquants sont apparus — et un troisième, de fond.

### Le mode présentation n'avait jamais rien affiché

Écran noir, seule la barre du bas visible. Hors partage d'espace, la scène est un enfant direct d'un
conteneur en flex : sans base de largeur, elle se réduisait à **0 px**. React Flow ajustait dans un cadre
vide, d'où un facteur de zoom de 0,24. Personne ne l'avait vu parce que personne n'avait ouvert ce mode.
Zoom 0,90 après correction.

### Les commandes de transport ne changeaient rien

Avec « Tout » coché, l'affichage renvoyait le schéma entier quel que soit l'index : la barre d'espace et
les flèches déplaçaient l'étape courante sans rien révéler. Prendre la main décoche désormais « Tout »,
et la case suit ce qui est réellement affiché au lieu de le contredire.

### Un flux de vingt étapes est illisible projeté

Mesure : `orientation` tombe à **4,1 px** de texte, `structuration` à 5,7 px. C'est structurel — un flux
de 2 072 px de haut ajusté d'un bloc à un écran de salle ne peut pas être lu.

Correction : en présentation, la scène **suit la lecture chapitre par chapitre**. Les phases sont déjà
dans le corpus et le rail les suit déjà ; `chapterBounds` (couche pure, 17 contrôles) donne l'emprise du
chapitre courant, et la vue s'y cale. Le texte passe de 5,7 à **19–26 px**. L'étiquette de zone est
volontairement exclue de l'emprise : posée tout à gauche de la mise en page, elle étirait le cadrage sur
une bande vide, et le chapitre est de toute façon nommé dans le rail et dans la barre.

C'est aussi la bonne unité de récit : on présente un processus chapitre par chapitre, pas étape isolée.

### Confort de soutenance

- **← et →** avancent d'une étape, comme Page précédente et Page suivante — ce qu'émet une télécommande
  de présentation ;
- **C** carte, **G** garanties, **R** registre, **1**–**0** capacité : changer de vue sans quitter le
  plein écran, parce que sortir pour cliquer coupe le propos ;
- un aide-mémoire des raccourcis dans la barre : le présentateur ne peut pas consulter une notice en salle.

### Une leçon de méthode

Aucun de ces trois défauts n'était visible sur un bureau, et aucun test ne les couvrait. Ils sont sortis
d'une seule question — *dans quelles conditions cet écran sera-t-il regardé ?* — puis d'une mesure de la
taille du texte réellement projeté. Juger un rendu suppose de savoir d'où il sera vu.

## 23 septembre 2026 (suite 2) — Revue des générateurs : cinq réserves, une source unique

Après la réserve de maturité, revue systématique des cinq générateurs Word pour repérer les autres
mentions du même genre : une phrase que le document dit et que l'écran ne dit pas. Le repère retenu est
celui qui avait fonctionné — une note en italique et en gris, c'est-à-dire une remarque de l'auteur sur
la valeur voisine. Vingt-six notes en italique, dont **cinq réserves** ; le reste est de la mise en forme
de données du corpus ou des phrases calculées.

### Les cinq

| Réserve | Où elle était | Ce qu'elle empêche de croire |
|---|---|---|
| `maturite` | fiches, rubrique .11 | que les six niveaux évaluent l'institution |
| `Indicator` | `mermaid2docx.js`, bas de chaque tableau d'indicateurs | qu'un sens « à réduire » soit un engagement chiffré |
| `DecisionSheet` | fiches de décision, introduction | que quatre questions ouvertes soient un oubli |
| `Capability` | Étape 1, sous la table des capacités | que « transverse » et « habilitante » soient interchangeables |
| `emptyTypes` | note d'accompagnement, section 6 | que les couches vides se remplissent n'importe comment |

La plus importante est celle des indicateurs : le graphe porte 129 indicateurs avec un **sens** (à
réduire, à augmenter) et aucune cible. L'écran affichait le sens sans la phrase qui le qualifie —
« les cibles sont à fixer par l'institution : elles relèvent de la doctrine, non de l'outil ».

### Ce qui a été fait

`corpus/reserves.js` devient la source unique. Les cinq générateurs et `build_graph.js` la lisent ; le
graphe publie `meta.notes`, indexée par propriété, par type de nœud ou par clé de `meta`. Les quatre
couches de la section 6 de la note, elles aussi enfermées dans un générateur, sont publiées en
`meta.emptyLayers` : l'accueil peut enfin dire ce que le ministère construira, dans les mots du corpus,
au lieu de la paraphrase que l'écran en faisait.

Aucune chaîne n'a été retapée : elles ont été extraites des générateurs par script, précisément pour ne
pas risquer un écart d'un caractère. Contrôle : `bash build.sh check` — **0 écart**.

Une seule modification de texte, signalée : « Les quatre questions **ci-dessous** sont posées » devient
« **Ces quatre questions** sont posées ». « Ci-dessous » est une deixis de document ; la même phrase doit
servir à l'écran, où il n'y a pas de « dessous ». Le sens ne change pas. Le document des fiches de
décision n'est pas sous contrôle byte-identique (il n'a pas de référence déposée).

### Deux défauts trouvés en chemin, tous deux dans la recherche

- **La liste de résultats était recouverte par la barre de commandes.** `isolation: isolate` sur le
  bandeau enferme le `z-index` de la liste dans le bandeau ; la barre, plus bas dans le document,
  passait par-dessus. Les premiers résultats n'étaient pas cliquables. Le bandeau reçoit un rang propre.
- **Une recherche lancée depuis l'accueil ne faisait rien** pour un nœud sans vue naturelle — indicateur,
  garantie, point d'architecture, tableau de bord. `viewFor` renvoyait la vue courante, c'est-à-dire
  l'accueil, qui n'a pas d'inspecteur : le clic était silencieux. Les indicateurs et les phases mènent
  maintenant à leur flux, les points d'architecture au registre, le reste à la carte.

Les deux ont été trouvés parce qu'une sonde Playwright n'arrivait pas à cliquer un résultat de recherche.
Aucun test ne les couvrait, et aucune relecture ne les aurait montrés.

## 23 septembre 2026 (suite) — La réserve de l'échelle de maturité passe dans le graphe

Dernières priorités révisées de l'audit : rendre visibles les parcours qui existent déjà, et alléger
l'accueil. Une des deux a fait apparaître un manque de fond.

### Une réserve qui n'existait que dans le document Word

L'écran affiche les six niveaux de maturité d'une capacité. Le document Word, lui, les fait suivre d'une
mention : *le niveau de départ de l'institution n'est pas établi par le corpus ; cette échelle est une
proposition, à calibrer avec elle*. Cette phrase était écrite **en dur dans `build_fiches_docx.js`** et
nulle part ailleurs. À l'écran, l'échelle se lisait donc sans sa réserve — et six niveaux présentés nus
devant un lecteur du ministère se lisent comme une évaluation, ce qu'ils ne sont pas.

La règle du dépôt interdit de rédiger la nuance dans l'application. La correction traverse les trois
couches, dans cet ordre :

1. **corpus** — `fiches_content.js` exporte `MATURITE_NOTE`, texte repris tel quel par le générateur
   Word. Contrôle : `bash build.sh check` — **0 écart**, les documents restent byte-identiques.
2. **graphe** — `schema.md` d'abord : `meta.notes` porte les réserves qu'une propriété emporte avec
   elle, clé = nom de la propriété. Puis `build_graph.js` y verse `notes.maturite`.
3. **application** — le panneau affiche la réserve sous la valeur, pour toute propriété qui en porte une.

Ce n'est pas un cas particulier de la maturité : c'est un emplacement pour toutes les réserves de ce
genre. Le principe est inscrit dans `schema.md` et dans les consignes — l'écran ne peut pas nuancer ce
que la source n'a pas nuancé.

### Inspecteur vide : les gestes de la vue courante

Le panneau occupait la moitié de l'écran pour dire « sélectionnez un élément ». Il annonce désormais ce
que la vue permet — survoler une étape, isoler un chemin, suivre un lien typé, lire ce qu'un point
concerne. Quatre jeux d'indications, un par vue. Ce sont des indications sur l'interface, pas du contenu
de corpus : la distinction est posée dans le composant.

### Un rendu qui recrachait les noms de propriétés

Les cartes « Entrée » et « Effet » d'une capacité affichaient `titre Entrée — … desc Le commandement…` :
le repli générique des objets concaténait clé et valeur. La forme `{ titre, desc }` est maintenant rendue
comme un intitulé suivi de sa précision, et les autres objets en liste de propriétés. Défaut ancien,
visible sur les dix capacités, trouvé en regardant le panneau.

### Accueil allégé

La partie haute passe de six lignes de prose à une, la grille des capacités reçoit un titre. La substance
n'est pas retirée, elle est déplacée là où elle porte : la règle « ni criticité ni maturité atteinte »
accompagne désormais la grille qu'elle qualifie.

## 23 septembre 2026 — Empreinte structurelle des capacités : compter, ne pas noter

Suite des priorités révisées de l'audit extérieur (voir l'entrée du 22 septembre, suite 2), après le
registre : la grille des dix capacités et les sélecteurs enrichis.

### Ce qui est affiché, et pourquoi c'est défendable

Chaque capacité porte désormais son empreinte : sous-capacités, workflows propres, services, points
d'architecture encore ouverts. Les sélecteurs « Capacité » et « Workflow » portent la même chose, de
sorte qu'un choix s'annonce avant d'être fait.

Le critère qui rend ces nombres soutenables devant l'institution n'est pas qu'ils soient exacts — c'est
qu'ils **se recomposent**. La somme des workflows propres des dix capacités fait les 25 du corpus ; la
somme de leurs services fait les 388 ; celle des sous-capacités, 61. Ce sont les mêmes totaux que la
bannière des quatre niveaux. Trois contrôles le vérifient, et ce sont eux qui empêchent la dérive : un
indice composite, lui, ne se recompose sur rien.

Un workflow appelé par une sous-capacité d'une **autre** capacité est compté à part (« +6 d'autres » pour
CS10) et non additionné, sinon le même workflow serait compté deux fois entre deux capacités. C'est la
distinction que la vue focus fait déjà en marquant ces nœuds « autre capacité ».

### Un défaut antérieur révélé par le comptage

`pointsConcerning` ne filtrait pas le type de l'origine. Or `CONCERNS` part **aussi** des fiches de
décision — 52 arêtes sur 149. Conséquence : une fiche était rendue **dans la liste des points
d'architecture** du panneau de détail, et comptée comme un point ouvert puisqu'elle ne porte pas de
nature. CS09 annonçait 12 points ouverts au lieu de 11, le workflow `collecte` 7 au lieu de 5.

Le défaut existait depuis que les fiches de décision ont été introduites et n'avait été vu ni à la
relecture ni par les tests. Il est apparu parce qu'un nombre affiché à l'écran ne correspondait pas à
celui qu'un comptage direct du graphe donnait — c'est l'argument pour afficher des comptes : ils se
contredisent. Corrigé, avec `sheetsConcerning` pour l'autre origine et deux contrôles.

## 22 septembre 2026 (suite 2) — Vue registre : ce que le corpus ne tranche pas, exposé comme une vue

Origine : un audit extérieur de la plateforme, dont la recommandation n° 1 était d'afficher « des scores
de criticité, confiance, maturité et impact » sur les objets clés. **Recommandation écartée, et l'audit
révisé après discussion** : ces valeurs n'existent pas dans le corpus. « Criticité » n'y figure que comme
vocabulaire métier — CS05.4 « évaluer la criticité » d'un signal de menace —, jamais comme mesure portée
par un objet d'architecture. Les produire serait les inventer, et un score inventé ne tient pas une seule
question devant l'institution : « sur quelle base CS09 est-elle à 4 ? » n'aurait pas de réponse.

La part défendable de l'intuition a été retenue sous la forme que le corpus autorise : **le dénombrement**.
Combien de workflows une capacité porte, combien d'objets un point concerne — ce sont des comptages
d'arêtes, vérifiables, et ils répondent à « quels objets sont les plus structurants » sans rien fabriquer.

### La vue

Le registre existait déjà comme matière (22 points, arêtes `CONCERNS`) mais ne se lisait qu'objet par
objet, depuis le panneau. Il devient une vue : cinq bandes de nature, 22 cartes, chacune annonçant ce
qu'elle concerne. Nouveau `registryLayout` (couche pure, 17 contrôles), nouveau nœud `point`, bouton
« Registre » dans la barre, et le bloc « Ce que le corpus ne tranche pas » de l'accueil y conduit.

La carte dit **l'étendue** d'un point, jamais sa gravité. La distinction est écrite dans le code et dans
les consignes, parce que c'est elle qui empêche la dérive vers la note.

### Une distinction trouvée par un test qui échoue

`CONCERNS` a deux origines : 97 arêtes partent des points, 52 des fiches de décision — 149 au total.
Le registre ne compte que celles du point, sinon un point instruit paraîtrait plus étendu du seul fait
d'avoir une fiche. Le premier test posé affirmait 149 et a échoué ; c'est lui qui a mis la distinction au
jour, et elle est maintenant explicite dans le test et dans `queries.ts`.

### Trois défauts corrigés au passage

- **Le bandeau de titre masquait le premier rang** — visible seulement sur le registre, dont le contenu
  atteint le haut du cadre. Une marge dans la mise en page ne suffisait pas : elle est en coordonnées du
  schéma, donc écrasée par l'ajustement à la fenêtre. Corrigé au bon endroit — une marge haute en pixels
  réels dans `fitViewOptions`, valable pour toutes les vues.
- **Deux natures partageaient le jaune** (arbitrage et hypothèse) dans une vue dont le métier est
  justement de distinguer les natures. Cinq natures, cinq teintes métier distinctes, aucune créée.
- **La palette était résolue à trois endroits** (nœud React, mini-carte, export SVG), ce qui explique que
  les phases d'un flux sortaient en gris à l'export depuis toujours. Un seul point de résolution
  désormais, `paletteByName`, et la palette voyage par son nom dans la couche pure.

## 22 septembre 2026 (suite) — Explorateur : écran d'accueil, entrée en scène, voisinage au survol

Trois ajouts à l'explorateur, plus trois défauts trouvés en regardant le rendu et corrigés au passage.
Aucun n'a touché le corpus : ce sont des vues.

### 1. Écran d'accueil (`app/src/components/HomeScreen.tsx`)

L'application s'ouvrait sur la carte des capacités, c'est-à-dire au milieu d'une réponse. Elle s'ouvre
maintenant sur la question — *quelles capacités souveraines l'État acquiert-il ?* —, les quatre niveaux
avec leurs comptes, les dix capacités, trois portes d'entrée et l'état du registre des points
d'architecture. Nouvel état de vue `{ view: 'home' }`, bouton « Accueil » dans la barre, identité du
bandeau cliquable.

**Tout ce qui est chiffré est compté dans le graphe au moment du rendu** : ni les 10 / 61 / 25 / 388, ni
la répartition par nature, ni le registre ne sont écrits dans le composant. Un workflow ajouté au corpus
met l'accueil à jour sans qu'on y touche, et aucun chiffre ne peut s'y désynchroniser — la leçon du
comptage par remplacement de chaînes, qui avait laissé passer deux erreurs.

### 2. Entrée en scène (`app/src/usePlayback.ts`)

À l'ouverture d'une vue, le schéma se compose dans l'ordre du corpus en une passe rapide (52 ms par
étape), puis se fige complet. Elle réutilise le découpage de la lecture progressive, ne modifie aucune
préférence, s'interrompt à la moindre commande, et est **ignorée** sous `prefers-reduced-motion` ou
au-delà de 90 étapes.

### 3. Voisinage au survol — et pourquoi pas le chemin

L'intention annoncée était d'éclairer, au survol d'une étape, *son chemin* : amont et aval. Implémentée
avec `isolatePath`, puis **mesurée dans le navigateur sur les vingt et une étapes de `structuration`** :
zéro nœud atténué sur quinze d'entre elles. La raison est structurelle et non un défaut de code — sur un
flux linéaire, l'amont plus l'aval d'une étape, c'est le flux entier. L'effet ne distinguait rien, et
doublait l'isolement déjà offert au clic.

Remplacé par `stepNeighbourhood` (couche pure, neuf contrôles dans `test/ui.test.ts`) : l'étape, ce qui y
entre et ce qui en sort, à un pas. Nouvelle mesure : les vingt et une étapes distinguent, et le relief
suit la structure — la décision 3 éclaire ses six branches, la décision 10 ses deux, une étape linéaire
son entrée et sa sortie. À retenir : l'effet était invisible **et** le code passait le typage ; seule la
mesure du rendu l'a montré.

### Trois défauts corrigés au passage

- **Barre de commandes sur l'accueil** : les groupes « Affichage » et « Lecture » s'affichaient sans
  schéma à piloter. Masqués hors des vues de schéma.
- **Bouton actif survolé, libellé invisible** : `.sd-rail button:hover` a une spécificité supérieure à
  `.sd-rail button.on` et repeignait le texte en `--sd-accent`, exactement la couleur du fond actif. Le
  bouton courant devenait une pastille muette dès qu'on passait dessus, dans les deux thèmes. Défaut
  antérieur à ces ajouts, révélé par l'accueil (qui ouvre avec un bouton actif sous le pointeur).
- **Contraste sous le seuil AA en thème clair** : le libellé actif était peint en `--sd-bg`, soit 4,20:1
  sur l'orange brûlé de la charte. Nouveau jeton `--sd-on-accent` (fond sombre en thème sombre, blanc en
  charte) : 8,17:1 et 4,58:1, mesurés.

### Accords

Les libellés de nature venaient du graphe et étaient mis au pluriel par une règle approximative
(« 2 hypothèse », « 5 décision prises », « 7 à confirmers »). Table d'accord explicite, avec repli sur le
libellé du corpus pour une nature qui y serait ajoutée : jamais fausse, seulement moins fluide.

## 22 septembre 2026 — Explorateur : refonte visuelle, thème sombre par défaut

Origine : demande d'une interface modernisée avec un effet de démonstration fort. Trois décisions prises
en amont, parce qu'elles sont difficiles à défaire : **les teintes métier ne changent pas**, la
typographie passe à Inter auto-hébergée, le thème sombre devient le défaut.

### Le principe tenu

Les huit teintes des nœuds — gris cœur de mission, vert habilitante, rouge gouvernance, ocre
apprentissage, orange service, violet lien, jaune décision, bleu contrôle humain — **restent celles des
documents Word**. Un lecteur qui passe du dossier à l'écran retrouve la même sémantique. Ce qui a été
modernisé est l'habillage : nouveaux jetons `raised`, `sunken`, `glass`, `hairline`, `glow`,
`shadow1..3`, `ring`, ajoutés aux deux thèmes sans toucher aux familles. C'est le parti des systèmes de
visualisation sérieux : la donnée garde sa sémantique, le châssis porte le style.

Le thème sombre est désormais posé sur `:root` et le clair est l'exception explicite
(`data-theme="charte"`). Inter est déposée dans `app/public/fonts/` avec sa licence SIL OFL — **aucune
requête externe**, ce qui reste compatible avec un environnement contrôlé ; l'export SVG et les
documents Word restent en Calibri.

### Ce qui a changé à l'écran

Bandeau avec halo radial et capsules de volumétrie ; barre de commandes en verre avec boutons soudés ;
scène à grille de points, vignette et profondeur ; **inspecteur en cartes** (chantier resté ouvert
depuis la refonte précédente) avec en-tête collant et intitulés de propriétés lisibles au lieu des clés
brutes ; rail de chapitres en relief ; sélection signalée par un anneau d'accent et une lueur ; mouvement
partout, et `prefers-reduced-motion` respecté.

### Deux défauts trouvés en regardant l'écran, pas le code

Chromium étant désormais installé pour les schémas des documents, l'application a pu être **capturée et
inspectée** au lieu d'être supposée correcte. Deux défauts réels sont apparus :

1. **Le partage s'ouvrait toujours à 50/50**, quelle que soit la préférence. `SplitPane` mesurait son
   conteneur *pendant* le rendu : au premier passage la référence n'est pas attachée, la mesure vaut
   zéro et le calcul retombait au milieu. Mesure désormais conservée en état et observée
   (`ResizeObserver`). La scène s'ouvre maintenant à 66 %, le panneau étant vide tant que rien n'est
   sélectionné.
2. **La mini-carte ne rendait aucun nœud** — un rectangle vide depuis l'origine. React Flow v12 attend
   les dimensions sur le nœud lui-même, pas seulement dans son style : `width` et `height` ajoutés.

Aucun des deux ne serait sorti d'un test ou d'une relecture de code.

### Vérifications

`npm test` 192/192 ✔ · `npm run typecheck` ✔ · `npm run build` ✔ · aucune erreur console à l'exécution ✔ ·
captures des trois vues contrôlées à l'œil ✔ · `build_graph --check` inchangé — **le corpus n'a pas été
touché**.

## 21 septembre 2026 (nuit, suite 10) — Note d'accompagnement : ce qui est remis, ce qui est demandé

Origine : dernier élément de la préparation à la remise. Un dossier de quarante documents qui n'énonce
pas lui-même ce qu'il demande laisse son lecteur le deviner.

### Parti pris : une note calculée

`note_content.js` ne porte que les parties rédigées. **Tout ce qui est dénombrable est calculé** par
`build_note_docx.js` à partir du corpus : inventaire des quatre niveaux, nombre d'étapes, de services et
d'indicateurs, totaux du graphe, répartition du registre par nature, liste des points ouverts un par un,
liste des questions instruites. La note suit donc le dossier qu'elle accompagne au lieu de vieillir avec
lui — ce qui compte d'autant plus que la version finale ne dépendra pas de ses auteurs.

### Structure

Sept sections : objet ; **périmètre et réserves — à lire avant tout le reste** (non classifié, quatre
couches volontairement absentes, aucun chiffre inventé) ; ce que contient le dossier ; par où entrer
selon le lecteur (décideur, autorité de sécurité, architecte, exploitant) ; ce qui est demandé à
l'institution ; ce que le ministère seul peut construire ; traçabilité et vérifiabilité.

La section 5 énonce la demande en quatre points, par ordre de conséquence : trancher les questions
instruites, confirmer ou infirmer les hypothèses et rattachements, **établir les lignes de base** —
sans lesquelles aucun gain ne peut être présenté comme un résultat —, désigner les autorités que les
mécanismes décrits supposent et qui n'existent pas dans l'organisation décrite.

La section 7 énumère ce qu'un tiers peut vérifier sans faire confiance aux auteurs : références de
service résolues, sous-capacités toutes réalisées, documents régénérés identiques à l'octet près,
aucune fiche instruisant un point tranché.

### État du dossier à la remise

41 documents Word (25 workflows + 16 documents d'architecture) · 10 capacités · 61 sous-capacités ·
412 étapes · 388 services · 129 indicateurs sans cible · 1 232 objets et 4 185 relations dans le graphe.
Registre : 4 manques instruits en fiches de décision, 7 points à confirmer, 4 arbitrages, 2 hypothèses,
5 décisions prises.

### Vérifications

`bash build.sh docs` → 41 documents ✔ · `build_graph --check` ✔ · `npm test` 192/192 ✔ · `typecheck` ✔ ·
`build.sh check` écarts 0 ✔.

## 21 septembre 2026 (nuit, suite 9) — Quatre fiches de décision : instruire ce que ce dépôt ne peut pas trancher

Origine : les quatre manques restants du registre ne relèvent pas de la modélisation. Le corpus porte
lui-même, pour trois d'entre eux, la mention « à instruire avec l'autorité de sécurité ». Décision
retenue, et c'est la décision de méthode la plus importante de la série : **on ne ferme pas un manque de
doctrine en écrivant un processus à la place de l'autorité compétente.** Un dossier qui le ferait
s'exposerait à être approuvé sans examen, ou jugé hors périmètre — les deux également mauvais.

### Ce qu'est une fiche de décision

`corpus/archi/decisions_content.js` : par point ouvert, la question posée ; ce que le corpus couvre, avec
ses références `<workflow> Cnn` vérifiées ; ce qu'il ne couvre pas ; qui est compétent ; deux ou trois
options avec leurs conséquences sur la carte ; et une rubrique **« Ce que le corpus établit »** — seul
endroit où le dépôt se prononce, et uniquement sur des faits vérifiables. C'est un constat opposable,
pas une recommandation.

| Fiche | Point | Question |
|---|---|---|
| FD1 | 8 | CS09.7 : sous-capacité diffuse, workflow du cycle de vie des clés, ou report au niveau 4 ? |
| FD2 | 13 | Import et export par support physique : processus du corpus ou procédure hors plateforme ? |
| FD3 | 14 | Terminal perdu ou capturé : effacement à distance, expiration du cache, ou chiffrement seul ? |
| FD4 | 19 | Prévention des fuites : tracer, empêcher, ou marquer ? |

Trois constats que l'instruction fait apparaître, et qu'aucun des points ne disait :

- **FD1** — la compromission d'un *terminal* déclenche un processus de dix-neuf étapes (incident) ; la
  compromission d'une *clé* n'en déclenche aucun. Déséquilibre de fait, pas d'opinion.
- **FD3** — toute option fondée sur un ordre transmis au terminal suppose le réseau, que l'hypothèse du
  terminal capturé exclut. Seule l'expiration automatique du cache agit dans le cas qui motive la
  question — au prix d'une tension avec CS01.3.
- **FD4** — le corpus sait déjà *constater* une fuite (incident C10 énumère exports, impressions et
  téléchargements dans le périmètre exposé) mais rien ne l'empêche. Empêcher techniquement contredit
  deux capacités existantes ; marquer n'en contredit aucune.

### Graphe : un type ajouté, selon la règle

`schema.md` d'abord, puis le code : nœud `DecisionSheet` (`fd:1`…) et arête `INSTRUCTS` vers le point
instruit, plus `CONCERNS` vers les capacités, workflows et services cités. **Nouvel invariant** : une
fiche qui instruirait un point tranché (`kind` = « Décision prise ») fait échouer l'export — vérifié par
test négatif. L'explorateur les affiche sans code de vue : le panneau de détail est générique.

### Document

`SENTINEL_DEFENSE_Capability_Architecture_Fiches_Decision.docx`, produit par `build_decisions_docx.js`,
ajouté à `build.sh docs`. Le dossier passe à **40 documents**. Sa page de tête dit ce que le dossier ne
tranche pas et pourquoi — c'est la page qu'un relecteur institutionnel doit trouver en premier.

Au passage : le document des fiches de capacité portait une phrase de synthèse aux nombres figés
(« Les 320 services… 328 rattachements… Deux sous-capacités de CS09 restent sans workflow »), devenue
fausse. Elle est désormais **calculée**.

### Vérifications

1 232 nœuds · 4 185 arêtes · 40 documents · `npm test` 192/192 ✔ · `typecheck` ✔ ·
`build.sh check` écarts 0 ✔ · test négatif de l'invariant des fiches ✔.

## 21 septembre 2026 (nuit, suite 8) — 25ᵉ workflow `habilitations` : dernier manque de modélisation fermé

Origine : `point:7` — « le workflow acces vérifie les droits ; aucun workflow ne les attribue, ne les
modifie ni ne les retire. Un compte actif après le départ d'un agent est une vulnérabilité que la carte
doit nommer. » C'était le dernier manque du registre relevant de la modélisation ; les quatre restants
relèvent de la doctrine de sécurité.

### Le workflow

`habilitations` — « Cycle de vie des habilitations et des accès ». 23 étapes, 23 services, 2 décisions,
5 parcours, 2 boucles, 4 zones, 6 indicateurs. Quatre temps : événement de gestion du personnel et
**besoin d'en connaître instruit** (1 à 5) ; prérequis, instruction par l'autorité et décision
d'habilitation — accordée, complément demandé, refusée (6 à 9C) ; ouverture des droits, registre et
**revue périodique** avec maintien ou ajustement (10 à 15B) ; fin de droits, retrait effectif, contrôle
d'absence d'accès résiduel et preuve du cycle (16 à 20).

**L'étape 18 répond directement à la vulnérabilité que le registre nommait** : le contrôle cherche les
comptes actifs sans titulaire en fonction, les droits orphelins et les accès conservés par un partage
ou un automatisme. L'indicateur « taux de comptes actifs sans titulaire en fonction » la mesure.

Deux principes tenus : les droits suivent la fonction réellement exercée et cessent avec elle ; retirer
un droit devenu inutile n'est pas une sanction, c'est la règle — la revue périodique met en évidence les
droits accumulés et les accès jamais utilisés.

### Frontière avec `acces`

`habilitations` **attribue, fait évoluer et retire** ; `acces` **vérifie** au moment de chaque demande.
CS09.1 est désormais réalisée par les deux, dans cet ordre, et son libellé a été réécrit pour le dire.
La note de légende du document l'énonce également, pour qu'un lecteur ne confonde pas les deux.

### Ce que cela ferme

`point:7` passe de **Manque** à **Décision prise** ; les manques tombent de 5 à **4**. Le tableau de bord
19 « Sécurité » gagne trois produits (registre, retrait effectif, absence d'accès résiduel) et un
indicateur. Réserves consignées, hors corpus : les niveaux d'habilitation, les pièces exigées et les
délais d'effet relèvent de la réglementation de l'institution ; l'articulation avec les systèmes de
gestion du personnel reste à établir (point 10) ; l'accès d'urgence (« break-glass ») reste à décrire
avec l'autorité de sécurité.

### Comptes

25 workflows · 412 étapes · 388 services · 129 indicateurs · 1 228 nœuds · 4 129 arêtes · 39 documents
Word. Deux valeurs avaient été écrites d'après une estimation au lieu de la sortie du build (nombre de
nœuds et d'arêtes) ; corrigées avant commit. La leçon de l'entrée précédente se confirme : **propager un
compte à la main est la partie la plus fragile de tout ce travail.**

### Les quatre manques restants — et pourquoi ils ne seront pas écrits de la même façon

`point:8` (CS09.7, sécurisation des secrets — diffuse), `point:13` (import depuis un support physique
contrôlé), `point:14` (effacement à distance d'un terminal compromis), `point:19` (prévention des
fuites). Le corpus porte lui-même, pour trois d'entre eux, la mention « à instruire avec l'autorité de
sécurité ». Décision retenue : **ne pas les pré-écrire en workflows** mais les instruire en fiches de
décision — ce que le corpus couvre, ce qu'il ne couvre pas, la question posée, qui est compétent, les
options et leurs conséquences. Écrire de la doctrine de sécurité à la place de l'autorité compétente
exposerait le dossier à être tamponné sans examen, ou jugé hors périmètre.

### Vérifications

`bash build.sh` ✔ · `build.sh check` : écarts 0, sans référence 2 (habilitations, homologation) ✔ ·
`build.sh docs` → 39 documents ✔ · `npm test` 187/187 ✔ · `npm run typecheck` ✔.

## 21 septembre 2026 (nuit, suite 7) — 24ᵉ workflow `homologation` : le cycle de vie des agents n'est plus un manque

Origine : fermeture du deuxième manque de modélisation du registre. `point:16` le désignait lui-même
comme « candidat à un vingt-troisième workflow » : CS09.5 contrôlait l'usage de l'IA et CS10.4 faisait
évoluer les assistants, mais **aucun workflow ne décrivait la mise en service d'un agent ou d'un outil**.

### Le workflow

`homologation` — « Homologation et cycle de vie des agents et des outils ». 22 étapes, 22 services,
2 décisions, 5 parcours, 2 boucles, 4 zones, 6 indicateurs. Quatre temps : demande, cadrage de
l'autonomie et analyse de risque **proportionnée à l'emploi** (1 à 4) ; jeux d'évaluation, mesure de
qualité et d'explicabilité, contrôle de cloisonnement, revue et décision d'homologation — homologué,
réserves à lever, refus motivé (5 à 10C) ; registre, déploiement progressif réversible, observation en
service réel, extension ou suspension (11 à 15B) ; réévaluation périodique, arbitrage de maintien,
d'évolution ou de retrait, retrait et conservation des preuves (16 à 19).

Principes tenus : l'autonomie est **déclarée et bornée**, elle ne s'installe pas par l'usage ; une
autorisation a une portée et une fin ; un agent ne devient jamais un chemin d'accès plus large que son
utilisateur ; arrêter un agent est une opération prévue, pas une improvisation ; la formalité du dossier
est proportionnée au risque (point 17), une recherche documentaire assistée et une aide à la décision
n'exigeant pas la même instruction.

### Rattachement dual assumé

CS09.5 pour le contrôle (étapes 1 à 15B) et CS10.4 pour la réévaluation et la sortie de service
(étapes 16 à 19) — les deux sous-capacités que `point:16` désignait. C'est le même parti que pour le
workflow `ia`, dont le rattachement dual était déjà documenté.

### Ce que cela ferme

`point:16` passe de **Manque** à **Décision prise** ; les manques tombent de 6 à **5**. Effets en
cascade consignés : le tableau de bord 16 « Analytique des agents » passe de *plateforme* à *partiel*
(réussite des tâches, corrections humaines, comportements anormaux désormais portés par
`homologation C15`) ; la famille F6 gagne quatre produits ; l'écart de l'équipe T10 et les manques des
couches 6 et 10 du modèle agentique sont réécrits. Reste ouvert sur le sujet : `point:20` (coûts, temps
de calcul, appels d'outils) et `point:18` (désignation de l'autorité d'homologation et du responsable
IA), qui relèvent de l'institution.

### Comptes

24 workflows · 389 étapes · 365 services · 123 indicateurs · 1 171 nœuds · 3 958 arêtes · 38 documents
Word. Propagation faite par table de remplacement explicite sur quatorze fichiers, journal exclu — il
enregistre des états passés et ne doit pas être réécrit. **Deux formulations ont échappé à la table**
(« trois cent quarante-trois services » au lieu de « cartes », « 23 exports JSON ») et deux comparaisons
numériques de tests ont dû être reprises à la main : la propagation des comptes par chaîne de caractères
est fragile, c'est le vrai coût de l'invariant « N workflows » écrit en toutes lettres.

### Vérifications

`bash build.sh` ✔ · `build.sh check` : 23/23 IDENTIQUE, écarts 0, sans référence 1 (homologation) ✔ ·
`build.sh docs` → 38 documents ✔ · `npm test` 186/186 ✔ · `npm run typecheck` ✔.

Le document Word de `continuite` a été validé et déposé en référence : il est désormais couvert par le
contrôle de non-régression. Celui d'`homologation` attend la même validation.

## 21 septembre 2026 (nuit, suite 6) — Le dossier complet se régénère : 37 documents en une commande

Origine : le corpus étant destiné à une remise au ministère, la première chose à sécuriser n'est pas le
contenu mais la **livrabilité**. Constat : 34 documents sur 37 sortaient. Les trois documents de lecture
ministérielle — Étape 1, modèle agentique, architecture analytique — ne se régénéraient pas.

### Trois causes, toutes corrigées

1. **Rasteriseur introuvable.** `render_png.js` imposait un chemin Linux codé en dur
   (`/opt/pw-browsers/...`). Il laisse désormais Playwright résoudre son propre Chromium, avec
   `SENTINEL_CHROMIUM` pour imposer un exécutable en environnement contrôlé. Même classe de défaut que
   la résolution de `jszip` corrigée plus tôt : un chemin d'une machine d'origine figé dans le dépôt.
2. **`dependencies.png` n'avait aucun script qui le produise.** C'était le dernier visuel déposé à la
   main : la chaîne ne pouvait pas le régénérer. Nouveau `build_deps_svg.py`, dans l'idiome du visuel
   exécutif existant (positions calculées, palette du corpus) mais **qui lit `content.js`** — capacités
   et dépendances viennent de la source, rien n'est recopié. Ajouter une dépendance dans `content.js`
   suffit à la faire apparaître sur le schéma.
3. **Accents perdus.** `subprocess.run(..., text=True)` décode la sortie de node dans la page de codes
   du système ; sous Windows, tous les libellés du corpus arrivaient en mojibake. `encoding="utf-8"`
   explicite. Défaut visible uniquement à l'œil — trouvé en regardant le PNG produit, pas les tests.

### Une commande

Nouvelle cible `bash build.sh images` (schémas SVG, rasterisation, trois documents) ; `bash build.sh docs`
l'appelle et produit désormais **l'intégralité du dossier : 37 documents Word**. Prérequis, une seule
fois : `npx playwright install chromium`.

### Comptes figés dans les schémas

Les visuels exécutifs portaient des nombres en dur : « 22 documents » sur la Capability Map, « 22
workflows » et « 111 indicateurs » sur les vues agentique et analytique, liste des workflows du maillon
transverse. Corrigés (23 / 117 / `continuite` ajouté à MT). Les comptes lus dans `analytique_data.json`
se mettaient à jour seuls ; ceux écrits dans le code, non — à surveiller au prochain ajout.

### Vérifications

`bash build.sh` ✔ · `bash build.sh docs` → 37 documents ✔ · schéma des dépendances et Capability Map
contrôlés visuellement après rendu ✔ · `build.sh check` écarts 0, sans référence 1 (continuite) ✔.

## 21 septembre 2026 (nuit, suite 5) — Corpus : 23ᵉ workflow `continuite`, CS09.6 n'est plus un manque

Origine : décision de ne pas assumer les manques du registre mais de les fermer, en commençant par le seul
trou structurel de la carte — **CS09.6 était la seule sous-capacité qu'aucun workflow ne réalisait**
(point 6). Premier ajout au corpus depuis l'architecture analytique ; il porte le nombre de workflows de
22 à 23, invariant modifié en connaissance de cause et propagé partout.

### Le workflow

`continuite` — « Continuité d'activité et reprise de la plateforme ». 23 étapes, 23 services habilitants,
2 décisions, 5 parcours, 1 boucle, 5 zones, 6 indicateurs. Cinq temps : préparation et exigences
(étapes 1 à 4) ; sauvegarde du patrimoine et réplication sur un second site national (5 à 8, avec
contrôle de restaurabilité et exercice de reprise) ; détection d'une atteinte et **posture de continuité
décidée** — service dégradé maîtrisé, bascule, ou suspension ordonnée (9 à 12C) ; information,
restauration par ordre de priorité et contrôle de conformité (13 à 17B) ; preuve de continuité et
enseignements (18 à 20).

Trois principes repris du reste du corpus : la mémoire nationale et les preuves sont restaurées **avant**
les capacités de mission ; un arrêt décidé vaut mieux qu'un service dont on ne sait plus s'il dit vrai ;
la disponibilité se démontre par des traces (journal des bascules, durée réelle d'interruption, pertes
constatées), jamais par une déclaration.

**Aucune valeur inventée.** Les durées d'interruption et les pertes de données admissibles (étape 2) sont
décrites comme fixées par l'institution ; le corpus ne porte aucune cible, conformément au point 22.

### Ce que cela ferme, et ce qui reste

`point:6` passe de **Manque** à **Décision prise** ; les manques du registre tombent de 7 à 6. Plus aucune
sous-capacité n'est sans workflow. Deux réserves sont consignées, qui ne relèvent pas du corpus : les
seuils de continuité (doctrine de l'institution) et la désignation de l'exploitant de la plateforme
(point 11, acteurs à confirmer). Les textes qui affirmaient le manque ont été corrigés : fiches CS03
(résilience), CS09 (souveraineté, conditions), schema.md, CLAUDE.md.

### Effets sur les comptes et la chaîne

23 workflows · 367 étapes · 343 services · 117 indicateurs · 1 116 nœuds · 3 789 arêtes. Propagé dans
`content.js` (synthèse, matrice, CS10.5, points 12, 18 et 20), `fiches_content.js`, `analytique_content.js`
(MT, F5, tableau 18, ensemble de démarrage), `agentique_content.js` (couche 11), `flows_design.js`,
`schema.md`, `CLAUDE.md`, `AGENTS.md`, `README.md`, `copilot-instructions.md`. Les textes qui relatent une
analyse passée (rebasage agentique sur 22 workflows, architecture analytique rédigée sur 22) gardent leur
nombre et portent désormais une précision : le 23ᵉ a été ajouté après.

`build.sh check` distingue maintenant deux situations : un **écart** sur un document ayant une référence
validée reste une régression et fait échouer le contrôle ; un document **sans référence** — nouveau, pas
encore validé par l'institution — est signalé sans faire échouer. Résultat : `écarts : 0 · sans
référence : 1 (continuite)`. Le document Word de `continuite` est à faire valider avant dépôt dans
`docx/ref/`.

### Vérifications

`bash build.sh` ✔ · `build.sh check` 22/22 IDENTIQUE, écarts 0 ✔ · `build.sh docs` 10 flux de capacité
régénérés (79 segments, 352 rattachements de services) et fiches ✔ · `npm test` 183/183 ✔ ·
`npm run typecheck` ✔ · `npm run build` ✔.

## 21 septembre 2026 (nuit, suite 4) — Explorateur : décisions conformes aux documents, chemin isolé — chantier schémas soldé

Deux derniers points du chantier d'interface, retenus parce qu'ils se justifient autrement que par le
goût. Le reste de la refonte proposée (halos, verre, atténuation décorative, palette, typographie) est
abandonné : rendements décroissants, et chaque effet d'écran devrait être répliqué dans l'export.

### Décisions : ◆ et issues

Vérification faite dans `mermaid2docx.js` (ligne 328), le générateur ne dessine pas un losange : il pose
un **glyphe ◆ centré** dans la cellule et liste les issues. L'écran affichait les décisions en rectangle
pointillé, **sans leurs issues**, alors que les dumps les portent (`decisions[].branches`). Corrigé :
`workflowLayout` rattache désormais les issues à la donnée de l'étape (libellé + étape cible, triés), et
`issuesLabel` applique la règle du document — au-delà de quatre sorties, on annonce le nombre de parcours
au lieu de les énumérer. Le même libellé sert à l'écran et à l'export SVG : une seule source, aucune
divergence possible. Écart document / écran fermé.

### Chemin isolé

`graph/paths.ts` (pur) : amont et aval d'une étape par parcours des arêtes `FLOWS_TO`, phases traversées
incluses, boucles `LOOPS_TO` reprises seulement lorsque leurs deux extrémités appartiennent déjà au
chemin — une boucle ne sert jamais à étendre le parcours. Le reste du flux est **atténué, jamais masqué** :
le contexte doit rester lisible. Répond à une question du corpus (« si la décision 10 part en 11B, que
se passe-t-il ensuite ? ») et non à un effet d'interface ; une branche exclut ses sœurs, ce qui est tout
l'intérêt.

### Vérifications

180 contrôles (contre 164), dont : issues portées par la mise en page, règle des quatre sorties, ◆ et
issues présents dans l'export SVG, aucun lien du chemin ne sort du chemin, branches sœurs exclues,
boucle de retour reprise sur `validation 14B`. `npm run typecheck` ✔ · `npm run build` ✔ ·
aperçus SVG régénérés.

**Le chantier schémas est soldé.** Restent, hors interface, les sept manques du registre — au premier
rang desquels CS09.6, seule sous-capacité de la carte sans aucun workflow.

## 21 septembre 2026 (nuit, suite 3) — Explorateur : barre de commandes unique, rail narratif, mode présentation

Origine : proposition de refonte vers un rendu plus « premium ». Trois chantiers retenus sur sept, ceux
qui ne touchent ni la charte, ni le corpus, ni le moteur d'export. Trois recommandations écartées, avec
leur motif ci-dessous.

### Barre de commandes unique (dette de conception)

Les deux missions précédentes avaient laissé **trois barres empilées** (navigation, options du schéma,
lecture). Elles sont réunies dans `CommandRail.tsx`, en trois familles — Parcourir, Affichage, Lecture —
avec groupes soudés pour la disposition et le zoom, et l'export replié dans un menu. `Toolbar.tsx` et
`DiagramToolbar.tsx` disparaissent au profit de `AppHeader.tsx` (identité, volumétrie, recherche) et
`ExportMenu.tsx`. `FlowCanvas.tsx` ne porte plus aucune commande : c'est la scène. Le fournisseur
React Flow remonte dans `App`, ce qui donne le zoom à la barre.

### Rail narratif des phases

`graph/phases.ts` (pur) regroupe les phases d'un workflow avec les étapes qu'elles couvrent et découpe
leur libellé (« Zone 4 · Contrôle et confiance — étapes 8 à 11 ») ; un libellé hors format est conservé
entier, aucune découpe n'est inventée. `PhaseRail.tsx` les affiche en chapitres sous le schéma : le
chapitre courant suit la sélection, sinon la dernière étape révélée ; un clic mène à la première étape.
Vérifié que les chapitres couvrent toutes les étapes du workflow sans recouvrement (21 étapes,
5 chapitres pour structuration). Les étiquettes en marge du schéma sont conservées : elles seules
figurent dans l'export SVG, où il n'y a pas de rail.

### Mode présentation

Le schéma occupe l'écran, mini-map et contrôles du canevas s'effacent, seules restent les commandes de
transport et le compteur ; Échap pour sortir, Espace pour lire ou mettre en pause. État volatil, non
conservé dans les préférences.

### Écarté, et pourquoi

- **Palette dark générique** (accent primaire, secondaire, alerte, décision) : quatre créneaux
  sémantiques pour les huit familles de la charte. `theme.ts` reprend `charte.js`, c'est-à-dire les
  couleurs des 22 documents Word ; les remplacer romprait la correspondance document / écran. Le thème
  `sombre` existant couvre le besoin, à teinte constante.
- **Polices Sora / Inter par CDN** : dépendance externe, rédhibitoire pour un déploiement en
  environnement contrôlé, et divergence avec l'export SVG qui reste en Calibri. À reprendre en
  auto-hébergé si l'institution le demande.
- **Titre « Operational Intelligence Command Canvas » et sous-titre anglais** : contraires au français
  institutionnel et au ton sobre du dépôt.

Restent ouverts : restyle du graphe (losanges de décision, atténuation, chemin actif — à faire des deux
côtés, écran et export) et actions contextuelles de l'inspecteur (isoler le chemin, voisins, comparer),
qui sont des fonctionnalités et non du style.

### Vérifications

164 contrôles (contre 149) · `npm run typecheck` ✔ · `npm run build` ✔ · `build_graph --check` inchangé.

## 21 septembre 2026 (nuit, suite 2) — Explorateur : partage de l'espace et révélation progressive

Origine : demande d'un partage texte / schéma redimensionnable et d'une lecture animée des schémas, sur
« 80+ pages ». Même constat qu'à l'entrée précédente : la plateforme est une application d'une seule page
avec trois vues, pas 80 pages — les composants s'écrivent une fois et valent pour les trois vues. Aucun
contenu du corpus n'est modifié.

### Partage de l'espace

`src/split.ts` (pur) : `ratio` = part du schéma, bornes en pixels (200 px minimum par panneau, 80 % au
plus), disposition empilée sous 900 px, bascule plein écran sur l'un des deux panneaux. `SplitPane.tsx`
n'ajoute que le geste : poignée à la souris, au doigt (évènements Pointer) et au clavier (flèches, Home),
avec les rôles ARIA d'un séparateur. Le panneau de détail était figé à 400 px ; il est désormais
redimensionnable, masquable, et le partage par défaut est 50 / 50 — comme la commande « réinitialiser ».

### Révélation progressive

`src/graph/reveal.ts` (pur) découpe une mise en page en étapes. **L'ordre n'est pas inventé par
l'interface** : il suit les rangs de la mise en page (`viewOptions.ranksOf`, extrait d'`orient()` et
partagé), c'est-à-dire l'ordre de lecture du corpus. Pour un workflow, un rang est une étape — 8A, 8B et
8C apparaissent ensemble parce que ce sont les branches d'une même décision ; pour la carte, c'est un
maillon de la chaîne, les bandes transverses (CS03, CS09, CS10) fermant le déroulé. Chaque rang donne deux
étapes : les nœuds, puis les liens qui les rejoignent. Un lien n'apparaît jamais avant ses deux extrémités
(vérifié sur cinq vues). `usePlayback.ts` est la seule pièce qui lit une horloge ; `PlaybackBar.tsx` porte
lecture, pause, pas à pas, retour, vitesse (0,3x à 5x), compteur et barre de progression.

### Préférences

`src/prefs.ts` conserve dans le navigateur le partage, les options du schéma et le rythme — **aucune
donnée du corpus**. `mergePrefs` valide champ par champ : un stockage corrompu, tronqué ou d'une version
antérieure retombe sur les valeurs par défaut sans casser l'explorateur, et le stockage refusé (navigation
privée) est sans effet. Par défaut « Tout afficher » reste coché : l'explorateur s'ouvre comme avant, la
révélation est à un clic.

### Vérifications

149 contrôles (contre 81), répartis en deux fichiers : `test/graph.test.ts` (données, mises en page,
réorientation, export) et `test/ui.test.ts` (partage, préférences, révélation). `npm run typecheck` ✔ ·
`npm run build` ✔.

## 21 septembre 2026 (nuit, suite) — Explorateur : options d'affichage des schémas et export SVG / PNG

Origine : demande d'ajouter aux schémas une barre de personnalisation comparable à celle de Mermaid Live
(thèmes, zoom, export, sens de lecture, style de courbe). **Constat préalable, qui a réorienté la demande :
le dépôt ne rend aucun diagramme Mermaid.** Les 24 `.mmd` sources sont lus par `mermaid2docx.js` pour
produire les documents Word et les dumps ; Mermaid.js n'est jamais exécuté (aucune dépendance, aucune
initialisation, un seul fichier HTML qui est la coquille Vite). Les schémas affichés sont ceux de React Flow,
calculés depuis `graph.json`. La barre d'outils a donc été portée sur l'explorateur, pas sur le corpus :
aucun `.mmd`, aucune configuration, aucun contenu du corpus n'est modifié.

### Couche d'options d'affichage (pure)

`app/src/graph/viewOptions.ts` : `Direction` (TB, LR, RL, BT), `Curve` (linear, basis, cardinal, step —
intitulés Mermaid, correspondance vers les types d'arête React Flow dans `FlowCanvas`), `ThemeMode`
(charte, sombre), et `orient()`, fonction pure qui réoriente une mise en page. `orient()` relit le rang et
la voie de chaque nœud dans la mise en page d'origine et les repose avec les écarts du nouveau sens : les
tailles de boîtes étant conservées, les espacements sont recalculés et aucun chevauchement n'est introduit.
Les bandes (CS03, CS09, CS10) gardent leurs proportions, les phases restent en marge de leur rang.
Chaque vue déclare son sens naturel (`Layout.direction` : carte et focus LR, flux TB) et `direction: null`
signifie « sens naturel » : **l'aspect par défaut de l'explorateur est inchangé, au pixel près.**

### Export

`app/src/graph/svg.ts` : le rendu SVG qui n'existait que dans `test/preview.ts` en est extrait et devient la
source unique de l'export de la barre d'outils et des aperçus hors navigateur. Le SVG produit est autonome
(couleurs en clair, aucune variable CSS) ; le PNG en est rasterisé à l'échelle 2 dans un canevas. Aucune
dépendance ajoutée.

### Thème sombre

`theme.ts` porte désormais `PALETTES.charte` — les couleurs de `charte.js`, inchangées, référence des
documents Word — et `PALETTES.sombre`, leur transposition à teinte constante. Les composants lisent `C`,
dont les valeurs sont des variables CSS produites par `cssVariables()` depuis `PALETTES` (une seule source,
aucune couleur recopiée dans la feuille de style) ; le thème actif est porté par `data-theme` sur `<html>`.
Les rendus hors navigateur lisent `PALETTES[mode]`.

### Vérifications

81 contrôles (contre 55) : sens naturel de chaque vue, réorientation des quatre vues dans les quatre sens
sans chevauchement ni nœud perdu, inversion réelle de la chaîne en RL et BT, export SVG dans les deux
thèmes, variables CSS dérivées des palettes. `npm run typecheck` ✔ · `npm run build` ✔ ·
`npx tsx test/preview.ts` produit un aperçu par sens de lecture et un en thème sombre.

## 21 septembre 2026 (nuit) — Première exécution de la chaîne sous Windows : portabilité et garde-fou sur les indicateurs

Origine : première exécution complète du kit dans VS Code sous Windows (Node 20.19.1, npm 10, Python 3.12),
jamais faite jusqu'ici — le registre npm n'était pas accessible depuis l'environnement de production du kit
(réserve de livraison de l'entrée précédente). Aucun contenu du corpus n'est modifié : ni `.mmd`, ni config,
ni `content.js`, ni fiche, ni flux. Les 22 documents Word restent byte-identiques aux références
(`build.sh check`, écarts : 0), le graphe reste à 1 058 nœuds et 3 612 arêtes.

### Deux correctifs de portabilité

`mermaid2docx.js` résolvait `jszip` par un chemin construit à la main (`node_modules/docx/node_modules/jszip`),
qui suppose une installation imbriquée ; npm 10 remonte la dépendance à la racine et la chaîne échouait dès le
premier workflow. Résolution désormais faite depuis `docx` (`require.resolve` avec `paths`), qui fonctionne dans
les deux dispositions. Sans effet sur les sorties — contrôle des 22 documents passé.

`build.sh check` imprime « → » ; la console Windows est en cp1252 et levait `UnicodeEncodeError` après la
comparaison du premier document. Le heredoc Python est lancé avec `PYTHONIOENCODING=utf-8` : la cible est
autonome, sans variable d'environnement à poser par l'appelant.

### Ordre de construction : analytique avant graphe

`build.sh` (cible `all`) enchaînait dumps → graph ; `compute_analytique.js` ne tournait que dans la cible `docs`.
Or `build_graph.js` lit `analytique_data.json` pour rattacher chaque indicateur à sa famille de tableaux de bord
et à son maillon. Un libellé d'indicateur modifié dans un `.config.json` produisait donc un rattachement vide,
sans arête `IN_FAMILY` ni `ON_MAILLON`, et **sans aucun signalement**. Deux changements :

- nouvelle cible `bash build.sh analytique` ; `all` enchaîne désormais dumps → analytique → graph, et `docs`
  appelle la même fonction ;
- `build_graph.js` ajoute un invariant : tout indicateur d'un dump absent de `analytique_data.json` fait
  échouer l'export, avec le nom du workflow, le libellé et la commande de régénération. Vérifié par test
  négatif (retrait d'un indicateur → échec attendu, code 1 ; export restauré → 1 058 nœuds, 0 problème).
  Inscrit dans `graph/schema.md`, section des invariants.

`CLAUDE.md`, `AGENTS.md` et `README.md` portent l'ordre corrigé (dumps + analytique + graph).

### Vérifications

`bash build.sh` ✔ · `build.sh check` 22/22 IDENTIQUE, écarts : 0 ✔ · `build.sh docs` 10 flux de capacité +
fiches régénérés ✔ · `npm test` 55/55 ✔ · `npm run typecheck` ✔ · `npm run dev` Vite 6.4.3 sur
http://localhost:5173 ✔. La réserve de livraison de l'entrée précédente est levée.

## 21 septembre 2026 (soir) — Kit de démarrage VS Code : dépôt `sentinel-blueprint`, Blueprint Graph Model V1, explorateur

Origine : décision de développer l'application d'exploration du corpus dans VS Code avec un assistant de
codage (Claude Code, Codex, Copilot). Choix retenus : React + TypeScript + Vite, React Flow pour les
schémas ; livrable « kit de démarrage complet ».

### Dépôt `sentinel-blueprint/`

`corpus/` (docx : 22 Mermaid + configs + générateur ; dump : 22 exports ; archi : content.js, fiches, flux,
agentique, analytique, charte ; graph : schéma + export) et `app/` (explorateur). `corpus/build.sh` enchaîne
dumps → graph → (docs). Les chemins `/tmp/dump` de `map_services.js`, `compute_analytique.js` et
`build_synthese.py` sont devenus relatifs (`corpus/dump`, surcharge `SENTINEL_DUMP`). `CLAUDE.md`,
`AGENTS.md`, `.github/copilot-instructions.md` fixent pour les assistants : source unique, numérotation
CS01–CS10 / 22 workflows / Cnn, aucune donnée inventée, types réels (organisation, données, technique)
vides dans le dépôt et construits au ministère.

### Dump étendu (additif, documents inchangés)

`mermaid2docx.js --dump` exporte désormais `flow` (arêtes étape → étape avec libellé), `branches` par
décision (libellé + étape cible, en plus de `issues`), `desc` par étape et `zonesAt` (zones avec l'étape
d'ancrage). Les 22 documents Word restent byte-identiques hors métadonnées (contrôle `build.sh check`,
écarts : 0). 347 arêtes de flux, 13 boucles au total.

### Blueprint Graph Model V1 (`corpus/graph/schema.md`, `build_graph.js` → `graph.json`)

15 types de nœuds (Capability 10, SubCapability 61, Workflow 22, Phase 93, Step 344, Service 320,
Indicator 111, Guarantee 7, Maillon 10, DashboardFamily 7, Dashboard 23, E2EIndicator 6, AgentTeam 11,
PlatformLayer 11, ArchitecturePoint 22 — 1 058 nœuds) et 22 types d'arêtes (3 612 arêtes), dérivés
mécaniquement des sources. Toute référence textuelle `<workflow> Cnn` (équipes, couches, familles,
tableaux de bord, indicateurs de bout en bout, points) est résolue contre les dumps ; une référence
inconnue fait échouer l'export (0 à ce jour). Cinq types déclarés vides : OrganizationUnit, DataAsset,
LogicalService, Technology, RoadmapItem. Écarts du corpus conservés tels quels dans le graphe : CS09.6
sans workflow, point 11 sans capacité, étapes d'entrée collecte 1 et structuration 1 hors plage.

### Explorateur (`app/`)

Trois vues sur mises en page déterministes calculées en TypeScript pur (`src/graph/layout.ts`, sans
bibliothèque de layout) : carte des capacités (chaîne cœur de mission, CS04/CS05 empilées, bande CS03,
bandes CS09/CS10, flux « produit » libellés), focus capacité (capacité → sous-capacités dans l'ordre de
lecture des flux → workflows → services de la sous-capacité choisie), flux d'un workflow (une ligne par
numéro d'étape, branches côte à côte, boucles pointillées, phases en marge). Panneau de détail générique :
propriétés du corpus + liens typés navigables + points d'architecture ; recherche plein texte. 55
contrôles sans navigateur (`npm test`, tsx) ; `test/preview.ts` produit des aperçus SVG des mises en page.

### Réserve de livraison

Le registre npm n'était pas accessible depuis l'environnement de production du kit : `npm install`,
`vite build` et la capture d'écran de l'application n'ont pas pu être exécutés ici. Vérifié à la place :
typage strict du code de l'application contre des déclarations minimales de React et React Flow, tests de
la couche de données sur le graphe réel, aperçus SVG des trois mises en page. Première action dans VS Code :
`cd app && npm install && npm test && npm run dev`.

## 21 septembre 2026 — Architecture analytique v1.0 · Étape 1 v1.4 · Fiches v1.3

Origine : proposition indépendante de 23 tableaux de bord en 7 familles sur la chaîne « source → qualité
→ structuration → situation → détection → intelligence → décision → exécution → RETEX ». Nouveau document
`SENTINEL_DEFENSE_Capability_Architecture_Architecture_Analytique.docx` (13 pages, `archi/analytique/`) :
`analytique_content.js` (contenu rédigé), `compute_analytique.js` (répartition mécanique des 111
indicateurs par famille et par maillon → `analytique_data.json`), `build_analytique_svg.py` (schéma de la
chaîne de mesure, comptes lus dans le JSON), `build_analytique_docx.js`. 149 références Cnn vérifiées.

### Position retenue

L'architecture analytique est la spécification de **CS10.5** (mesurer la performance) et la mise en forme
des **produits de situation** de CS04–CS06. Distinction structurante : *tableaux de situation* (le monde —
produits des capacités : geospatial C10/C16/C19, recherche C12, alertes C15, execution C21…) contre
*tableaux de pilotage* (la plateforme et l'institution — les indicateurs). La chaîne analytique proposée
est la chaîne CS01 → CS10 lue comme une suite de mesures : dix maillons M1–M9 + MT (CS09, transverse).

### Répartition mécanique des 111 indicateurs (`WF_FAMILLE`, `WF_MAILLON` dans `analytique_content.js`)

Familles : F1 Situation opérationnelle 11 (orientation, alertes) · F2 Analyse et menaces 24 · F3 Mission
et exécution 16 · F4 Données et connaissance 30 · F5 Sécurité et audit 21 · F6 Agents et modèles 5 (ia) ·
F7 Valeur ministérielle 4 (retex). Maillons : M1 15 · M2 4 · M3 16 · M4 10 · M5 11 · M6 9 · M7 4 · M8 12 ·
M9 4 · MT 26.

### Les 23 tableaux rebasés

7 produits déjà décrits par un workflow, 8 avec indicateurs existants, 5 partiels, 2 à créer (prévision
contre réalité, valeur ministérielle), 1 plateforme (analytique des agents). Tableau 18 « attente
humaine » retenu comme le plus stratégique pour l'organisation.

### Six indicateurs de bout en bout — décision d'architecture (portés par CS10.5, hors workflows)

1 Délai événement → décision (M1→M7) · 2 Temps plateforme contre temps d'attente humaine (M1→M8, à
interpréter) · 3 Prévision contre réalité (M5→M9) · 4 Effet attendu contre effet observé d'une décision
(M7→M9) · 5 Sources silencieuses (M1→M5) · 6 Taux de ressaisie manuelle (M1→M3). Assemblés depuis les
horodatages et dossiers des services existants ; leur calcul suppose l'identifiant de mission du point 17.
Ceci ferme la question des « indicateurs d'effet » laissée ouverte le 20 septembre.

### Ensemble de démarrage (six tableaux) et garde-fous (quatre)

Démarrage : situation opérationnelle (4), alertes et menaces (5), exécution des décisions (9), qualité des
données entrantes (2), attente humaine (18), sécurité et accès (19) — chacun rattaché à une décision et à
un rôle ; la valeur ministérielle vient après les lignes de base. Garde-fous : (1) aucun chiffre de valeur
sans ligne de base ; (2) criticité explicable, pas de probabilité non calibrée ; (3) notation des sources
et des unités gouvernée, jamais un classement affiché ; (4) corrélation n'est pas causalité.

### Points 21 et 22 (registre unique, `origine: 'analytique'`)

| N° | Nature | Point |
|---|---|---|
| 21 | À confirmer | Gouvernance de la notation des sources et des unités (CS09.1, CS10.3) |
| 22 | Décision prise | Aucun chiffre de valeur sans ligne de base mesurée (CS10.5) |

Repris en rubrique .9 des fiches : 21 → CS01, CS09, CS10 ; 22 → CS10.

### Non retenu

Les pourcentages illustratifs de la proposition (−78 %, −61 %, +38 %) ; les scores de probabilité de
menace ; les méthodes statistiques (niveau technique) ; le vocabulaire technique hors tableau des 23.

## 20 septembre 2026 (soir) — Modèle d'exploitation agentique v1.0 · Étape 1 v1.3 · Fiches v1.2

Origine : quatre diagrammes d'un « Agentic Operating Model » produit indépendamment sur les 17 workflows
initiaux — organisation des équipes d'agents (2), correspondance capacités-équipes (3), plateforme
cognitive partagée (5), vue de synthèse ministérielle (9). Nouveau document
`SENTINEL_DEFENSE_Capability_Architecture_Modele_Agentique.docx` (11 pages, `archi/agentique/`), généré
par `build_agentique_docx.js` depuis `agentique_content.js` ; vue de synthèse `agentique_synthese.svg/.png`
produite par `build_agentique_svg.py` (mise en page maîtrisée) et rasterisée par `render_png.js`
(Chromium de Playwright, échelle 2).

### Position retenue

Le modèle agentique décrit *comment la plateforme s'organise* pour réaliser les capacités : c'est une
**option de réalisation**, entre les services habilitants (niveau 4) et l'architecture logique. Il reste
subordonné et traçable à CS01–CS10 : le ministère acquiert des capacités, pas un paradigme. Ses principes
(autorité humaine, gouvernance avant mobilisation, preuve avant produit, aucune auto-modification,
plateforme partagée) convergent avec le cadrage.

### Rebasage des dix équipes (tableau 3 du document)

Principe « une équipe responsable par capacité » retenu (le partage se fait dans la plateforme, pas par
des agents en double). Quatre frontières corrigées : orientation (commandement de mission + T1), alertes
(entièrement T5), logistique (T8), diffusion contrôlée (T9). Trois porteurs à ajouter : disponibilité des
moyens (T8), réponse à incident (T9), assistance à la validation (T2). CS09.6 et CS09.7 relèvent de la
plateforme. Vocabulaire : « aide à la décision » (jamais « décision »), « suivi d'exécution ». 203
références Cnn citées, toutes vérifiées contre les dumps (script de contrôle dans la session).

### Plateforme cognitive (tableau 4)

Onze couches confrontées aux 320 services : huit largement couvertes ; manques concentrés sur ce qui est
propre aux agents (identité, autonomie, cycle de vie, communication A2A, ressources) et deux sujets de
sécurité (prévention des fuites, ressources bornées). Ce tableau est la première matière de
l'architecture logique — à dériver des 320 services regroupés par famille.

### Points d'architecture 16 à 20 (registre unique `content.js`, champ `origine: 'agentique'`)

| N° | Nature | Point |
|---|---|---|
| 16 | Manque | Homologation et cycle de vie des agents et des outils — candidat à un 23ᵉ workflow (CS09.5, CS10.4) |
| 17 | À confirmer | Orchestration des missions : contrat de mission, composition des équipes, état de mission — mécanisme transverse, formalité proportionnée au risque |
| 18 | À confirmer | Rôle de responsable IA et autorité d'homologation — acteurs nouveaux |
| 19 | Manque | Prévention des fuites — export, impression, téléchargement (CS09.2, CS09.7) |
| 20 | À confirmer | Maîtrise des ressources de calcul, quotas et coûts par mission (CS09.6, CS10.5) |

Repris automatiquement en rubrique .9 des fiches : 17 → CS01, CS02, CS08 ; 16 à 20 → CS09 ; 16, 18, 20 → CS10.
Le filtre des fiches associe un point à une capacité par la présence de son identifiant ou du nom d'un de
ses workflows (validation, production, diffusion… sont aussi des mots courants) : rédiger les points en
évitant ces mots quand la capacité n'est pas concernée.

### Trame ministérielle (section 6)

Sept diapositives, chacune rattachée à un support existant du corpus ; une seule sans support — la
mission type — qui suppose l'orchestration décrite (point 17). Le « Mission Execution Flow » n'a pas été
produit.

### Non retenu

Noms d'agents en anglais et vocabulaire technique hors du tableau 4 ; correspondance 1:1 capacités-équipes
contestée seulement là où les frontières divergent ; aucune modification des fiches, des flux ni des
workflows au-delà de la rubrique .9.

## 20 septembre 2026 — Étape 1 v1.2 · Fiches v1.1

Origine : revue croisée de la capacité CS01 avec une analyse indépendante produite sur les 17 workflows
initiaux (sans orientation, alertes, geospatial, logistique, incident). Convergence de fond sur le
découpage en sous-capacités ; deux apports retenus, le reste écarté pour ne pas surcharger (inventaires
de fonctionnalités = niveau 4 déjà porté par les 320 services ; 12 indicateurs sans point de mesure ;
cinq axes de valeur opérationnelle ; message stratégique redondant). Les documents de workflow ne sont
pas modifiés.

### 1. Trois points d'architecture ajoutés (Étape 1, section 7, points 13 à 15)

Chacun vérifié dans le corpus avant d'être écrit (`content.js`, `POINTS`) ; repris automatiquement en
rubrique .9 des fiches CS01 et CS09.

| N° | Nature | Point | Ce que le corpus couvre / ne couvre pas |
|---|---|---|---|
| 13 | Manque | Import depuis un support physique contrôlé en environnement isolé | collecte (étape 3) accueille papier, mobile, web, audio, photo, import, systèmes existants ; offline traite le terminal sans réseau. Aucun workflow ne décrit l'entrée depuis une clé, un disque ou un média vers ou depuis un environnement isolé. → CS01.2, CS09.7 |
| 14 | Manque | Effacement sécurisé ou mise hors service à distance d'un terminal compromis ou perdu | incident confine, isole, révoque (étapes 6 à 8) ; offline conserve un cache chiffré sur le terminal. Aucun effacement, révocation de clés locales ou mise hors service à distance. → CS09.4, CS01.3 |
| 15 | À confirmer | Exigences sur les équipements et réseaux hétérogènes du terrain | offline définit un mode dégradé maîtrisé ; aucune exigence sur terminaux durcis ou ordinaires, faible débit, réseaux radio ou satellitaires, terminaux partagés. Conditionne la garantie d'interopérabilité de CS01. |

Vérifié comme déjà couvert, donc non ajouté : authentification locale hors ligne (offline, service
« Protection locale des données ») ; origine complète — auteur, unité, site, mission (collecte, C03) ;
suppression de la ressaisie (collecte, offline, structuration).

### 2. Rubrique .11 « Niveaux de maturité — proposition à calibrer » dans chaque fiche

Échelle commune aux dix capacités, descriptions propres à chacune (`fiches_content.js`, `MATURITE`,
`NIVEAUX`) :

| Niveau | Intitulé | Sens général |
|---|---|---|
| 0 | Fragmenté | Pratiques locales, papier, messagerie, mémoire des personnes |
| 1 | Numérisé | Outils numériques épars, non intégrés |
| 2 | Standardisé | Référentiels, identifiants, circuits et règles définis et partagés |
| 3 | Intégré | La capacité est portée de bout en bout par la plateforme (sous-capacités couvertes) |
| 4 | Automatisé et mesuré | Contrôles, routage, détection automatisés ; indicateurs suivis — **cible décrite par le corpus** (surlignée dans la fiche) |
| 5 | Résilient et souverain | Continuité, gouvernance complète, hébergement souverain, amélioration institutionnalisée — suppose la levée des points ouverts |

Le niveau de départ de l'institution n'est pas établi par le corpus : l'échelle est une proposition,
à calibrer avec elle. Coût : cinq pages au total (fiches : 94 pages contre 89).

### 3. Correction de mise en page dans `charte.js`

`unsplittable(table, width, title)` accepte désormais l'intitulé de rubrique et le place **dans** le
bloc insécable, sans `keepNext`. Un titre `keepNext` posé devant un bloc emboîté faisait basculer tout
le bloc à la page suivante dans LibreOffice, même lorsqu'il tenait (constaté sur les rubriques .3 et .10
de toutes les fiches). Rubriques .3, .10 et .11 concernées.

### Non retenu à ce stade, à garder en vue

- Indicateurs d'effet non rattachés à une étape (par exemple « taux de ressaisie manuelle ») : bien
  fondés, mais contraires à la règle « jamais inventé » — à décider explicitement.
- Registre des objets métier (compte rendu, BRQ, signalement, ordre, accusé, journal…) : couche
  suivante de l'architecture (architecture de l'information), à traiter comme un référentiel transverse
  unique, pas comme des listes par fiche.
- Table des acteurs et responsabilités par capacité : les acteurs du corpus restent « à confirmer »
  (point 11) ; ne pas introduire de rôles non décrits par les workflows.
