const normalizeErrorMessage = (line) => {
  const withoutTimestamp = line.replace(
    /^\[?\d{4}[-/]\d{2}[-/]\d{2}[ T]\d{2}:\d{2}:\d{2}\]?\s*/i,
    ""
  );

  return withoutTimestamp.replace(/^ERROR[:\-\s]*/i, "").trim() || line.trim();
};

const getSuggestion = ({ anomalyDetected, errorCount, warningCount, mostFrequentError }) => {
  if (anomalyDetected) {
    return "High error rate detected. Check server configuration and recent deployments.";
  }

  if (errorCount > 0) {
    return `Repeated issue found around "${mostFrequentError}". Review the related service logs.`;
  }

  if (warningCount > 0) {
    return "Warnings are present. Monitor the system before they become failures.";
  }

  return "System looks healthy. No major log issues detected.";
};

const analyzeLogs = (content) => {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const totalEntries = lines.length;
  const errorLines = lines.filter((line) => /error/i.test(line));
  const warningLines = lines.filter((line) => /warning/i.test(line));

  const repeatedLineMap = new Map();
  const errorMessageMap = new Map();

  lines.forEach((line) => {
    repeatedLineMap.set(line, (repeatedLineMap.get(line) || 0) + 1);
  });

  errorLines.forEach((line) => {
    const normalizedMessage = normalizeErrorMessage(line);
    errorMessageMap.set(
      normalizedMessage,
      (errorMessageMap.get(normalizedMessage) || 0) + 1
    );
  });

  const topRepeatedLines = [...repeatedLineMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([line, count]) => `${line} (${count}x)`);

  const [mostFrequentError = "No error messages found"] = [...errorMessageMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([message, count]) => `${message} (${count}x)`);

  const errorCount = errorLines.length;
  const warningCount = warningLines.length;
  const errorRate = totalEntries === 0 ? 0 : Number(((errorCount / totalEntries) * 100).toFixed(2));
  const anomalyDetected = errorRate > 30;

  return {
    totalEntries,
    errorCount,
    warningCount,
    anomalyDetected,
    errorRate,
    mostFrequentError,
    topRepeatedLines,
    suggestion: getSuggestion({
      anomalyDetected,
      errorCount,
      warningCount,
      mostFrequentError
    })
  };
};

module.exports = analyzeLogs;

