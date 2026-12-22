import { reviewPrompt } from '@/lib/review'

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    void reviewPrompt.ensureInstalled()
  })
  browser.runtime.setUninstallURL('https://forms.gle/VeEXcSUzG73wqu3M9')
  browser.action.onClicked.addListener(async (tab) => {
    const [script] = await browser.scripting.executeScript({
      target: { tabId: tab.id! },
      func: () => {
        if (document.querySelector('idb-port-ui')) {
          return true
        }
        return false
      },
    })
    if (script?.result) {
      browser.scripting.executeScript({
        target: { tabId: tab.id! },
        func: () => {
          document.dispatchEvent(new CustomEvent('dialog:toggle'))
        },
      })
    } else {
      await browser.scripting.executeScript({
        target: { tabId: tab.id! },
        files: ['/content-scripts/injecte.js'],
      })
    }
  })
})
