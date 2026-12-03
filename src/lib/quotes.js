export function pickQuoteForDate(dateISO, pool) {
  const hash = dateISO.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return pool[hash % pool.length]
}

export const quotePool = [
  "Une page écrite vaut mieux qu'une idée parfaite jamais posée.",
  "La recherche avance par petites preuves, pas par grandes certitudes.",
  "Chaque relecture rend l'argument un peu plus solide.",
  "Le doute méthodique est un outil, pas un obstacle.",
  "Un paragraphe clair aujourd'hui évite trois paragraphes confus demain.",
  "La persévérance transforme les brouillons en démonstrations.",
  "Citer, c'est construire sur les épaules de ceux qui ont cherché avant vous.",
  "Un protocole bien décrit se défend tout seul face à la critique.",
  "La rigueur n'est pas l'ennemie de la créativité, elle la rend crédible.",
  "Chaque donnée analysée rapproche un peu plus de la réponse.",
  "Mieux vaut une méthodologie honnête qu'un résultat trop beau.",
  "L'article se construit phrase après phrase, pas d'un seul souffle.",
  "Une bonne question de recherche en vaut mille réponses approximatives.",
  "La relecture du promoteur est un cadeau, pas une sanction.",
  "Le temps investi dans la bibliographie se voit dans chaque argument.",
  "Un résultat négatif bien analysé fait avancer la science autant qu'un succès.",
  "La clarté d'écriture est une forme de respect envers le lecteur.",
  "Chaque fiche de lecture est une brique de l'édifice final.",
  "La discipline du quotidien l'emporte sur l'inspiration du moment.",
  "Un plan précis transforme l'angoisse de la page blanche en liste de tâches.",
  "La critique constructive affine l'idée, elle ne la détruit pas.",
  "Avancer d'un paragraphe aujourd'hui, c'est déjà avancer.",
  "La soutenance se prépare dès la première ligne de l'introduction.",
  "Un chiffre sans méthode n'est qu'une opinion déguisée.",
  "La patience du chercheur est aussi précieuse que son intuition.",
  "Chaque relecture critique est un entraînement pour la soutenance orale.",
  "L'humilité scientifique commence par admettre les limites de son étude.",
  "Un bon résumé prouve qu'on a vraiment compris son propre travail.",
  "La régularité du Pomodoro construit ce que l'urgence ne peut pas improviser.",
  "Terminer une section, même imparfaite, vaut mieux que la peaufiner à l'infini sans la finir.",
]
