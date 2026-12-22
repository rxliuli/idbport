import { createReviewPrompt } from '@extport/sdk/review'

export const FEEDBACK_URL = 'https://discord.gg/gFhKUthc88'

export const reviewPrompt = createReviewPrompt({
  urls: {
    chrome:
      'https://chromewebstore.google.com/detail/kmpakemocjdhfcpfggpodkjhmjibhhhm/reviews',
    edge: 'https://microsoftedge.microsoft.com/addons/detail/hbkndbebjhoeolinhoebndnkgnghfkmb',
    firefox: 'https://addons.mozilla.org/en-US/firefox/addon/idbport/reviews/',
    safari: 'https://apps.apple.com/app/id6746375879?action=write-review',
  },
  minInstallDays: 0,
  minActions: 1,
})
