window.TRAITEUR_CONFIG = {
  "demoMode": true,
  "demoNotify": {
    "accessKey": "9ce3dac5-7fa9-490b-9087-06275d355322"
  },
  "company": {
    "name": "Maison Belledonne",
    "tagline": "Traiteur événementiel, mariages et réceptions",
    "city": "Grenoble",
    "department": "38",
    "postalPlaceholder": "38000",
    "phoneDisplay": "04 76 00 00 00",
    "phoneHref": "+33476000000",
    "website": "https://signalcraftapps.com/demo-maison-belledonne/",
    "logoUrl": ""
  },
  "theme": {
    "accent": "#7A1C1C",
    "accentHover": "#5E1414",
    "bgPage": "#F2EFE9",
    "bgPaper": "#FAF8F5",
    "bgLinen": "#F2EFE9",
    "borderRule": "#DED9CE",
    "textInk": "#121211",
    "textMuted": "#57554F"
  },
  "web3forms": {
    "accessKey": "5779fdb3-785a-4f4c-ba78-994cb16c0293",
    "subjectPrefix": "Nouvelle demande traiteur",
    "fromName": "Simulateur Maison Belledonne"
  },
  "events": [
    {
      "id": "mariage",
      "label": "Mariage complet",
      "subtitle": "Vin d'honneur, dîner assis ou cocktail dînatoire sur mesure.",
      "icon": "mariage",
      "taxLabel": "TTC",
      "minGuests": 30,
      "maxGuests": 300,
      "step": 10,
      "defaultGuests": 100,
      "presets": [
        50,
        80,
        100,
        150,
        200
      ],
      "formatGroup": "reception"
    },
    {
      "id": "prive",
      "label": "Réception privée",
      "subtitle": "Anniversaire, baptême, cousinade ou fête de famille.",
      "icon": "prive",
      "taxLabel": "TTC",
      "minGuests": 25,
      "maxGuests": 200,
      "step": 5,
      "defaultGuests": 50,
      "presets": [
        25,
        40,
        60,
        100
      ],
      "formatGroup": "reception"
    },
    {
      "id": "entreprise",
      "label": "Événement d'entreprise",
      "subtitle": "Séminaire, cocktail, inauguration ou déjeuner d'affaires.",
      "icon": "entreprise",
      "taxLabel": "HT",
      "minGuests": 20,
      "maxGuests": 300,
      "step": 10,
      "defaultGuests": 50,
      "presets": [
        20,
        40,
        60,
        100,
        150
      ],
      "formatGroup": "corporate"
    }
  ],
  "formats": {
    "reception": [
      {
        "id": "buffet",
        "label": "Buffet froid ou chaud",
        "subtitle": "Pièces apéritives, entrées, plats chauds et desserts.",
        "icon": "buffet",
        "minPerGuest": 60,
        "maxPerGuest": 100,
        "minTotal": 1800
      },
      {
        "id": "cocktail",
        "label": "Cocktail dînatoire (16 à 22 pièces)",
        "subtitle": "Ateliers culinaires salés, pièces chaudes et assortiment sucré.",
        "icon": "cocktail",
        "minPerGuest": 65,
        "maxPerGuest": 105,
        "minTotal": 2000
      },
      {
        "id": "assis_classique",
        "label": "Repas assis classique (vin d'honneur + dîner)",
        "subtitle": "Accueil apéritif, entrée, plat chaud de saison, fromage et dessert.",
        "icon": "assis",
        "minPerGuest": 80,
        "maxPerGuest": 120,
        "minTotal": 2800
      },
      {
        "id": "assis_gastro",
        "label": "Menu gastronomique et prestige",
        "subtitle": "Produits nobles, ateliers live au vin d'honneur et service à l'assiette.",
        "icon": "assis",
        "minPerGuest": 120,
        "maxPerGuest": 160,
        "minTotal": 4000
      }
    ],
    "corporate": [
      {
        "id": "dejeuner_livre",
        "label": "Buffet déjeuner livré",
        "subtitle": "Plateaux ou buffet froid/chaud prêt à servir pour vos équipes.",
        "icon": "buffet",
        "minPerGuest": 25,
        "maxPerGuest": 45,
        "minTotal": 600
      },
      {
        "id": "cocktail_pro",
        "label": "Cocktail dînatoire (15 à 22 pièces)",
        "subtitle": "Format debout convivial pour séminaires, vœux ou inaugurations.",
        "icon": "cocktail",
        "minPerGuest": 30,
        "maxPerGuest": 55,
        "minTotal": 800
      },
      {
        "id": "assis_pro",
        "label": "Repas assis d'affaires",
        "subtitle": "Menu complet servi à table avec entrée, plat et dessert.",
        "icon": "assis",
        "minPerGuest": 55,
        "maxPerGuest": 90,
        "minTotal": 1400
      }
    ]
  },
  "serviceModes": [
    {
      "id": "livraison",
      "label": "Livraison sur lieu",
      "subtitle": "Installation du buffet ou remise en liaison chaude/froide sans maître d'hôtel.",
      "icon": "livraison",
      "minPerGuest": 0,
      "maxPerGuest": 0
    },
    {
      "id": "service_salle",
      "label": "Personnel de service en salle",
      "subtitle": "Maître d'hôtel et serveurs pour le dressage, le service à table et le débarrassage.",
      "icon": "service",
      "minPerGuest": 15,
      "maxPerGuest": 20
    }
  ],
  "options": [
    {
      "id": "vaisselle",
      "label": "Vaisselle, verrerie et nappage",
      "subtitle": "Assiettes porcelaine, couverts, verres et nappes en tissu (nettoyage inclus).",
      "minPerGuest": 5,
      "maxPerGuest": 15
    },
    {
      "id": "boissons",
      "label": "Boissons et sélection de vins",
      "subtitle": "Eaux, jus, café et sélection de vins de la région pour le repas.",
      "minPerGuest": 10,
      "maxPerGuest": 25
    }
  ],
  "legal": {
    "disclaimer": "Estimation indicative non contractuelle, sous réserve de dégustation, de disponibilité à la date souhaitée et de devis détaillé.",
    "rgpdTemplate": "J'accepte que mes informations soient utilisées par {company} pour me recontacter dans le cadre de ma réception."
  }
};
