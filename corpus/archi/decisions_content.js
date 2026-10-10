'use strict';
/**
 * SENTINEL DEFENSE — Fiches de décision.
 *
 * Cinq points du registre restent ouverts et **ne peuvent pas être fermés par ce dépôt** : le corpus
 * porte lui-même, pour trois d'entre eux, la mention « à instruire avec l'autorité de sécurité » ; le
 * cinquième (alerte réflexe) relève du commandement. Écrire
 * un logigramme à la place de l'autorité compétente exposerait le dossier à être approuvé sans examen, ou
 * jugé hors périmètre.
 *
 * Une fiche n'apporte donc pas de réponse : elle instruit la question. Elle établit ce que le corpus
 * couvre — références `<logigramme> Cnn` vérifiées contre les dumps —, ce qu'il ne couvre pas, qui est
 * compétent, les options ouvertes et leurs conséquences sur la carte des capacités.
 *
 * `eclairage` est le seul endroit où ce dépôt se prononce, et uniquement sur ce que le corpus établit :
 * ce n'est pas une recommandation, c'est un constat opposable.
 */

const DECISIONS = [
  {
    n: 1, point: 8, cs: 'CS09.7',
    titre: "Sécurisation des données, des échanges et des secrets : sous-capacité diffuse, logigramme, ou niveau 4 ?",
    question: "CS09.7 doit-elle rester une sous-capacité diffuse réalisée par des services habilitants dispersés, devenir un logigramme à part entière décrivant le cycle de vie des clés et des secrets, ou être explicitement reportée au niveau 4 (architecture logique) ?",
    couvert: "Le chiffrement est présent à chaque point sensible du corpus : chiffrement local du terminal (offline C04) ; sécurisation de la transmission (collecte C05, C07) ; transmission protégée et suivie vers les destinataires (diffusion C11) ; réplication chiffrée et cloisonnée des sauvegardes (continuite C06) ; compartimentation appliquée à la conservation (memoire C10) ; classification portée à la décision d'accès (acces C05).",
    nonCouvert: "Le cycle de vie des clés et des secrets eux-mêmes : génération, distribution, rotation, séquestre, révocation. Aucun logigramme ne décrit ce qui se passe lorsqu'une clé est compromise, alors qu'un logigramme décrit ce qui se passe lorsqu'un terminal l'est (incident C08, C09).",
    competent: "Autorité de sécurité, pour la doctrine cryptographique et le séquestre ; direction technique, pour la mise en œuvre.",
    options: [
      { titre: "A : Maintenir CS09.7 comme sous-capacité diffuse et traiter au niveau 4",
        consequences: "Aucune modification de la carte. La souveraineté cryptographique reste visible au niveau 2 mais n'est portée par aucun processus : la question de la compromission d'une clé reste sans réponse dans le corpus." },
      { titre: "B : Écrire un logigramme « gestion des clés et des secrets »",
        consequences: "Un logigramme supplémentaire rattaché à CS09.7, couvrant génération, distribution, rotation, révocation et compromission. Rend le corpus complet sur la sécurité de l'information, mais engage le dépôt sur une doctrine cryptographique qui appartient à l'autorité de sécurité." },
      { titre: "C : Rattacher la continuité des secrets à CS09.6 et reporter le reste au niveau 4",
        consequences: "La conservation et la reprise des secrets rejoignent le logigramme continuite ; leur cycle de vie courant reste au niveau technique. Solution économique, au prix d'une sous-capacité CS09.7 réduite à une exigence." },
    ],
    eclairage: "Le corpus établit un déséquilibre : la compromission d'un terminal déclenche un processus complet (incident, dix-neuf étapes), la compromission d'une clé n'en déclenche aucun. Ce déséquilibre ressort du corpus lui-même.",
    effets: "Options B et C : modification du libellé de CS09.7 et, pour B, ajout d'un logigramme, donc révision de la matrice de traçabilité et des fiches CS09.",
  },
  {
    n: 2, point: 13, cs: 'CS01.2',
    titre: "Import et export par support physique contrôlé : processus du corpus ou procédure hors plateforme ?",
    question: "L'entrée et la sortie d'informations par support physique, vers ou depuis un environnement isolé, doivent-elles être décrites comme un processus de la plateforme, ou restent-elles une procédure de sécurité dont la plateforme n'enregistre que le résultat ?",
    couvert: "La collecte accueille rapport papier, saisie mobile ou web, audio, photo, import de document et systèmes existants (collecte, étape 3) ; le mode déconnecté traite le terminal privé de réseau, avec cache chiffré et synchronisation différée (offline C01, C04, C10) ; l'identification et l'horodatage sont posés dès la source (collecte C03).",
    nonCouvert: "Le contrôle du support lui-même, le contrôle du contenu avant intégration, la chaîne de garde, la journalisation de l'entrée ou de la sortie physique, et le sens sortant : extraire une information de la plateforme vers un support.",
    competent: "Autorité de sécurité, pour les conditions d'emploi d'un support amovible ; commandement, pour la nécessité opérationnelle en environnement isolé.",
    options: [
      { titre: "A : Procédure hors plateforme ; la plateforme n'enregistre que le résultat",
        consequences: "Le corpus reste inchangé ; l'information entrée par support est traitée comme une information collectée ordinaire. L'origine physique n'est pas tracée : la reconstitution d'un périmètre exposé (incident C10) ignorera ce canal." },
      { titre: "B : Logigramme dédié « import et export par support contrôlé »",
        consequences: "Contrôle du support, du contenu, chaîne de garde et journalisation décrits de bout en bout, dans les deux sens. Rattachement à CS01.2 et CS09.7. Coût : un logigramme de plus et une procédure à faire homologuer." },
      { titre: "C : Étendre le logigramme collecte d'une branche d'entrée par support",
        consequences: "Solution la plus légère : une branche de l'étape 3 avec ses contrôles propres. Traite l'entrée, laisse le sens sortant non couvert : or c'est le sens sortant qui porte le risque de fuite." },
    ],
    eclairage: "Le corpus traite le bord de réseau (offline) mais pas la rupture physique. Tant que l'origine d'une information entrée par support n'est pas journalisée, l'étape 8 du traitement d'incident (« quelles informations ont été exposées, à qui et pendant combien de temps ») ne peut pas répondre pour ce canal.",
    effets: "Options B et C : révision de CS01.2 et de la matrice ; option B : un logigramme supplémentaire et un rattachement dual CS01.2 / CS09.7.",
  },
  {
    n: 3, point: 14, cs: 'CS09.4',
    titre: "Terminal perdu, volé ou capturé : effacement à distance, expiration du cache, ou chiffrement seul ?",
    question: "La plateforme doit-elle pouvoir neutraliser à distance un terminal qui ne reviendra pas : et si oui, sous quelle autorité, sachant qu'un terminal neutralisé est aussi un terminal perdu pour l'unité qui l'emploie ?",
    couvert: "Le traitement d'incident confine, isole et révoque les accès (incident C08, C09) et reconstitue le périmètre exposé (incident C10) ; le cycle de vie des habilitations retire effectivement les droits, invalide les sessions et purge les caches hors ligne **à la reconnexion** (habilitations C20), puis vérifie l'absence d'accès résiduel (habilitations C21) ; le mode déconnecté conserve un cache chiffré sur le terminal (offline C04).",
    nonCouvert: "Toute action sur un terminal qui ne se reconnecte pas : effacement à distance, révocation des clés locales, mise hors service matérielle. Le corpus ne décrit aucun effet sans retour du terminal.",
    competent: "Autorité de sécurité, pour la décision de neutralisation ; commandement, pour l'effet opérationnel : priver une unité isolée de son terminal relève d'une décision tactique autant que technique.",
    options: [
      { titre: "A : Chiffrement seul : on ne neutralise pas, on compte sur la protection locale",
        consequences: "État actuel. La confidentialité repose entièrement sur offline C04 et sur la solidité de l'authentification locale. Aucun délai n'est opposable : un terminal capturé reste indéfiniment porteur de son cache." },
      { titre: "B : Effacement à distance déclenché par le traitement d'incident",
        consequences: "Rattachement à CS09.4, en prolongement d'incident C08. N'a d'effet que si le terminal se reconnecte : c'est-à-dire précisément dans le cas le moins préoccupant." },
      { titre: "C : Expiration automatique du cache sans reconnexion",
        consequences: "Le cache devient illisible passé un délai sans synchronisation, sans qu'aucun ordre n'ait à parvenir au terminal. Seule option qui agisse sans réseau. Tension directe avec CS01.3 : une unité isolée durablement perdrait son cache opérationnel, le délai est un arbitrage entre confidentialité et continuité." },
    ],
    eclairage: "Le corpus protège aujourd'hui un terminal perdu **par le chiffrement**, pas par l'effacement. Toute option fondée sur un ordre transmis (B) suppose le réseau, que l'hypothèse du terminal capturé exclut : seule l'option C produit un effet dans le cas qui motive la question.",
    effets: "Option C : révision conjointe de CS09.4 et de CS01.3, et ajout d'un délai d'expiration, valeur relevant de la doctrine, non du corpus.",
  },
  {
    n: 4, point: 19, cs: 'CS09.2',
    titre: "Prévention des fuites : tracer, empêcher ou marquer ce que le destinataire légitime fait de l'information ?",
    question: "La diffusion contrôlée doit-elle s'étendre à l'usage que le destinataire fait de l'information après réception (export, impression, téléchargement, copie hors de la plateforme) et jusqu'où, sans rendre la plateforme inutilisable en opération ?",
    couvert: "La diffusion maîtrise ce qui est transmis, à qui et sous quelle forme : version adaptée par destinataire et expurgation (diffusion C08), transmission protégée et suivie (diffusion C11), supervision de la diffusion (diffusion C14), révocation et rappel contrôlés (diffusion C17). L'audit conserve la chaîne de responsabilité (audit C01, C09) et le traitement d'incident reconstitue le périmètre exposé **y compris les exports, impressions et téléchargements** (incident C10).",
    nonCouvert: "Tout ce qui relève de l'empêchement : interdiction d'export selon la classification, détection de données sensibles dans les sorties, marquage des documents sortis, contrôle de la copie vers un poste ou un support non géré.",
    competent: "Autorité de sécurité, pour le niveau de contrainte ; commandement, pour l'arbitrage entre contrôle et opérabilité.",
    options: [
      { titre: "A : Tracer sans empêcher",
        consequences: "État actuel. Une fuite est constatable a posteriori (incident C10) mais rien ne l'empêche. Cohérent avec le reste du corpus, qui privilégie la preuve à la contrainte." },
      { titre: "B : Empêcher techniquement selon la classification",
        consequences: "Export, impression et téléchargement bloqués au-delà d'un niveau. Tension directe avec CS01.3 et le mode déconnecté, qui reposent sur des copies locales, et avec la diffusion vers des destinataires hors plateforme (diffusion C08)." },
      { titre: "C : Marquer pour dissuader et attribuer",
        consequences: "Chaque sortie porte une marque permettant de rattacher un document retrouvé à son destinataire et à sa date. N'empêche pas la fuite, la rend attribuable. Compatible avec le mode déconnecté et avec la diffusion différenciée." },
    ],
    eclairage: "Le corpus sait déjà **constater** une fuite après coup (incident C10 énumère explicitement exports, impressions et téléchargements dans le périmètre exposé) mais aucun service ne l'empêche. L'option B entre en contradiction avec deux capacités existantes ; l'option C n'en contredit aucune.",
    effets: "Options B et C : extension de CS09.2 et révision du logigramme diffusion ; option B : réexamen de la compatibilité avec CS01.3 (mode déconnecté).",
  },
  {
    n: 5, point: 24, cs: 'CS05.5',
    titre: "Alerte réflexe : qui fixe le seuil du danger immédiat, le délai du compte rendu et l'autorité à prévenir ?",
    question: "Lorsqu'une unité constate un incident, qu'est-ce qui constitue un danger immédiat justifiant de prévenir le commandement avant toute qualification, dans quel délai le compte rendu doit-il partir, et quelle autorité de permanence le reçoit en premier ?",
    couvert: "Le circuit de l'information est décrit de bout en bout : contrôle de l'urgence et compte rendu immédiat par l'unité (collecte, étape 5 ; collecte C04) ; décision de danger immédiat et notification du commandement sans attendre la qualification, avec message minimal, accusé de réception et trace de qui a été informé (alertes, étapes 2 et 3A ; alertes C22) ; poursuite de la qualification, de la gravité et de la confiance en parallèle (alertes C02) ; entrée en aide à la décision (decision C01) ; besoin de renseignement urgent sans mise en concurrence (orientation C23) ; mesure du délai entre le signal et la notification réflexe (indicateur de la gestion des alertes).",
    nonCouvert: "Les critères du danger immédiat, le délai maximal du compte rendu, la désignation de l'autorité de permanence et l'ordre des personnes à prévenir, la conduite à tenir par l'unité sur place, et les règles qui encadrent la réaction elle-même.",
    competent: "Commandement, pour la définition du danger immédiat, de l'autorité de permanence et de la chaîne à prévenir ; autorité de sécurité, pour la diffusion d'un compte rendu qui n'a pas encore été qualifié.",
    options: [
      { titre: "A : Critères et délais fixés par la doctrine, appliqués par la plateforme",
        consequences: "La décision de danger immédiat (alertes, étape 2) s'appuie sur une liste fixée par l'institution et paramétrée dans l'alerte réflexe (alertes C22). Réaction homogène d'une unité à l'autre ; la liste doit être tenue à jour et couvrir les cas imprévus." },
      { titre: "B : Critères indicatifs proposés par la plateforme, l'appréciation reste à l'unité",
        consequences: "La plateforme signale les situations qui ressemblent à un danger immédiat ; l'unité ou la permanence décide. Plus souple, au prix d'une réaction qui dépend de l'appréciation de chacun." },
      { titre: "C : Appréciation entièrement laissée à l'unité qui constate",
        consequences: "Aucun paramétrage : la décision 2 est humaine de bout en bout. Le circuit reste décrit, mais ni le délai ni l'homogénéité de la réaction ne peuvent être mesurés contre une règle." },
    ],
    eclairage: "Le corpus établit que la voie réflexe ne retarde rien : la notification de l'étape 3A précède la qualification, qui se poursuit. Il établit aussi qu'un compte rendu non qualifié circule alors avant tout contrôle de confiance : le risque de fausse alerte est accepté au profit du délai, et la mesure des faux positifs (alertes, étape 10C) s'applique aussi à cette voie.",
    effets: "Aucune option ne modifie la carte des capacités. Les options A et B demandent de paramétrer l'alerte réflexe (alertes C22) ; l'option C laisse la décision 2 entièrement humaine.",
  },
];

module.exports = { DECISIONS };
