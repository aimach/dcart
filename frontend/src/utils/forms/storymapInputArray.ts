// import des types
import type { InputType } from "../types/formTypes";

const tileOptions = [
  {
    label: "Consortium of Ancient World Mappers",
    value:
      "https://cawm.lib.uiowa.edu/tiles/%7Bz%7D/%7Bx%7D/%7By%7D.png/tiles/{z}/{x}/{y}.png",
  },
  {
    label: "Open Street Map Basic",
    value: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  },
  {
    label: "CartoDB Dark no labels",
    value: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
  },
];

const storymapInputs: InputType[] = [
  {
    label_fr: "Langue 1",
    label_en: "Language 1",
    description_fr: "La langue principale de la storymap",
    description_en: "The main language of the storymap",
    name: "lang1",
    type: "select",
    options: [],
    required: {
      value: true,
      message: {
        fr: "La langue est requise",
        en: "The language is required",
      },
    },
  },
  {
    label_fr: "Langue 2",
    label_en: "Language 2",
    description_fr: "La langue secondaire de la storymap (facultatif)",
    description_en: "The secondary language of the storymap (optional)",
    name: "lang2",
    type: "select",
    options: [],
    required: {
      value: false,
    },
  },
  {
    label_fr: "Titre en langue 1",
    label_en: "Title in language 1",
    description_fr: "",
    description_en: "",
    name: "title_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 1 est requis",
        en: "The title in language 1 is required",
      },
    },
  },
  {
    label_fr: "Titre en langue 2",
    label_en: "Title in language 2",
    description_fr: "",
    description_en: "",
    name: "title_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 2 est requis",
        en: "The title in language 2 is required",
      },
    },
  },
  {
    label_fr: "Sous-titre en langue 1",
    label_en: "Subtitle in language 1",
    description_fr:
      "Ligne d'introduction de la storymap qui est affichée dans le premier bloc",
    description_en:
      "Introduction line of the storymap that is displayed in the first block",
    name: "description_lang1",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Sous-titre en langue 2",
    label_en: "Subtitle in language 2",
    description_fr:
      "Ligne d'introduction de la storymap qui est affichée dans le premier bloc",
    description_en:
      "Introduction line of the storymap that is displayed in the first block",
    name: "description_lang2",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Image de couverture",
    label_en: "Cover image",
    description_fr:
      "L'image de couverture de la storymap est affichée en arrière plan du titre. Vous pouvez soit uploader un fichier image, soit saisir une URL d'image externe. L'image ne doit pas dépasser 2MB. La prévisualisation est disponible pour les fichiers uploadés mais pas pour les URL externes.",
    description_en:
      "The cover image of the storymap is displayed in the background of the title. You can either upload an image file or enter an external image URL. The image must not exceed 2MB. The preview is available for uploaded files but not for external URLs.",
    name: "image_url",
    type: "file",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Cadrage de l'image de couverture",
    label_en: "Cover image framing",
    description_fr:
      "Zoomez sur l'image et cliquez sur l'aperçu pour choisir la partie de l'image qui reste visible. Le cadrage exact dépend de la taille de l'écran.",
    description_en:
      "Zoom into the image and click on the preview to choose the part of the image that stays visible. The exact framing depends on the screen size.",
    name: "image_framing",
    type: "image_framing",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Couleur de fond (si aucune image fournie)",
    label_en: "Background color (if no image provided)",
    description_fr:
      "Si aucune image n'est fournie, la couleur de fond est utilisée pour le bloc d'introduction",
    description_en:
      "If no background image is prrovided, the background color is used for the introduction block",
    name: "background_color",
    type: "color",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Bloc de titre semi-transparent",
    label_en: "Semi-transparent title block",
    description_fr:
      "Le bloc contenant le titre laisse apparaître l'image ou la couleur de fond (opacité de 75 %)",
    description_en:
      "The block containing the title lets the background image or color show through (75% opacity)",
    name: "transparent_title_block",
    type: "checkbox",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Auteur",
    label_en: "Author",
    description_fr:
      "L'auteur de la storymap, affiché dans les blocs d'introduction et de conclusion de la storymap (peut être différent du compteur auteur de la storymap)",
    description_en:
      "The author of the storymap visible in the introduction and conclusion blocks of the storymap (can be different from the storymap author)",
    name: "author",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Détails sur l'auteur",
    label_en: "Author details",
    description_fr:
      "Détails sur l'auteur de la storymap, comme son statut, son institution, etc. Cette information est affichée dans le bloc d'introduction et de conclusion de la storymap",
    description_en:
      "Details about the author of the storymap, such as their status, institution, etc. This information is displayed in the introduction and conclusion blocks of the storymap",
    name: "author_status",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Email de l'auteur",
    label_en: "Author email",
    description_fr:
      "Email de l'auteur de la storymap. Cette information est affichée dans le bloc de conclusion de la storymap",
    description_en:
      "Email of the author of the storymap. This information is displayed in the conclusion block of the storymap",
    name: "author_email",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
  {
    label_fr: "Date de publication",
    label_en: "Publication date",
    description_fr:
      "La date de publication est affichée dans le bloc d'introduction de la storymap",
    description_en:
      "The publication date is displayed in the introduction block of the storymap",
    name: "publishedAt",
    type: "wysiwyg",
    required: {
      value: false,
    },
  },
];

const titleInput: InputType[] = [
  {
    label_fr: "Titre en langue 1",
    label_en: "Title in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 1 est requis",
        en: "The title in language 1 is required",
      },
    },
  },
  {
    label_fr: "Titre en langue 2",
    label_en: "Title in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 2 est requis",
        en: "The title in language 2 is required",
      },
    },
  },
];

const subtitleInputs: InputType[] = [
  {
    label_fr: "Sous-titre en langue 1",
    label_en: "Subtitle in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le sous-titre en langue 1 est requis",
        en: "The subtitle in language 1 is required",
      },
    },
  },
  {
    label_fr: "Sous-titre en langue 2",
    label_en: "Subtitle in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le sous-titre en langue 2 est requis",
        en: "The subtitle in language 2 is required",
      },
    },
  },
];

const textInputs: InputType[] = [
  {
    label_fr: "Texte en langue 1",
    label_en: "Texte in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le texte en langue 1 est requis",
        en: "The text in language 1 is required",
      },
    },
  },
  {
    label_fr: "Texte en langue 2",
    label_en: "Text in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le texte en langue 2 est requis",
        en: "The text in language 2 is required",
      },
    },
  },
];

const linkInputs: InputType[] = [
  {
    label_fr: "Texte du lien en langue 1",
    label_en: "Link text in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le texte du lien en langue 1 est requis",
        en: "The link text in language 1 is required",
      },
    },
  },
  {
    label_fr: "Texte du lien en langue 2",
    label_en: "Link text in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le texte du lien en langue 2 est requis",
        en: "The link text in language 2 is required",
      },
    },
  },
  {
    label_fr: "Lien",
    label_en: "Link",
    name: "content2_lang1",
    type: "text",
    required: {
      value: true,
      message: { fr: "Le lien est requis", en: "The link is required" },
    },
  },
];

const quoteInputs: InputType[] = [
  {
    label_fr: "Citation en langue 1",
    label_en: "Quote in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La citation en langue 1 est requise",
        en: "The quote in language 1 is required",
      },
    },
  },
  {
    label_fr: "Citation en langue 2",
    label_en: "Quote in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La citation en langue 2 est requise",
        en: "The quote in language 2 is required",
      },
    },
  },
  {
    label_fr: "Source en langue 1",
    label_en: "Source in language 1",
    name: "content2_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La source en langue 1 est requise",
        en: "The source in language 1 is required",
      },
    },
  },
  {
    label_fr: "Source en langue 2",
    label_en: "Source in language 2",
    name: "content2_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La source en langue 2 est requise",
        en: "The source in language 2 is required",
      },
    },
  },
];

const imageInputs: InputType[] = [
  {
    label_fr: "Image",
    label_en: "Image",
    description_fr:
      "Vous pouvez soit uploader un fichier image, soit saisir une URL d'image externe. L'image ne doit pas dépasser 2MB.",
    description_en:
      "You can either upload an image file or enter an external image URL. The image must not exceed 2MB.",
    name: "content1_lang1",
    type: "file",
    required: {
      value: true,
      message: {
        fr: "L'image est requise",
        en: "The image is required",
      },
    },
  },
  {
    label_fr: "Légende de l'image en langue 1",
    label_en: "Image caption in language 1",
    name: "content2_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La légende de l'image en langue 1 est requise",
        en: "The image caption in language 1 is required",
      },
    },
  },
  {
    label_fr: "Légende de l'image en langue 2",
    label_en: "Image caption in language 2",
    name: "content2_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La légende de l'image en langue 2 est requise",
        en: "The image caption in language 2 is required",
      },
    },
  },
  {
    label_fr: "Taille de l'image",
    label_en: "Image size",
    description_fr:
      "Une image 'petite' fera 25% de la largeur de la page, une image 'moyenne' 40% et une image 'grande' 70% (comme un bloc de texte).",
    description_en:
      "A 'small' image will be 25% of the page width, a 'medium' image 40% and a 'large' image 70% (like a text block).",
    name: "content3",
    type: "select",
    options: [
      { value: "small", label: "Petite" },
      { value: "medium", label: "Moyenne" },
      { value: "large", label: "Grande" },
    ],
    required: {
      value: false,
    },
  },
];

// taille d'affichage commune aux cartes simple et de comparaison
const mapSizeInput: InputType = {
  label_fr: "Taille de la carte",
  label_en: "Map size",
  description_fr:
    "Une carte 'petite' fera 50% de la largeur de la page, une carte 'moyenne' 65% et une carte 'grande' 80% (taille par défaut). Sur mobile, la carte occupe toute la largeur.",
  description_en:
    "A 'small' map will be 50% of the page width, a 'medium' map 65% and a 'large' map 80% (default size). On mobile, the map takes the full width.",
  name: "size",
  type: "select",
  options: [
    { value: "small", label: "Petite" },
    { value: "medium", label: "Moyenne" },
    { value: "large", label: "Grande" },
  ],
  required: {
    value: false,
  },
};

const simpleMapInputs: InputType[] = [
  {
    label_fr: "Nom de la carte en langue 1",
    label_en: "Map name in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 1 est requis",
        en: "The map name in language 1 is required",
      },
    },
  },
  {
    label_fr: "Nom de la carte en langue 2",
    label_en: "Map name in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 2 est requis",
        en: "The map name in language 2 is required",
      },
    },
  },
  {
    label_fr: "Fond de carte",
    label_en: "Map background tiles",
    name: "content2_lang1",
    type: "select",
    options: tileOptions,
    required: {
      value: true,
      message: {
        fr: "Le fond de carte est requis",
        en: "The map background tiles are required",
      },
    },
  },
  {
    label_fr: "Position de la légende",
    label_en: "Legend position",
    name: "content3",
    type: "select",
    options: [
      { value: "bottomright", label: "En bas à droite" },
      { value: "bottomleft", label: "En bas à gauche" },
      { value: "topright", label: "En haut à droite" },
      { value: "topleft", label: "En haut à gauche" },
    ],
    required: {
      value: false,
    },
  },
  mapSizeInput,
];

const comparisonMapInputs: InputType[] = [
  {
    label_fr: "Nom de la carte en langue 1",
    label_en: "Map name in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 1 est requis",
        en: "The map name in language 1 is required",
      },
    },
  },
  {
    label_fr: "Nom de la carte en langue 2",
    label_en: "Map name in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 2 est requis",
        en: "The map name in language 2 is required",
      },
    },
  },
  {
    label_fr: "Fond de carte pour le panel de gauche",
    label_en: "Map background tiles for the left panel",
    name: "content2_lang1",
    type: "select",
    options: tileOptions,
    required: {
      value: true,
      message: {
        fr: "Le fond de carte est requis",
        en: "The map background tiles are required",
      },
    },
  },
  {
    label_fr: "Fond de carte pour le panel de droite",
    label_en: "Map background tiles for the right panel",
    name: "content2_lang2",
    type: "select",
    options: tileOptions,
    required: {
      value: true,
      message: {
        fr: "Le fond de carte est requis",
        en: "The map background tiles are required",
      },
    },
  },
  mapSizeInput,
];

const scrollMapInputs: InputType[] = [
  {
    label_fr: "Nom de la carte en langue 1",
    label_en: "Map name in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 1 est requis",
        en: "The map name in language 1 is required",
      },
    },
  },
  {
    label_fr: "Nom de la carte en langue 2",
    label_en: "Map name in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le nom de la carte en langue 2 est requis",
        en: "The map name in language 2 is required",
      },
    },
  },
  {
    label_fr: "Fond de carte",
    label_en: "Map background tiles",
    name: "content2_lang1",
    type: "select",
    options: tileOptions,
    required: {
      value: true,
      message: {
        fr: "Le fond de carte est requis",
        en: "The map background tiles are required",
      },
    },
  },
];

const stepInputs: InputType[] = [
  {
    label_fr: "Titre en langue 1",
    label_en: "Title in language 1",
    name: "content1_lang1",
    description_fr:
      "Le titre de l'étape est automatiquement précédé du numéro de l'étape, il n'est pas nécessaire de le rajouter.",
    description_en:
      "The title of the step is automatically preceded by the step number. It is not necessary to add it.",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 1 est requis",
        en: "The title in language 1 is required",
      },
    },
  },
  {
    label_fr: "Titre en langue 2",
    label_en: "Title in language 2",
    name: "content1_lang2",
    description_fr:
      "Le titre de l'étape est automatiquement précédé du numéro de l'étape, il n'est pas nécessaire de le rajouter.",
    description_en:
      "The title of the step is automatically preceded by the step number. It is not necessary to add it.",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 2 est requis",
        en: "The title in language 2 is required",
      },
    },
  },
  {
    label_fr: "Description en langue 1",
    label_en: "Description in language 1",
    name: "content2_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La description en langue 1 est requise",
        en: "The description in language 1 is required",
      },
    },
  },
  {
    label_fr: "Description en langue 2",
    label_en: "Description in language 2",
    name: "content2_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "La description en langue 2 est requise",
        en: "The description in language 2 is required",
      },
    },
  },
];

const tableInputs: InputType[] = [
  {
    label_fr: "Titre du tableau en langue 1",
    label_en: "Table title in language 1",
    name: "content1_lang1",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 1 est requis",
        en: "The title in language 1 is required",
      },
    },
  },
  {
    label_fr: "Titre du tableau en langue 2",
    label_en: "Table title in language 2",
    name: "content1_lang2",
    type: "wysiwyg",
    required: {
      value: true,
      message: {
        fr: "Le titre en langue 2 est requis",
        en: "The title in language 2 is required",
      },
    },
  },
];

export {
  comparisonMapInputs,
  imageInputs,
  linkInputs,
  quoteInputs,
  scrollMapInputs,
  simpleMapInputs,
  stepInputs,
  storymapInputs,
  subtitleInputs,
  tableInputs,
  textInputs,
  titleInput,
};
