export const emailTemplates = [
  {
    template: "{first}.{last}@{host}",
    condition: ({ first, last }) => first && last.length > 1,
  },
  {
    template: "{initialFirst}{last}@{host}",
    condition: ({ last }) => last.length > 1 && !last.includes("."),
  },
  {
    template: "{initialFirst}.{last}@{host}",
    condition: ({ last }) => last.length > 1 && !last.includes("."),
  },
  {
    template: "{first}@{host}",
    condition: ({ first }) => first,
  },
  {
    template: "{initials}@{host}",
    condition: ({ initials }) => initials.length >= 2,
  },
  {
    template: "{last}@{host}",
    condition: ({ last }) => last.length > 1 && !last.includes("."),
  },
  {
    template: "{first}{last}@{host}",
    condition: ({ first, last }) =>
      !first.includes("-") &&
      last.length > 1 &&
      !last.includes(".") &&
      !last.includes("-"),
  },
  {
    template: "{first}.{lastPart2}@{host}",
    condition: ({ lastPart1, lastPart2 }) =>
      lastPart2 !== "" && lastPart1 === "",
  },
  {
    template: "{initialFirst}.{lastPart2}@{host}",
    condition: ({ lastPart1, lastPart2 }) =>
      lastPart2 !== "" && lastPart1 === "",
  },
  {
    template: "{initialFirst}{lastPart2}@{host}",
    condition: ({ lastPart2 }) => lastPart2 !== "",
  },
  {
    template: "{first}{lastPart2}@{host}",
    condition: ({ first, lastPart1, lastPart2 }) =>
      lastPart2 !== "" && !first.includes("-") && lastPart1 === "",
  },
  {
    template: "{first}.{lastPart2}@{host}",
    condition: ({ lastPart1, lastPart2 }) =>
      lastPart2 !== "" && lastPart1 === "",
  },
  {
    template: "{lastPart2}@{host}",
    condition: ({ lastPart2 }) => lastPart2 !== "",
  },
  {
    template: "{firstNoHyphen}.{last}@{host}",
    condition: ({ firstNoHyphen, last }) =>
      firstNoHyphen && last.length > 1 && !last.includes("."),
  },
  {
    template: "{firstNoHyphen}.{lastPart2}@{host}",
    condition: ({ firstNoHyphen, lastPart2 }) => firstNoHyphen && lastPart2,
  },
];

// Names of four or more words (common in Latin America: given names followed by
// two surnames, often joined by particles like "de"). Checked before the
// general templates, since the full dotted name is rarely a real address.
// {surname} is the last word (the main surname in Portuguese names),
// {otherSurname} the one before it (the main surname in Spanish names).
export const longNameEmailTemplates = [
  {
    template: "{first}.{surname}@{host}",
    condition: ({ first, surname }) => first && surname,
  },
  {
    template: "{first}.{otherSurname}@{host}",
    condition: ({ first, otherSurname }) => first && otherSurname,
  },
  {
    template: "{initialFirst}{surname}@{host}",
    condition: ({ surname }) => surname,
  },
  {
    template: "{initialFirst}{otherSurname}@{host}",
    condition: ({ otherSurname }) => otherSurname,
  },
];
