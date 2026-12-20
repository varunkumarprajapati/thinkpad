const { env } = require("../config/env.ts");

function getFrontendUrl() {
  const protocol = env.NODE_ENV === "production" ? "https://" : "http://";
  return `${protocol}${env.FRONTEND_DOMAIN}`;
}

// function getBackendUrl() {
//   const protocol = NODE_ENV === "production" ? "https://" : "http://";
//   return `${protocol}${DOMAIN}`;
// }

module.exports = { getFrontendUrl };
