export const sections = [
  "histoire",
  "reseau",
  "studio",
  "pc",
  "ia",
  "boutique",
];
export const names = [
  "Générations|Timeline",
  "HOME.BZH",
  "Studio RSV",
  "Montage PC|PC build",
  "Kermaria AI",
  "Boutique|Shop",
];
export function catalog(data, choice) {
  const { counts, dates, eras } = data;
  const total = counts.reduce((sum, n) => sum + n, 0);
  const timeline = [
    "Premier domaine|First domain",
    "Nouvel annuaire|New directory",
    "Le NAS|The NAS",
    "L’OptiPlex|The OptiPlex",
    "Le relais|Handover",
    "Deux hôtes|Two hosts",
    "Trois hôtes|Three hosts",
  ];
  const intro = [
    "Lenovo IdeaPad Z500",
    "Active Directory",
    "Synology DS220j",
    "Dell OptiPlex 5070",
    "HOME.BZH",
    "ASUS FX753VD",
    "PowerEdge R740xd",
  ];
  const ranks = ["G1", "G2", "G3", "G4", "G5", "G6.0", "G6.1"];
  const ai = [
    [
      [
        "Question",
        "Combien de VM en production ?|How many production VMs?",
        "Je limite le décompte aux serveurs de production du relevé. La démonstration utilise une copie statique de ces chiffres.|I count only the production servers in the snapshot. This demo uses a static copy of the figures.",
      ],
      [
        "Périmètre|Scope",
        "Définir la règle|Set the rule",
        "Je mets de côté les postes virtuels, les clones et les machines de développement, de test et de laboratoire.|I exclude virtual desktops, clones, development, test and lab machines.",
      ],
      [
        "NetBox",
        "L’inventaire|Inventory",
        "Le catalogue aide à retrouver les machines connues. Il ne suffit pas à lui seul pour décider lesquelles sont en production.|The inventory identifies known machines. It cannot determine production status on its own.",
      ],
      [
        "Hyper-V",
        "Trois hôtes|Three hosts",
        counts.join(" + ") +
          " VM de production. La ventilation provient du relevé des hôtes.|" +
          counts.join(" + ") +
          " production VMs, as counted on the hosts.",
      ],
      [
        "Zabbix",
        "Une autre mesure|A different measure",
        "Un équipement supervisé peut être physique. Additionner les objets suivis aux serveurs virtuels fausserait le total.|A monitored asset can be physical. Adding monitored objects to virtual servers would skew the count.",
      ],
      [
        "Réponse|Answer",
        total + " VM de production|" + total + " production VMs",
        "Résultat du relevé du " +
          dates.split("|")[0] +
          ". Aucun serveur n’a été interrogé depuis cette page.|Snapshot from " +
          (dates.split("|")[1] || dates) +
          ". This page did not query a live server.",
      ],
    ],
    [
      [
        "Question",
        "Puis-je restaurer un fichier ?|Can I recover a file?",
        "Dans cet exemple fictif, un rapport annonce une sauvegarde réussie. Que peut-on affirmer ?|In this fictional example, a backup job is reported as successful. What does that establish?",
      ],
      [
        "Périmètre|Scope",
        "Identifier la version|Identify the version",
        "Je précise le fichier demandé et la période recherchée avant de choisir la source à consulter.|I specify the file and requested date before selecting the evidence.",
      ],
      [
        "Tâche|Job",
        "Lire le statut|Read the status",
        "Le travail s’est terminé sans erreur. Il reste à vérifier que le dossier concerné faisait partie de la sélection.|The job finished successfully. We still need to check that the folder was included.",
      ],
      [
        "Point",
        "Retrouver la copie|Find the copy",
        "Le catalogue fictif contient un point de restauration à la date voulue pour le volume concerné.|The simulated catalogue shows a restore point on the requested date for the selected volume.",
      ],
      [
        "Essai|Test",
        "Chercher un essai|Look for a test",
        "Aucun compte rendu de restitution du fichier n’est disponible dans cet exemple.|This example contains no report of a successful file recovery.",
      ],
      [
        "Réponse|Answer",
        "Récupération à confirmer|Recovery unconfirmed",
        "La copie est référencée. Il faudrait restaurer le fichier et en vérifier le contenu pour conclure.|The copy is listed. Restoring and checking the file would settle the question.",
      ],
    ],
    [
      [
        "Question",
        "L’accès a-t-il été retiré ?|Was access removed?",
        "Le scénario porte sur deux utilisateurs fictifs et une seule ressource partagée.|This scenario covers two fictitious users and one shared resource.",
      ],
      [
        "Périmètre|Scope",
        "Définir le résultat|Define success",
        "A doit perdre son accès. B doit pouvoir continuer à travailler.|A should lose access. B should still be able to work.",
      ],
      [
        "Compte|Account",
        "Vérifier l’identité|Check identity",
        "L’application doit reconnaître le bon utilisateur pendant chaque essai.|The application must identify the correct user during both checks.",
      ],
      [
        "Groupe|Group",
        "Relever la modification|Check the change",
        "A ne figure plus dans le groupe. Il pourrait toutefois conserver une autre autorisation.|A has left the group but could still hold a different permission.",
      ],
      [
        "Test",
        "Comparer les accès|Compare access",
        "Dans cet exemple, une nouvelle session de A échoue sur cette ressource et celle de B réussit.|In this simulation a new session for A cannot open this resource. A new session for B can.",
      ],
      [
        "Réponse|Answer",
        "Deux résultats distincts|Two distinct outcomes",
        "La différence attendue est observée pour cette ressource. Les autres accès ne sont pas couverts par ce test.|The expected difference is observed for this resource. The test does not cover other permissions.",
      ],
    ],
  ];
  return [
    timeline.map((label, i) => [
      ranks[i],
      intro[i],
      eras[i]?.[1] || label,
      eras[i]?.[0] || ranks[i],
    ]),
    [
      [
        "Ensemble|Overview",
        "Du réseau aux services|From network to services",
        "Voici comment j’organise mon laboratoire, de l’accès Internet aux sauvegardes. Le schéma simplifie les connexions réelles.|Explore my lab from internet access to backups. This diagram simplifies the real connections.",
      ],
      [
        "Fibre|Fibre",
        "L’arrivée Internet|Internet access",
        "La liaison fixe rejoint la passerelle. Les impulsions bleues illustrent le chemin vers le réseau local.|The fixed line reaches the gateway. Blue pulses illustrate the route into the local network.",
      ],
      [
        "UniFi",
        "Distribuer les flux|Distributing traffic",
        "Deux commutateurs et deux points d’accès desservent les équipements filaires et Wi-Fi. Les flux sont illustratifs.|Two switches and two access points serve wired and wireless devices. The traffic is illustrative.",
      ],
      [
        "Hyper-V",
        total + " VM sur trois hôtes|" + total + " VMs across three hosts",
        counts[0] +
          " sur le PowerEdge, " +
          counts[1] +
          " sur l’OptiPlex et " +
          counts[2] +
          " sur l’ASUS. Une tuile représente un serveur virtuel de production.|" +
          counts[0] +
          " on the PowerEdge, " +
          counts[1] +
          " on the OptiPlex and " +
          counts[2] +
          " on the ASUS. Each tile represents a production server.",
      ],
      [
        "NAS",
        "Le stockage partagé|Shared storage",
        "Le Synology contient deux disques de 4 To sans RAID. Sa capacité brute de 8 To est distincte du stockage du PowerEdge.|The Synology has two 4 TB drives without RAID. Its 8 TB raw capacity is separate from the PowerEdge storage.",
      ],
      [
        "Copies|Copies",
        "Au-delà du RAID|Beyond RAID",
        "Le volume local et les copies externes peuvent contenir plusieurs versions des mêmes données. Je distingue capacité et données protégées.|The local volume and external copies can contain several versions of the same data. Storage capacity and protected data are separate measures.",
      ],
      [
        "Suivi|Monitoring",
        "Observer les services|Observing services",
        "La supervision m’aide à repérer une anomalie. La présence d’une machine dans un inventaire ne prouve pas qu’elle répond.|Monitoring helps me spot anomalies. An inventory entry alone does not mean a machine is responding.",
      ],
      [
        "Secours|Backup",
        "Quand la fibre s’arrête|When fibre goes down",
        "La liaison 5G offre un autre chemin vers Internet. Cette simulation ne mesure ni le délai de bascule ni la disponibilité annuelle.|The 5G connection provides another way to reach the internet. This simulation measures neither failover time nor annual uptime.",
      ],
      [
        "Bilan|Recap",
        "Un même laboratoire|One lab",
        "Les liaisons, le stockage et les services ont chacun leur rôle. La visite du R740xd détaille ensuite le matériel du serveur principal.|Network links, storage and services each have a role. The R740xd tour takes a closer look inside the main server.",
      ],
    ],
    [
      [
        "Ensemble|Overview",
        "Le studio en coupe|Inside the studio",
        "J’ai proposé de séparer la production et l’antenne. Cette maquette représente les usages, sans reproduire le plan du bâtiment.|I proposed separate editing and broadcast areas. This model illustrates their roles without reproducing the building layout.",
      ],
      [
        "Production",
        "Préparer les émissions|Preparing shows",
        "Cinq postes sont envisagés pour préparer et monter les contenus. Les pièces des PC Intel sont achetées et attendent le montage.|Five workstations are proposed for preparation and editing. The Intel PC parts have been purchased and await assembly.",
      ],
      [
        "Cabine|Booth",
        "Enregistrer une voix|Recording a voice",
        "Un poste dédié accompagne le microphone dans la cabine. La préparation du son peut ainsi se faire à part.|A dedicated workstation joins the microphone in the booth so audio can be prepared separately.",
      ],
      [
        "Régie|Control room",
        "Piloter le direct|Running a live show",
        "La console et les écrans illustrent le travail de la régie. Les postes de diffusion principaux restent physiques dans mon étude.|The console and screens illustrate broadcast control. My proposal keeps the main playout computers on physical hardware.",
      ],
      [
        "Plateau|On air",
        "Autour de la table|Around the table",
        "Les micros et les places des intervenants donnent une idée de l’usage du plateau. L’implantation définitive reste à valider.|The microphones and guest seats suggest how the set could be used. The final layout is still open.",
      ],
      [
        "Réseau|Network",
        "Deux zones à relier|Linking two areas",
        "Chaque zone aurait sa propre liaison vers le cœur. Les anneaux symbolisent le Wi-Fi et ne représentent pas une couverture mesurée.|Each zone would have its own uplink to the core. Rings symbolise Wi-Fi, not measured coverage.",
      ],
      [
        "Signal",
        "De la voix à l’antenne|From voice to broadcast",
        "Le trait orange illustre le parcours d’un enregistrement de la cabine à la régie. Le réseau reste à l’étude.|The orange trail illustrates how a recording could reach the control room from the booth. The network remains a proposal.",
      ],
    ],
    [
      [
        "Boîtier|Case",
        "Antec AX65",
        "Les composants ont été achetés. Voici une illustration du montage à venir, avec trois ventilateurs en façade et un à l’arrière.|The parts have been purchased. This preview of the intended assembly shows three front fans and one at the rear.",
      ],
      [
        "Carte mère|Board",
        choice ? "ASUS B550M · AM4" : "Gigabyte B760M · LGA1700",
        choice
          ? "La proposition AMD s’appuie sur une carte B550M compatible DDR4.|The AMD option uses a DDR4 B550M motherboard."
          : "La solution retenue utilise une B760M DS3H AX DDR4. Les deux propositions prévoient un port Ethernet 2,5 Gb/s.|The selected board is a B760M DS3H AX DDR4. Both options specify 2.5 Gbps Ethernet.",
      ],
      [
        "CPU",
        choice ? "Ryzen 7 5700X" : "Core i5-14400",
        choice
          ? "L’alternative AMD dépend de la carte graphique dédiée pour l’affichage.|The AMD alternative relies on the dedicated graphics card for display output."
          : "Le circuit graphique Intel UHD 730 offre une possibilité d’affichage de secours. Elle restera à tester après montage.|Intel UHD 730 graphics provide a possible backup display path, to be checked after assembly.",
      ],
      [
        "Mémoire|RAM",
        "2 × 16 Go DDR4|2 × 16 GB DDR4",
        "Les deux configurations partagent les mêmes 32 Go de mémoire pour le montage et les applications du studio.|Both proposals share 32 GB of memory for editing and studio software.",
      ],
      [
        "SSD",
        "512 Go NVMe|512 GB NVMe",
        "Le stockage local prévu pour les logiciels et le travail en cours est un SSD Lexar ARES.|A Lexar ARES SSD provides local storage for software and work in progress.",
      ],
      [
        "Ventirad|Cooler",
        "Refroidir le processeur|Cooling the CPU",
        "Le ventirad tour de 120 mm est commun aux deux offres. Le niveau sonore du poste complet devra être vérifié au studio.|The same 120 mm tower cooler is specified for both builds. Noise from the complete system still needs checking in the studio.",
      ],
      [
        "Alimentation|Power",
        "650 W",
        "Cette valeur décrit la puissance nominale de l’alimentation MSI. Elle ne mesure pas la consommation du PC.|This is the MSI power supply rating. It does not measure actual PC consumption.",
      ],
      [
        "GPU",
        "GeForce RTX 5050",
        "La carte graphique de 8 Go est commune aux deux variantes. L’encodage vidéo fera partie des essais à réaliser.|Both builds include this 8 GB graphics card. Video encoding will be part of the planned tests.",
      ],
      [
        "Câbles|Cables",
        "Les raccordements|Connections",
        "Les faisceaux illustrent le passage des câbles dans le châssis. Le tracé est schématique.|The cable bundles illustrate routing inside the chassis. Their positions are schematic.",
      ],
      [
        "Ensemble|Overview",
        choice
          ? "L’alternative AMD|AMD alternative"
          : "Le poste retenu|The chosen workstation",
        choice
          ? "Cette configuration a servi à la comparaison. L’achat concerne la version Intel.|This configuration was considered for comparison. The Intel build was purchased."
          : "Le rendu illustre le résultat visé. Le montage, les tests audio et vidéo et la recette du poste restent à effectuer.|This rendering shows the target build. Assembly, audio and video tests and acceptance are still pending.",
      ],
    ],
    ai[choice] || ai[0],
    [
      [
        "Ouverture|Opening",
        "Dans les coulisses d’une boutique|Behind the shop counter",
        "Chez __STORE__, je gère les postes de quatre boutiques intégrées et j’accompagne un franchisé. Cette boutique fictive montre ce que je vérifie à l’ouverture.|I manage workstations at four __STORE__ stores and support a franchisee. This fictional store shows what I check at opening time.",
      ],
      [
        "Identité|Identity",
        "Un vendeur, un compte|One account per person",
        "Un vendeur change de magasin. Son identité reste la même. Je vérifie son rôle et la boutique autorisée avant de lui ouvrir les applications.|A sales assistant moves to another store. Their identity stays the same. I check their role and assigned store before granting application access.",
      ],
      [
        "Bureau|Desktop",
        "Trois rôles distincts|Three separate roles",
        "L’hôte exécute la session. Le profil conserve les réglages du vendeur et ses dossiers contiennent ses documents. Cette séparation permet de remplacer l’hôte.|The host runs the session. A profile stores the user’s preferences and folders hold their documents. Separating them makes the host replaceable.",
      ],
      [
        "Caisse|Till",
        "Ouvrir la bonne caisse|Opening the right till",
        "J’accompagne le vendeur jusqu’à l’ouverture de KerAwen et je vérifie avec lui la caisse affichée. L’écran et le ticket sont simulés, sans transaction réelle.|I guide the operator through opening KerAwen and check the till with them. The screen and receipt are simulated. No live transaction takes place.",
      ],
      [
        "Incident|Outage",
        "Le bureau ne répond plus|The desktop is down",
        "Si le service de caisse reste joignable, le poste équipé peut lancer KerAwen localement. J’ai testé ce parcours en machine virtuelle et sur PC. Le déploiement est progressif.|If the till service remains reachable, an equipped PC can launch KerAwen locally. I tested this on a virtual machine and a physical PC. Rollout is gradual.",
      ],
      [
        "Reprise|Recovery",
        "Retrouver sa session|Back to work",
        "J’ai vérifié le retour du mode local au bureau distant. Ici, le remplacement de l’hôte est illustré. Une reconstruction complète avec restauration des données reste à tester.|I checked the switch from local mode back to the remote desktop. Host replacement is illustrated here. A full rebuild with data recovery still needs testing.",
      ],
    ].map((row) =>
      row.map((label) =>
        label.replace("__STORE__", data.brand || "la boutique"),
      ),
    ),
  ];
}
