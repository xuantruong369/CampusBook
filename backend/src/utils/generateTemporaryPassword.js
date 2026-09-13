import crypto from "crypto";

export const generateTemporaryPassword = () => {
  const words = [
    "Mango",
    "Tiger",
    "Apple",
    "River",
    "Cloud",
    "Sunny",
    "Coffee",
    "Moon",
    "Ocean",
    "Forest",
    "Dragon",
    "Winter",
  ];

  const index1 = crypto.randomInt(words.length);

  let index2;
  do {
    index2 = crypto.randomInt(words.length);
  } while (index2 === index1);

  const number = crypto.randomInt(10, 100);

  return `${words[index1]}${number}${words[index2]}`;
};
