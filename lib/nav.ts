/** Sections linked from the header, the progress rail and the footer. */
export const sections = (hasWriting: boolean) => [
  ["about", "About"], ["experience", "Experience"], ["expertise", "Expertise"], ["projects", "Projects"], ["recognition", "Recognition"],
  ...(hasWriting ? [["writing", "Writing"]] : []), ["contact", "Contact"],
];
