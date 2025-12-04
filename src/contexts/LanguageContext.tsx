import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "fr" | "en" | "es" | "it" | "de";

interface Translations {
  [key: string]: {
    [lang in Language]: string;
  };
}

const translations: Translations = {
  // Navigation
  home: { fr: "Accueil", en: "Home", es: "Inicio", it: "Home", de: "Startseite" },
  discover: { fr: "Découvrir", en: "Discover", es: "Descubrir", it: "Scopri", de: "Entdecken" },
  add: { fr: "Ajouter", en: "Add", es: "Añadir", it: "Aggiungi", de: "Hinzufügen" },
  profile: { fr: "Profil", en: "Profile", es: "Perfil", it: "Profilo", de: "Profil" },
  settings: { fr: "Paramètres", en: "Settings", es: "Ajustes", it: "Impostazioni", de: "Einstellungen" },
  notifications: { fr: "Notifications", en: "Notifications", es: "Notificaciones", it: "Notifiche", de: "Benachrichtigungen" },
  
  // Common
  search: { fr: "Rechercher", en: "Search", es: "Buscar", it: "Cerca", de: "Suchen" },
  filter: { fr: "Filtrer", en: "Filter", es: "Filtrar", it: "Filtra", de: "Filter" },
  all: { fr: "Tous", en: "All", es: "Todos", it: "Tutti", de: "Alle" },
  trending: { fr: "Plus likés", en: "Trending", es: "Tendencias", it: "Tendenze", de: "Beliebt" },
  recent: { fr: "Récents", en: "Recent", es: "Recientes", it: "Recenti", de: "Neueste" },
  influencers: { fr: "Influenceurs", en: "Influencers", es: "Influencers", it: "Influencer", de: "Influencer" },
  
  // Discover filters
  price: { fr: "Prix", en: "Price", es: "Precio", it: "Prezzo", de: "Preis" },
  platform: { fr: "Plateforme", en: "Platform", es: "Plataforma", it: "Piattaforma", de: "Plattform" },
  popularity: { fr: "Popularité", en: "Popularity", es: "Popularidad", it: "Popolarità", de: "Beliebtheit" },
  minPrice: { fr: "Prix min", en: "Min price", es: "Precio mín", it: "Prezzo min", de: "Min Preis" },
  maxPrice: { fr: "Prix max", en: "Max price", es: "Precio máx", it: "Prezzo max", de: "Max Preis" },
  allPlatforms: { fr: "Toutes", en: "All", es: "Todas", it: "Tutte", de: "Alle" },
  
  // Settings
  accountManagement: { fr: "Gestion du compte", en: "Account Management", es: "Gestión de cuenta", it: "Gestione account", de: "Kontoverwaltung" },
  displayPreferences: { fr: "Préférences d'affichage", en: "Display Preferences", es: "Preferencias de visualización", it: "Preferenze di visualizzazione", de: "Anzeigeeinstellungen" },
  language: { fr: "Langue", en: "Language", es: "Idioma", it: "Lingua", de: "Sprache" },
  darkMode: { fr: "Mode sombre", en: "Dark Mode", es: "Modo oscuro", it: "Modalità scura", de: "Dunkelmodus" },
  lightMode: { fr: "Mode clair", en: "Light Mode", es: "Modo claro", it: "Modalità chiara", de: "Hellmodus" },
  preferredCategories: { fr: "Catégories préférées", en: "Preferred Categories", es: "Categorías preferidas", it: "Categorie preferite", de: "Bevorzugte Kategorien" },
  logout: { fr: "Se déconnecter", en: "Log out", es: "Cerrar sesión", it: "Esci", de: "Abmelden" },
  
  // Admin
  banUser: { fr: "Bannir un utilisateur", en: "Ban User", es: "Banear usuario", it: "Banna utente", de: "Benutzer sperren" },
  bannedUsers: { fr: "Utilisateurs bannis", en: "Banned Users", es: "Usuarios baneados", it: "Utenti bannati", de: "Gesperrte Benutzer" },
  unban: { fr: "Débannir", en: "Unban", es: "Desbanear", it: "Sblocca", de: "Entsperren" },
  
  // Products
  noProducts: { fr: "Aucun produit pour le moment", en: "No products yet", es: "No hay productos", it: "Nessun prodotto", de: "Noch keine Produkte" },
  categories: { fr: "Catégories", en: "Categories", es: "Categorías", it: "Categorie", de: "Kategorien" },
  seeAll: { fr: "Voir tout", en: "See all", es: "Ver todo", it: "Vedi tutto", de: "Alle anzeigen" },
  latestProducts: { fr: "Derniers produits", en: "Latest Products", es: "Últimos productos", it: "Ultimi prodotti", de: "Neueste Produkte" },
  forYou: { fr: "Pour vous", en: "For You", es: "Para ti", it: "Per te", de: "Für dich" },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("app-language");
    return (saved as Language) || "fr";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app-language", lang);
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

export const languages = [
  { code: "fr" as Language, name: "Français", flag: "🇫🇷" },
  { code: "en" as Language, name: "English", flag: "🇬🇧" },
  { code: "es" as Language, name: "Español", flag: "🇪🇸" },
  { code: "it" as Language, name: "Italiano", flag: "🇮🇹" },
  { code: "de" as Language, name: "Deutsch", flag: "🇩🇪" },
];
