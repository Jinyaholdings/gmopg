"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const qs = require("qs");
const errors_1 = require("./errors");
const config_1 = require("./config");
class Client {
    constructor(config = {}) {
        this.config = {
            ...config_1.defaults,
            ...config,
            ...(0, config_1.buildByEnv)(),
            http: {
                ...config_1.defaults.http,
                ...config.http,
                ...(0, config_1.buildByEnv)().http
            }
        };
    }
    async post(pathname, data, preprocessor) {
        var _a, _b;
        const { timeout, ...httpRest } = (_a = this.config.http) !== null && _a !== void 0 ? _a : {};
        const res = await fetch(this.config.baseUrl + pathname, {
            method: 'POST',
            body: qs.stringify(data, { encode: false }),
            ...httpRest,
            signal: (_b = httpRest.signal) !== null && _b !== void 0 ? _b : (timeout !== undefined ? AbortSignal.timeout(timeout) : undefined),
        });
        const parsed = await res.text()
            .then(data => preprocessor ? preprocessor(data) : data)
            .then(data => qs.parse(data, { decoder: decodeURIComponent }));
        if (!res.ok || this.isError(parsed)) {
            throw new errors_1.BadRequest(`Bad Request: ${pathname}`).
                setResponse(res).parseError(parsed);
        }
        return parsed;
    }
    isError(res) {
        return !(res !== undefined && res.ErrCode === undefined);
    }
}
exports.default = Client;
