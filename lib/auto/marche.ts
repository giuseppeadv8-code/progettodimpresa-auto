/**
 * Elenco delle marche: lo stesso per il form admin (scelta da elenco, così i filtri restano puliti)
 * e per la scelta per marca in home, che le mostra tutte anche quando non ci sono auto
 * (Giuseppe, 11/12/2026: chi guarda deve capire subito cosa si può trovare).
 * L'ordine è quello della home: prima le marche più diffuse sull'usato in Italia.
 */
export const MARCHE = [
  "Fiat",
  "Volkswagen",
  "Ford",
  "Opel",
  "Renault",
  "Peugeot",
  "Toyota",
  "Citroën",
  "Audi",
  "BMW",
  "Mercedes-Benz",
  "Lancia",
  "Dacia",
  "Jeep",
  "Alfa Romeo",
  "Kia",
  "Hyundai",
  "Nissan",
  "Skoda",
  "Seat",
  "Mini",
  "Smart",
  "Suzuki",
  "Mazda",
  "Volvo",
  "Honda",
  "DS",
  "Mitsubishi",
  "Land Rover",
  "Tesla",
] as const;

/** In ordine alfabetico, per il menu del form admin. */
export const MARCHE_ALFABETICHE = [...MARCHE].sort((a, b) => a.localeCompare(b, "it"));
