import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const ACCESS_SECRET = process.env.ACCESS_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET;
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY;
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY;
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS, 10);

export const isProd = process.env.NODE_ENV === 'production';

export function hashPassword(password) {
    return bcrypt.hashSync(password, SALT_ROUNDS);
}

export function comparePassword(password, hash) {
    return bcrypt.compareSync(password, hash);
}

/**
 * Generates a JWT for the given payload, using either the access or refresh secret and expiry.
 *
 * @param {Object} payload - The data to encode in the token.
 * @param {boolean} isAccess - If true, generates an access token; otherwise, generates a refresh token.
 * @returns {string} The signed JWT.
 */
export function generateToken(payload, isAccess) {
    if (isAccess) {
        return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
    }
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
}

/**
 * Returns the token expiry time in seconds based on the token type.
 *
 * @param {boolean} isAccess - If true, retrieves the access token expiry; otherwise, retrieves the refresh token expiry.
 * @returns {number} Expiry time in seconds.
 */
export function getTokenExpiry(isAccess) {
    if (isAccess) {
        return string_to_sec(ACCESS_TOKEN_EXPIRY);
    }
    return string_to_sec(REFRESH_TOKEN_EXPIRY);
}

/**
 * Verifies a JWT from a request object or token string using either the access or refresh secret.
 *
 * @param {Object|string} request - The HTTP request object or a JWT string.
 * @param {boolean} isAccess - If true, verifies with the access secret; otherwise, uses the refresh secret.
 * @returns {Object|null} The decoded token payload if valid, or null if verification fails or token is expired.
 */
export function verifyToken(request, isAccess) {
    let token;
    if (typeof request === 'object') {
        const authorization = request.headers.get("Authorization");
        if (!authorization) {
            return null;
        }
      
        token = authorization.replace("Bearer ", "");
    }
    else {
        token = request;
    }
  
    try {
        let decoded;
        if (isAccess) decoded = jwt.verify(token, ACCESS_SECRET);
        else decoded = jwt.verify(token, REFRESH_SECRET);
        if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return decoded;
    } catch {
        return null;
    }
}

/**
 * Performs a fetch request with authentication, automatically attempting to refresh the access token if unauthorized.
 *
 * If the request returns a 401 or 403 status, tries to refresh the access token and retries the request.
 * Returns a 440 response if the session has expired and cannot be refreshed.
 *
 * @param {string} url - The URL to fetch.
 * @param {Object} [options={}] - Optional fetch options.
 * @returns {Promise<Response>} The fetch response object.
 */
export async function fetchWithAuth(url, options = {}) {
    let response = await fetch(url, {
        ...options,
        credentials: "include",
    });

    if (response.status === 401 || response.status === 403) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
            return new Response(JSON.stringify({ message: "Session expired" }), {
                status: 440,
                headers: { "Content-Type": "application/json" },
            });
        }

        response = await fetch(url, {
            ...options,
            credentials: "include",
        });
    }
    return response;
}

// HELPERS
/**
 * Converts a time duration string (e.g., '10s', '5m', '2h', '1d') to its equivalent in seconds.
 * 
 * @param {string} expiry - The duration string with a unit suffix ('s', 'm', 'h', or 'd').
 * @returns {number} The duration in seconds.
 * @throws {Error} If the time unit is unsupported.
 */
function string_to_sec(expiry) {
    const unit = expiry.slice(-1);
    const amount = parseInt(expiry.slice(0, -1), 10);
    let seconds;
    if (unit === 's') seconds = amount;
    else if (unit === 'm') seconds = amount * 60;
    else if (unit === 'h') seconds = amount * 60 * 60;
    else if (unit === 'd') seconds = amount * 24 * 60 * 60;
    else throw new Error('Unsupported time unit');
    return seconds;
}

/**
 * Attempts to refresh the access token by making a POST request to the refresh endpoint.
 * @returns {Promise<boolean>} True if the token was refreshed successfully, otherwise false.
 */
async function refreshAccessToken() {
    try {
        const response = await fetch("/api/auth/refresh", {
            method: "POST",
            credentials: "include",
        });

        if (!response.ok) {
            return false;
        }
        return true;
    } catch (error) {
        return false;
    }
}
