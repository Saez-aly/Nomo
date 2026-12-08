// Small HTTP error helper. errorHandler.js turns these into JSON responses.
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {Record<string,string>} [fields] - per-field messages the UI shows under inputs
   */
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    if (fields) this.fields = fields;
  }
}

export const notFound = (message = 'Not found') => new HttpError(404, message);
