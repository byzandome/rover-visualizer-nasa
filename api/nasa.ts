import { handleNasaRequest } from '../server/nasa-proxy';

export default {
  fetch: (request: Request) => handleNasaRequest(request, process.env['NASA_API_KEY']),
};
