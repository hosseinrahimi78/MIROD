// An error with a message that is safe to show to the admin, plus the HTTP status to answer with.
// `code` is a short fixed word (e.g. NO_PRODUCTS_FOR_AGE). The website shows it next to the message
// ("... (کد خطا: NO_PRODUCTS_FOR_AGE)") so a problem is easy to name and to search for in the code.
//
// Every answer to a failure looks like:  { "error": "پیام فارسی", "code": "SOME_CODE" }
//
// Codes used by the backend:
//   UNAUTHORIZED          wrong / missing admin key
//   VALIDATION            the product form has wrong fields (the answer also has `fields`)
//   INVALID_REQUEST       the request itself is broken (not JSON, bad form)
//   INVALID_ID            the id in the address is not a number
//   INVALID_HINT          a choice of "create style" (gender / age / season / occasion) is not allowed
//   PAYLOAD_TOO_LARGE     the photo is bigger than 5 MB
//   NOT_FOUND             unknown address
//   PRODUCT_NOT_FOUND / STYLE_NOT_FOUND
//   BUSY                  a style is already being made
//   NO_PRODUCTS           the database has no products at all
//   NO_PRODUCTS_FOR_AGE   the chosen age group has no products
//   NOT_ENOUGH_PRODUCTS   some kinds (top / bottom / shoes) are missing for the chosen filters
//   AI_TIMEOUT / AI_UNREACHABLE / AI_AUTH / AI_RATE_LIMIT / AI_BLOCKED / AI_CONFIG / AI_NO_IMAGE / AI_FAILED
//   PRODUCT_IMAGE_INVALID one of the product photos can't be used by the AI
//   SERVER_ERROR          a bug: the details are in the backend terminal
export class HttpError extends Error {
    constructor(status, message, code = "SERVER_ERROR") {
        super(message);
        this.status = status;
        this.code = code;
    }
}
