const PREFIX = '🏥 Clinica';

const logger = {
  debug: (msg, data) => console.debug(`[${PREFIX} ${new Date().toISOString()}] [DEBUG] ${msg}`, data || ''),
  info: (msg, data) => console.info(`[${PREFIX} ${new Date().toISOString()}] [INFO] ${msg}`, data || ''),
  warn: (msg, data) => console.warn(`[${PREFIX} ${new Date().toISOString()}] [WARN] ${msg}`, data || ''),
  error: (msg, data) => console.error(`[${PREFIX} ${new Date().toISOString()}] [ERROR] ${msg}`, data || ''),
};

export default logger;
