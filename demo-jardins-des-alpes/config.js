window.CALC_CONFIG = {
  demoMode: true,
  demoNotify: {
    accessKey: ""
  },
  company: {
    name: "Jardins des Alpes",
    tagline: "Création de jardins & aménagements extérieurs",
    city: "Grenoble · Isère",
    department: "38",
    postalPlaceholder: "38000",
    phoneDisplay: "04 76 00 00 00",
    phoneHref: "+33476000000",
    website: "https://signalcraftapps.com/simulateur-devis/",
    logoUrl: "./logo.svg"
  },
  theme: {
    accent: "#1E3A2F",
    accentHover: "#152921",
    bgPage: "#F2EFE9",
    bgPaper: "#FFFFFF",
    bgLinen: "#FAF8F5",
    borderRule: "#DED9CE",
    textInk: "#121211",
    textMuted: "#57554F",
    headerBg: "#FAF8F5",
    headerText: "#121211",
    headerMeta: "#57554F",
    headerBorder: "#DED9CE",
    logoBg: "transparent",
    logoBorder: "transparent"
  },
  web3forms: {
    accessKey: "5779fdb3-785a-4f4c-ba78-994cb16c0293",
    subjectPrefix: "Nouveau lead qualifié",
    fromName: "Simulateur Jardins des Alpes"
  },
  projects: [
    {
      id: "terrasse",
      label: "Terrasse bois ou grès cérame",
      subtitle: "Structure sur plots ou lambourdes, finitions durables en climat alpin.",
      icon: "terrasse",
      unit: "m²",
      unitLabel: "Surface de la terrasse",
      min: 10,
      max: 120,
      step: 5,
      defaultValue: 30,
      presets: [20, 35, 50, 80],
      minTotal: 3400,
      tiers: {
        standard: {
          label: "Standard",
          min: 180,
          max: 230,
          description: "Pin autoclave classe 4 sur structure bois traité et plots réglables."
        },
        confort: {
          label: "Confort",
          min: 255,
          max: 325,
          description: "Lames composites ou bois exotique Cumaru, finitions affleurantes."
        },
        premium: {
          label: "Premium",
          min: 350,
          max: 445,
          description: "Grès cérame forte épaisseur, pierre naturelle ou Ipé premier choix."
        }
      }
    },
    {
      id: "jardin",
      label: "Création complète de jardin",
      subtitle: "Terrassement, allées, massifs rustiques et engazonnement.",
      icon: "jardin",
      unit: "m²",
      unitLabel: "Surface totale du projet",
      min: 50,
      max: 800,
      step: 25,
      defaultValue: 200,
      presets: [100, 200, 400, 600],
      minTotal: 5200,
      tiers: {
        standard: {
          label: "Standard",
          min: 50,
          max: 70,
          description: "Préparation du sol, nivellement, engazonnement et premières bordures."
        },
        confort: {
          label: "Confort",
          min: 80,
          max: 115,
          description: "Allée stabilisée, massifs structurés, paillage minéral et plantations."
        },
        premium: {
          label: "Premium",
          min: 130,
          max: 185,
          description: "Conception clé en main : pavage, terrasse, éclairage et sujets d'exception."
        }
      }
    },
    {
      id: "cloture",
      label: "Clôture & portail",
      subtitle: "Délimitation de terrain, brise-vue et accès sécurisé.",
      icon: "cloture",
      unit: "ml",
      unitLabel: "Longueur linéaire",
      min: 10,
      max: 150,
      step: 5,
      defaultValue: 35,
      presets: [20, 40, 70, 100],
      minTotal: 2900,
      tiers: {
        standard: {
          label: "Standard",
          min: 90,
          max: 130,
          description: "Panneaux rigides thermolaqués avec soubassement béton."
        },
        confort: {
          label: "Confort",
          min: 220,
          max: 290,
          description: "Lames occultantes bois/composite ou aluminium, poteaux renforcés."
        },
        premium: {
          label: "Premium",
          min: 335,
          max: 435,
          description: "Clôture aluminium pleine sur mesure avec portail motorisé assorti."
        }
      }
    },
    {
      id: "maconnerie",
      label: "Allée, cour & muret en pierre",
      subtitle: "Accès carrossable, pavage drainant et soutènement.",
      icon: "maconnerie",
      unit: "m²",
      unitLabel: "Surface à aménager",
      min: 15,
      max: 200,
      step: 5,
      defaultValue: 50,
      presets: [25, 50, 90, 140],
      minTotal: 4200,
      tiers: {
        standard: {
          label: "Standard",
          min: 65,
          max: 95,
          description: "Décaissement, géotextile, gravier stabilisé en nid d'abeille et bordures."
        },
        confort: {
          label: "Confort",
          min: 115,
          max: 165,
          description: "Enrobé drainant ou pavés béton reconstitué sur fondation compactée."
        },
        premium: {
          label: "Premium",
          min: 290,
          max: 380,
          description: "Dallage pierre naturelle ou grès cérame sur chape drainante, murets parementés."
        }
      }
    }
  ],
  timelines: [
    {
      id: "urgent",
      label: "Moins de 3 mois",
      detail: "Projet prêt à démarrer dès validation du devis.",
      priority: "Haute"
    },
    {
      id: "moyen",
      label: "3 à 6 mois",
      detail: "Planification des travaux pour la prochaine saison.",
      priority: "Moyenne"
    },
    {
      id: "renseignement",
      label: "Simple renseignement",
      detail: "Première estimation budgétaire sans date arrêtée.",
      priority: "Basse"
    }
  ],
  legal: {
    disclaimer: "Estimation indicative non contractuelle, sous réserve d'une visite technique sur site.",
    rgpdTemplate: "J'accepte que mes informations soient utilisées par {company} pour me recontacter dans le cadre de mon projet."
  }
};
