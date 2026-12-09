import "dotenv/config";
import { prisma } from "../config/prisma";

type Ligne = [string, string, string?];
const bep = (...n: string[]): Ligne[] => n.map((x) => ["BEP", x]);
const cap = (...n: string[]): Ligne[] => n.map((x) => ["CAP", x]);
const etab = (niveau: string, lieu: string, ...n: string[]): Ligne[] => n.map((x) => [niveau, `${x} (${lieu})`]);
const ATELIER = "Menuisier « Atelier et Pose »";

const LIGNES: Ligne[] = [
  ["Bac techno", "Technologie Génie Industriel", "TGI"], ["Bac techno", "Technologie Génie Civil", "TGC"], ["Bac techno", "Technologie Tertiaire", "TTR"],
  ["Bac pro", "Technicien productique en fabrication mécanique", "TPFM"], ["Bac pro", "Technicien maintenance automobile", "TMA"],
  ["Bac pro", "Technicien en électrotechnique", "TMEL"], ["Bac pro", "Électronicien", "EN"], ["Bac pro", "Technicien en métaux en feuilles", "TMF"],
  ["Bac pro", "Technicien en ouvrages métalliques", "TOM"], ["Bac pro", "Mécanicien d’engins et matériels agricoles", "MEMA"],
  ["Bac pro", "Technicien frigoriste froid industriel", "TFFI"], ["Bac pro", "Technicien en art et métier bois", "TAMB"],
  ["Bac pro", "Technicien en construction navale bois", "TCNB"], ["Bac pro", "Chef de chantier bâtiment et travaux publics", "CCBTP"],
  ["Bac pro", "Chef calculateur bâtiment et travaux publics", "PCBTP"], ["Bac pro", "Comptable gestion", "CG"], ["Bac pro", "Secrétaire secrétariat", "SS"],
  ["Bac pro", "Agent commercial technique commerciale", "ACTC"], ["Bac pro", "Technicien d’agriculture", "TAG"], ["Bac pro", "Technicien d’élevage", "TEV"],
  ["Bac pro", "Cuisine pâtissier", "CPA"], ["Bac pro", "Serveur qualifié", "SEQ"], ["Bac pro", "THA (nouvelle filière)", "THA"], ["Bac pro", "TIC (nouvelle filière)", "TIC"],
  ...bep("Technicien d’agriculture", "Technicien d’élevage", "Céramiste", "Chef d’équipe de chantier", "Dessinateur métreur", "Confection", "Couturier", "Tailleur",
    "Ameublement bois", "Charpenterie navale bois / PRVT", "Construction navale bois", "Menuiserie bois", "Technicien en audio-visuel", "Technicien en télécommunication",
    "Électrotechnicien industriel", "Fraiseur", "Tourneur", "Agent de maintenance en froid", "Imprimeur / Compositeur", "Installation sanitaire et thermique",
    "Maintenancier d’automobile", "Maintenancier d’engins et mécanismes agricoles", "Métaux en feuilles", "Ouvrages métalliques", "Secrétaire", "Comptable",
    "Agent commercial", "Chef de partie", "Cuisine / Pâtisserie", "Restaurant bar"),
  ...cap("Agent d’agriculture", "Agent d’élevage", "Horticulture", "Jardinier-paysagiste", "Pépiniériste", "Commis de chantier", "Commis métreur",
    "Coupe – Couture – Broderie", "Ameublement bois", "Construction navale bois", "Menuisier", "Électrotechnicien de bâtiment", "Tôlier", "Employé de bureau", "Restauration"),
  ...etab("CFA", "CFP Ambilobe", "Maçon", "Montage broderie", ATELIER, "Forgeron"),
  ...etab("CFA", "CFP Ambatofinandrahana", "Maçon", ATELIER), ...etab("CFA", "CFP Mahafasa", "Maçon", ATELIER), ...etab("CFA", "CFP Mahajanga", ATELIER),
  ...etab("CFA", "CFP Antanambao Manampotsy", "Maçon", ATELIER), ...etab("CFA", "CFP Foulpointe", ATELIER), ...etab("CFA", "CFP Marolambo", "Maçon", ATELIER),
  ...etab("CFA", "CFP Befandriana-Sud", "Maçon", ATELIER), ...etab("CFA", "CFP Ejeda", "Maçon", ATELIER, "Forgeron"), ...etab("CFA", "CFP Milenake", "Maçon", ATELIER),
  ...etab("CAPS", "LTP Mahamasina", "Carreleur – Finisseur – Peintre et Plâtrier", "Charpenterie couvreur bois", "Maçon gros œuvre", "Installateur sanitaire et plomberie"),
  ...etab("CAPS", "LTP Mantasoa", "Maçon gros œuvre"), ...etab("CAPS", "LTP Antsiranana", "Maçon gros œuvre", "Installateur sanitaire et plomberie"),
  ...etab("CAPS", "LTP Toamasina", "Maçon gros œuvre", "Installateur sanitaire et plomberie", "Électricien de bâtiment", "Soudeur métallier"),
];

const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

async function main() {
  let total = 0;
  for (const [niveau, intitule, sigle] of LIGNES) {
    const code = `${niveau.toUpperCase().replace(/[^A-Z]/g, "")}-${sigle ?? slug(intitule)}`;
    await prisma.filiere.upsert({ where: { code }, update: { intitule, niveau }, create: { code, intitule, niveau } });
    total += 1;
  }
  console.log("Filieres chargees :", total);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());