// An error with a message that is safe to show to the admin, plus the HTTP status to answer with.
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
