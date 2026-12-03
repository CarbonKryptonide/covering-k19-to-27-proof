// Keep program output machine-readable, including the older object-reporting drivers.
const log = console.log.bind(console);
console.log = (...args) => {
  if (args.length === 1 && typeof args[0] === "object") log(JSON.stringify(args[0]));
  else log(...args);
};
