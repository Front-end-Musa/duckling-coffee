const wordmark = ["Утенок", "coffee"] as const;
const listingId = "70000001120124235";
export const business = {
  name: wordmark.join(" "),
  wordmark,
  city: { ru: "Астана", kk: "Астана", en: "Astana" },
  street: {
    ru: "ул. Сарытогай, 13",
    kk: "Сарытоғай көшесі, 13",
    en: "13 Sarytogay Street",
  },
  complex: {
    ru: "ЖК Aviator 2",
    kk: "Aviator 2 тұрғын үй кешені",
    en: "Aviator 2 residences",
  },
  seats: 16,
  map: "https://2gis.kz/astana/geo/" + listingId,
  reviews: "https://2gis.kz/astana/firm/" + listingId + "/tab/reviews",
  instagram: "https://instagram.com/utyonok.coffee.astana",
};
