/// <reference types="node" />
import { handleNasaRequest } from '../server/nasa-proxy.js';

export default {
  fetch: (request: Request) => handleNasaRequest(request, process.env['NASA_API_KEY']),
};
