import * as qs from 'qs'
import {BadRequest} from './errors'
import {Config} from './config.type'
import {buildByEnv, defaults} from './config'
import {UnknownParams} from './client.type'

export default class Client {
  public config: Config

  constructor(config: Config = {}) {
    this.config = {
      ...defaults,
      ...config,
      ...buildByEnv(),
      http: {
        ...defaults.http,
        ...config.http,
        ...buildByEnv().http
      }
    }
  }

  public async post<T, U>(
    pathname: string,
    data: T,
    preprocessor?: (data: string) => string
  ): Promise<U> {
    const {timeout, ...httpRest} = this.config.http ?? {}
    const res: Response = await fetch(this.config.baseUrl + pathname, {
      method: 'POST',
      body: qs.stringify(data, {encode: false}),
      ...httpRest,
      signal: httpRest.signal ?? (timeout !== undefined ? AbortSignal.timeout(timeout) : undefined),
    })

    const parsed: any = await res.text()
      .then(data => preprocessor ? preprocessor(data) : data)
      .then(data => qs.parse(data, { decoder: decodeURIComponent }))

    if (!res.ok || this.isError(parsed)) {
      throw new BadRequest(`Bad Request: ${pathname}`) .
        setResponse(res).parseError(parsed)
    }

    return parsed as U
  }

  public isError(res: UnknownParams): boolean {
    return !(res !== undefined && res.ErrCode === undefined)
  }
}
