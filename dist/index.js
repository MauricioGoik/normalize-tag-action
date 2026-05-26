const fs = require("fs");

function getInput(name, { required = false, defaultValue = "" } = {}) {
  const envName = `INPUT_${name.toUpperCase()}`;
  const value = (process.env[envName] ?? "").trim() || defaultValue;

  if (required && !value.trim()) {
    throw new Error(`Input obligatorio vacío: ${name.toLowerCase()}`);
  }

  return value.trim();
}

function writeOutput(name, value) {
  const outputFile = process.env.GITHUB_OUTPUT;
  if (!outputFile) {
    throw new Error("GITHUB_OUTPUT no está disponible en el runner.");
  }
  fs.appendFileSync(outputFile, `${name}=${String(value)}\n`);
}

function writeMultilineOutput(name, value) {
  const outputFile = process.env.GITHUB_OUTPUT;
  if (!outputFile) {
    throw new Error("GITHUB_OUTPUT no está disponible en el runner.");
  }
  fs.appendFileSync(outputFile, `${name}<<EOF\n${value}\nEOF\n`);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizePiece(value, separator) {
  const escapedSeparator = escapeRegExp(separator);

  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`${escapedSeparator}{2,}`, "g"), separator)
    .replace(new RegExp(`^${escapedSeparator}|${escapedSeparator}$`, "g"), "");
}

try {
  const rawValue = getInput("RAW_VALUE", { required: true });
  const prefix = getInput("PREFIX", { defaultValue: "" });
  const separator = getInput("SEPARATOR", { defaultValue: "-" });
  const maxLengthText = getInput("MAX_LENGTH", { defaultValue: "40" });

  if (!["-", "_", "."].includes(separator)) {
    throw new Error('separator debe ser uno de estos valores: "-", "_" o "."');
  }

  const maxLength = Number(maxLengthText);
  if (!Number.isInteger(maxLength) || maxLength < 3 || maxLength > 120) {
    throw new Error("max_length debe ser un entero entre 3 y 120");
  }

  const normalizedPrefix = normalizePiece(prefix, separator);
  let normalized = normalizePiece(rawValue, separator);

  if (normalizedPrefix) {
    normalized = normalized
      ? `${normalizedPrefix}${separator}${normalized}`
      : normalizedPrefix;
  }

  if (normalized.length > maxLength) {
    normalized = normalized.slice(0, maxLength);
  }

  const escapedSeparator = escapeRegExp(separator);
  normalized = normalized
    .replace(new RegExp(`${escapedSeparator}{2,}`, "g"), separator)
    .replace(new RegExp(`^${escapedSeparator}|${escapedSeparator}$`, "g"), "");

  if (!normalized) {
    throw new Error("El resultado quedó vacío tras la normalización");
  }

  const wasModified = normalized !== rawValue.trim().toLowerCase();
  const summary = JSON.stringify({
    original: rawValue,
    normalized_tag: normalized,
    prefix: normalizedPrefix,
    separator,
    length: normalized.length,
    was_modified: wasModified
  });

  writeOutput("normalized_tag", normalized);
  writeOutput("was_modified", wasModified);
  writeOutput("length", normalized.length);
  writeMultilineOutput("summary_json", summary);

  console.log(`normalized_tag=${normalized}`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
