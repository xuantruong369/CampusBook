export const addDays = (input) => {
  const date = new Date();

  let days = input;
  if (typeof input === "string") {
    days = parseInt(input.replace(/\D/g, ""), 10);
  }

  date.setDate(date.getDate() + days);
  return date;
};
