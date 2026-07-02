const requiredNodeMajor = 22;
const nodeMajor = Number.parseInt(process.versions.node.split(".")[0] ?? "0", 10);

if (nodeMajor < requiredNodeMajor) {
  throw new Error(`Node.js ${requiredNodeMajor}+ is required. Current: ${process.version}`);
}

console.log("Lifty foundation check passed.");
