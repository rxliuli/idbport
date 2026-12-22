import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { reviewPrompt } from './review'

const DAY_MS = 24 * 60 * 60 * 1000
const T0 = Date.UTC(2026, 11, 22, 12, 0, 0)

function createMockBrowser() {
  const localStore: Record<string, unknown> = {}
  const syncStore: Record<string, unknown> = {}
  const listeners = new Set<
    (changes: Record<string, { newValue?: unknown }>, areaName: string) => void
  >()

  const makeArea = (store: Record<string, unknown>, areaName: string) => ({
    async get(keys?: string | string[] | Record<string, unknown> | null) {
      if (keys == null) return { ...store }
      const list = Array.isArray(keys)
        ? keys
        : typeof keys === 'string'
          ? [keys]
          : Object.keys(keys)
      const out: Record<string, unknown> = {}
      for (const k of list) {
        if (k in store) out[k] = store[k]
      }
      return out
    },
    async set(items: Record<string, unknown>) {
      const changes: Record<string, { newValue?: unknown }> = {}
      for (const [k, v] of Object.entries(items)) {
        store[k] = v
        changes[k] = { newValue: v }
      }
      for (const fn of listeners) fn(changes, areaName)
    },
    async remove(keys: string | string[]) {
      const changes: Record<string, { newValue?: unknown }> = {}
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        delete store[k]
        changes[k] = {}
      }
      for (const fn of listeners) fn(changes, areaName)
    },
  })

  return {
    localStore,
    syncStore,
    browser: {
      runtime: {
        id: 'kmpakemocjdhfcpfggpodkjhmjibhhhm',
        getURL: (p: string) =>
          `chrome-extension://kmpakemocjdhfcpfggpodkjhmjibhhhm/${p}`,
      },
      storage: {
        local: makeArea(localStore, 'local'),
        sync: makeArea(syncStore, 'sync'),
        onChanged: {
          addListener: (
            fn: (
              changes: Record<string, { newValue?: unknown }>,
              areaName: string,
            ) => void,
          ) => listeners.add(fn),
          removeListener: (
            fn: (
              changes: Record<string, { newValue?: unknown }>,
              areaName: string,
            ) => void,
          ) => listeners.delete(fn),
        },
      },
    },
  }
}

describe('idbport reviewPrompt', () => {
  let mock: ReturnType<typeof createMockBrowser>
  const originalBrowser = (globalThis as Record<string, unknown>).browser

  beforeEach(() => {
    mock = createMockBrowser()
    ;(globalThis as Record<string, unknown>).browser = mock.browser
    reviewPrompt.resetSessionCache()
  })

  afterEach(() => {
    if (originalBrowser === undefined) {
      delete (globalThis as Record<string, unknown>).browser
    } else {
      ;(globalThis as Record<string, unknown>).browser = originalBrowser
    }
  })

  it('unlocks immediately on day 0 after 1 completed export/import action', async () => {
    await reviewPrompt.ensureInstalled(T0)
    expect((await reviewPrompt.getMeta(T0)).visible).toBe(false)

    await reviewPrompt.recordAction(T0 + 5_000)
    expect(await reviewPrompt.getMeta(T0 + 5_000)).toMatchObject({
      visible: true,
      canSnooze: true,
      actions: 1,
      browser: 'chrome',
      reviewUrl:
        'https://chromewebstore.google.com/detail/kmpakemocjdhfcpfggpodkjhmjibhhhm/reviews',
    })
  })

  it('snoozes 14 days on 1st close and dismisses permanently on 2nd close', async () => {
    await reviewPrompt.ensureInstalled(T0)
    await reviewPrompt.recordAction(T0 + 1_000)

    await reviewPrompt.snooze(T0 + 2_000)
    expect((await reviewPrompt.getMeta(T0 + 13 * DAY_MS)).visible).toBe(false)
    expect((await reviewPrompt.getMeta(T0 + 15 * DAY_MS)).visible).toBe(true)

    await reviewPrompt.snooze(T0 + 15 * DAY_MS)
    expect(mock.syncStore['extport-review-state']).toMatchObject({
      status: 'dismissed',
      snoozeCount: 2,
    })
    expect((await reviewPrompt.getMeta(T0 + 90 * DAY_MS)).visible).toBe(false)
  })

  it('resolves Edge, Firefox, and Safari store URLs', () => {
    ;(globalThis as Record<string, unknown>).browser = {
      ...mock.browser,
      runtime: {
        id: 'hbkndbebjhoeolinhoebndnkgnghfkmb',
        getURL: (p: string) =>
          `chrome-extension://hbkndbebjhoeolinhoebndnkgnghfkmb/${p}`,
      },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://microsoftedge.microsoft.com/addons/detail/hbkndbebjhoeolinhoebndnkgnghfkmb',
    )
    ;(globalThis as Record<string, unknown>).browser = {
      ...mock.browser,
      runtime: {
        id: 'idbport@rxliuli.com',
        getURL: (p: string) => `moz-extension://uuid/${p}`,
      },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://addons.mozilla.org/en-US/firefox/addon/idbport/reviews/',
    )
    ;(globalThis as Record<string, unknown>).browser = {
      ...mock.browser,
      runtime: {
        id: 'com.rxliuli.IDBPort',
        getURL: (p: string) => `safari-web-extension://uuid/${p}`,
      },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://apps.apple.com/app/id6746375879?action=write-review',
    )
  })
})
