import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { randomFillSync } from 'node:crypto'
import { PAGE_BOOTSTRAP_SOURCE } from '../src/page-bootstrap.ts'

type BootEnv = Record<string, unknown> & {
  Object: ObjectConstructor
  Function: FunctionConstructor
  Error: ErrorConstructor
  TypeError: TypeErrorConstructor
  Uint8Array: Uint8ArrayConstructor
  AbortController: typeof AbortController
  AbortSignal: Record<string, unknown>
  crypto?: Record<string, unknown>
}

function bootPage(init?: (env: BootEnv) => void): BootEnv {
  const env: BootEnv = {
    Object,
    Function,
    Error,
    TypeError,
    Uint8Array,
    AbortController,
    AbortSignal: {},
    crypto: {
      getRandomValues(arr: Uint8Array) {
        return randomFillSync(arr)
      },
    },
  }
  env.globalThis = env
  init?.(env)
  vm.createContext(env)
  vm.runInContext(PAGE_BOOTSTRAP_SOURCE, env)
  return env
}

describe('page bootstrap', () => {
  it('does not contain a script closer that would break the index tap', () => {
    assert.equal(PAGE_BOOTSTRAP_SOURCE.includes('</script>'), false)
  })

  it('does not wrap __ModuleLoader__ or set legacy trust globals', () => {
    const loader = { load: () => undefined }
    const env = bootPage((sandbox) => {
      sandbox.__ModuleLoader__ = loader
    })
    assert.equal(env.__ModuleLoader__, loader)
    assert.equal(Object.getOwnPropertyDescriptor(env, '__ModuleLoader__')?.set, undefined)
    assert.equal(env.__DSH_FULL_REMOTE_TRUSTED__, undefined)
    assert.equal(env.__DSH_FULL_REMOTE_BOOTSTRAP_FAILED__, undefined)
  })

  it('polyfills crypto.randomUUID with valid RFC 4122 v4 UUIDs when missing', () => {
    const env = bootPage()
    const uuid = (env.crypto as { randomUUID: () => string }).randomUUID()
    assert.match(uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('falls back to assignment when crypto.randomUUID cannot be defined, and preserves existing implementations', () => {
    const existing = () => '00000000-0000-4000-8000-000000000000'
    const envExisting = bootPage((sandbox) => {
      sandbox.crypto = {
        getRandomValues: (arr: Uint8Array) => randomFillSync(arr),
        randomUUID: existing,
      }
    })
    assert.equal((envExisting.crypto as { randomUUID: () => string }).randomUUID, existing)

    const envAssign = bootPage((sandbox) => {
      const define = Object.defineProperty
      sandbox.Object = new Proxy(Object, {
        get(target, prop, receiver) {
          if (prop === 'defineProperty') {
            return (obj: object, key: PropertyKey, desc: PropertyDescriptor) => {
              if (key === 'randomUUID') throw new Error('defineProperty blocked')
              return define(obj, key, desc)
            }
          }
          return Reflect.get(target, prop, receiver)
        },
      })
      sandbox.crypto = {
        getRandomValues: (arr: Uint8Array) => randomFillSync(arr),
      }
    })
    const uuid = (envAssign.crypto as { randomUUID: () => string }).randomUUID()
    assert.match(uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('polyfills AbortSignal.any for pre-aborted and dynamically aborted signals', () => {
    const env = bootPage()
    const any = env.AbortSignal.any as (signals: AbortSignal[]) => AbortSignal
    assert.equal(typeof any, 'function')

    const already = new AbortController()
    already.abort()
    assert.equal(any([already.signal]).aborted, true)

    const a = new AbortController()
    const b = new AbortController()
    const combined = any([a.signal, b.signal])
    assert.equal(combined.aborted, false)
    b.abort()
    assert.equal(combined.aborted, true)
  })

  it('executes safely in strict mode without modifying an existing AbortSignal.any', () => {
    const nativeAny = () => new AbortController().signal
    const env: BootEnv = {
      Object,
      Function,
      Error,
      TypeError,
      Uint8Array,
      AbortController,
      AbortSignal: { any: nativeAny },
    }
    env.globalThis = env
    vm.createContext(env)
    vm.runInContext(`"use strict"; ${PAGE_BOOTSTRAP_SOURCE}`, env)
    assert.equal(env.AbortSignal.any, nativeAny)
  })
})
