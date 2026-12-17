import type { ClientConfig, ILoginFlowsResponse, LoginFlow, UIAFlow } from 'matrix-js-sdk'

import { AuthType, MatrixError } from 'matrix-js-sdk'
import { AutoDiscovery, AutoDiscoveryAction, createClient } from 'matrix-js-sdk'

export async function getHomeserverConfig(homeserver: string) {
  return AutoDiscovery.findClientConfig(
    hasProtocol(homeserver, { acceptRelative: false }) ? homeserver : withoutProtocol(homeserver),
  )
}

export function isHomeserverValid(config: ClientConfig) {
  const { state } = config['m.homeserver']
  return state !== AutoDiscoveryAction.FAIL_ERROR && state !== AutoDiscoveryAction.FAIL_PROMPT
}

/**
 * @throws authErrors.REGISTRATION_DISABLED, MatrixError
 */
export async function getRegistrationFlows(homeserver: string) {
  const client = createTempClient(await resolveHomeserverBaseUrl(homeserver))

  const [err] = await attemptAsync(() => client.registerRequest({}))
  if (!(err instanceof MatrixError)) throw err

  const ssoFlow = getSSOFlow((await getLoginFlows(homeserver))?.flows ?? [])
    ? [{ stages: [AuthType.Sso] } satisfies UIAFlow]
    : []

  if (err.httpStatus === 403) {
    if (!ssoFlow.length) throw authErrors.REGISTRATION_DISABLED()
    return { flows: ssoFlow }
  }

  if (err.httpStatus !== 401 || !err.data?.flows) throw err

  return { flows: [...err.data.flows, ...ssoFlow], params: err.data.params, session: err.data.session }
}

export async function getLoginFlows(homeserver: string) {
  const config = await getHomeserverConfig(homeserver)
  const baseUrl = isHomeserverValid(config)
    ? (config['m.homeserver'].base_url ?? homeserver)
    : normalizeHomeserverUrl(homeserver)

  const client = createClient({ baseUrl })

  const [loginFlowsError, loginFlows] = await attemptAsync<ILoginFlowsResponse, Error>(() => client.loginFlows())
  if (loginFlowsError) {
    if (loginFlowsError instanceof TypeError && loginFlowsError.message.includes('URL'))
      throw authErrors.HOMESERVER_UNREACHABLE({ cause: loginFlowsError })
    throw loginFlowsError
  }

  return loginFlows
}

export function getAuthFlow(loginFlows: LoginFlow[], targetFlows: string[]) {
  return loginFlows.find(f => targetFlows.includes(f.type))
}

export function getPwFlow(loginFlows: LoginFlow[]) {
  return getAuthFlow(loginFlows, ['m.login.password'])
}

export function getSSOFlow(loginFlows: LoginFlow[]) {
  return getAuthFlow(loginFlows, ['m.login.sso', 'm.login.cas'])
}

export async function resolveHomeserverBaseUrl(baseUrl: string): Promise<string> {
  try {
    const homeserverConfig = await getHomeserverConfig(baseUrl)

    if (homeserverConfig['m.homeserver'].state !== AutoDiscoveryAction.SUCCESS) return normalizeHomeserverUrl(baseUrl)

    return homeserverConfig['m.homeserver'].base_url ?? baseUrl
  } catch (error) {
    throw authErrors.HOMESERVER_RESOLVE_FAILED({
      cause: isError(error) ? error : undefined,
      why: resolveErrorReason(error),
    })
  }
}

export function normalizeHomeserverUrl(input: string) {
  if (hasProtocol(input, { acceptRelative: false })) return input
  return withHttps(input)
}
