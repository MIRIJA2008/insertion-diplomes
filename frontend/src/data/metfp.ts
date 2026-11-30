export type NiveauCode = "BAC_TECHNO" | "BAC_PRO" | "BEP" | "CAP" | "CFA" | "CAPS";

export interface Specialite {
  id: string;
  niveau: NiveauCode;
  secteur?: string;
  nom: string;
  sigle?: string;
  reforme?: string;
  etablissement?: string;
}

export const NIVEAUX: { code: NiveauCode; court: string; nom: string }[] = [
  { code: "BAC_TECHNO", court: "Bac techno", nom: "Baccalauréat technologique" },
  { code: "BAC_PRO", court: "Bac pro", nom: "Baccalauréat professionnel" },
  { code: "BEP", court: "BEP", nom: "Brevet d’études professionnelles" },
  { code: "CAP", court: "CAP", nom: "Certificat d’aptitude professionnelle" },
  { code: "CFA", court: "CFA", nom: "Certificat de fin d’apprentissage" },
  { code: "CAPS", court: "CAPS", nom: "Certificat d’aptitude professionnelle spécialisée" },
];

let compteur = 0;
function ligne(niveau: NiveauCode, secteur: string | undefined, nom: string, sigle?: string, reforme?: string, etablissement?: string): Specialite {
  compteur += 1;
  return { id: `${niveau}-${compteur}`, niveau, secteur, nom, sigle, reforme, etablissement };
}
const metiers = (niveau: NiveauCode, secteur: string, ...noms: string[]) => noms.map((nom) => ligne(niveau, secteur, nom));
const parEtab = (niveau: NiveauCode, etablissement: string, ...noms: string[]) =>
  noms.map((nom) => ligne(niveau, undefined, nom, undefined, undefined, etablissement));

const REFORME_STA = "Science et technologie de l’agronomie (STA) : agroalimentaire, économie bleue, agribusiness, plus de polyvalence";
const REFORME_THR = "Tourisme – Hôtellerie et Restauration (THR)";
const REFORME_TAC =
  "Technique administrative et communication (TAC) : renforcement des langues étrangères (français, anglais et 3es langues selon les besoins de la région), secrétariat moderne, communication plus professionnelle (art oratoire et écrit)";
const ATELIER = "Menuisier « Atelier et Pose »";

export const SPECIALITES: Specialite[] = [
  // Baccalauréat technologique
  ligne("BAC_TECHNO", "Technologique", "Technologie Génie Industriel", "TGI", "Science et technologie de l’industrie (STI) : renforcement de la technologie moderne"),
  ligne("BAC_TECHNO", "Technologique", "Technologie Génie Civil", "TGC"),
  ligne("BAC_TECHNO", "Technologique", "Technologie Tertiaire", "TTR"),

  // Baccalauréat professionnel
  ligne("BAC_PRO", "Industriel", "Technicien productique en fabrication mécanique", "TPFM"),
  ligne("BAC_PRO", "Industriel", "Technicien maintenance automobile", "TMA"),
  ligne("BAC_PRO", "Industriel", "Technicien en électrotechnique", "TMEL", "+ énergie renouvelable"),
  ligne("BAC_PRO", "Industriel", "Électronicien", "EN"),
  ligne("BAC_PRO", "Industriel", "Technicien en métaux en feuilles", "TMF"),
  ligne("BAC_PRO", "Industriel", "Technicien en ouvrages métalliques", "TOM", "+ menuiserie en aluminium"),
  ligne("BAC_PRO", "Industriel", "Mécanicien d’engins et matériels agricoles", "MEMA", "Mécanique auto et engin (MAE)"),
  ligne("BAC_PRO", "Industriel", "Technicien frigoriste froid industriel", "TFFI", "+ énergie renouvelable"),
  ligne("BAC_PRO", "Industriel", "Technicien en art et métier bois", "TAMB", "+ valorisation et gestion des ressources naturelles"),
  ligne("BAC_PRO", "Industriel", "Technicien en construction navale bois", "TCNB", "Technicien en construction navale"),
  ligne("BAC_PRO", "Génie civil", "Chef de chantier bâtiment et travaux publics", "CCBTP"),
  ligne("BAC_PRO", "Génie civil", "Chef calculateur bâtiment et travaux publics", "PCBTP", "+ Dessin assisté par ordinateur (DAO)"),
  ligne("BAC_PRO", "Tertiaire", "Comptable gestion", "CG", "Gestion et finance (GF)"),
  ligne("BAC_PRO", "Tertiaire", "Secrétaire secrétariat", "SS", REFORME_TAC),
  ligne("BAC_PRO", "Tertiaire", "Agent commercial technique commerciale", "ACTC"),
  ligne("BAC_PRO", "Agricole", "Technicien d’agriculture", "TAG", REFORME_STA),
  ligne("BAC_PRO", "Agricole", "Technicien d’élevage", "TEV", REFORME_STA),
  ligne("BAC_PRO", "Tourisme, hôtellerie, restauration", "Cuisine pâtissier", "CPA", REFORME_THR),
  ligne("BAC_PRO", "Tourisme, hôtellerie, restauration", "Serveur qualifié", "SEQ", REFORME_THR),
  ligne("BAC_PRO", "Nouvelles filières", "THA (nouvelle filière)", "THA", "Science et technologie du design"),
  ligne("BAC_PRO", "Nouvelles filières", "TIC (nouvelle filière)", "TIC", "Informatique et digitalisation"),

  // Brevet d’études professionnelles
  ...metiers("BEP", "Agronomie", "Technicien d’agriculture", "Technicien d’élevage"),
  ...metiers("BEP", "Art et technique", "Céramiste"),
  ...metiers("BEP", "Génie civil", "Chef d’équipe de chantier", "Dessinateur métreur"),
  ...metiers("BEP", "Habillement", "Confection", "Couturier", "Tailleur"),
  ...metiers(
    "BEP", "Industriel",
    "Ameublement bois", "Charpenterie navale bois / PRVT", "Construction navale bois", "Menuiserie bois",
    "Technicien en audio-visuel", "Technicien en télécommunication", "Électrotechnicien industriel", "Fraiseur", "Tourneur",
    "Agent de maintenance en froid", "Imprimeur / Compositeur", "Installation sanitaire et thermique", "Maintenancier d’automobile",
    "Maintenancier d’engins et mécanismes agricoles", "Métaux en feuilles", "Ouvrages métalliques"
  ),
  ...metiers("BEP", "Tertiaire", "Secrétaire", "Comptable", "Agent commercial"),
  ...metiers("BEP", "Tourisme", "Chef de partie", "Cuisine / Pâtisserie", "Restaurant bar"),

  // Certificat d’aptitude professionnelle
  ...metiers("CAP", "Agricole", "Agent d’agriculture", "Agent d’élevage", "Horticulture", "Jardinier-paysagiste", "Pépiniériste"),
  ...metiers("CAP", "Génie civil", "Commis de chantier", "Commis métreur"),
  ...metiers("CAP", "Habillement", "Coupe – Couture – Broderie"),
  ...metiers("CAP", "Industriel", "Ameublement bois", "Construction navale bois", "Menuisier", "Électrotechnicien de bâtiment", "Tôlier"),
  ...metiers("CAP", "Tertiaire", "Employé de bureau"),
  ...metiers("CAP", "Tourisme", "Restauration"),

  // Certificat de fin d’apprentissage (par établissement)
  ...parEtab("CFA", "CFP Ambilobe", "Maçon", "Montage broderie", ATELIER, "Forgeron"),
  ...parEtab("CFA", "CFP Ambatofinandrahana", "Maçon", ATELIER),
  ...parEtab("CFA", "CFP Mahafasa", "Maçon", ATELIER),
  ...parEtab("CFA", "CFP Mahajanga", ATELIER),
  ...parEtab("CFA", "CFP Antanambao Manampotsy", "Maçon", ATELIER),
  ...parEtab("CFA", "CFP Foulpointe", ATELIER),
  ...parEtab("CFA", "CFP Marolambo", "Maçon", ATELIER),
  ...parEtab("CFA", "CFP Befandriana-Sud", "Maçon", ATELIER),
  ...parEtab("CFA", "CFP Ejeda", "Maçon", ATELIER, "Forgeron"),
  ...parEtab("CFA", "CFP Milenake", "Maçon", ATELIER),

  // Certificat d’aptitude professionnelle spécialisée (par établissement)
  ...parEtab("CAPS", "LTP Mahamasina", "Carreleur – Finisseur – Peintre et Plâtrier", "Charpenterie couvreur bois", "Maçon gros œuvre", "Installateur sanitaire et plomberie"),
  ...parEtab("CAPS", "LTP Mantasoa", "Maçon gros œuvre"),
  ...parEtab("CAPS", "LTP Antsiranana", "Maçon gros œuvre", "Installateur sanitaire et plomberie"),
  ...parEtab("CAPS", "LTP Toamasina", "Maçon gros œuvre", "Installateur sanitaire et plomberie", "Électricien de bâtiment", "Soudeur métallier"),
];