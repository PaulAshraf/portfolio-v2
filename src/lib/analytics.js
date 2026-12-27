// PostHog wrapper. The library is loaded in its own chunk once the browser is
// idle, so it never delays rendering or navigation. Without a token every
// function here is a no-op and nothing is downloaded.
//
// Cookieless mode stores nothing in the browser, so no consent banner is
// needed for it. It must also be enabled in the PostHog project settings,
// otherwise PostHog discards the events.

const token = process.env.NEXT_PUBLIC_POSTHOG_TOKEN
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST

export const analyticsEnabled = Boolean(token && host)

let client = null
let loading = false
let failed = false
let queue = []

// PostHog always stamps pageviews with the title at send time, which is wrong
// for pageviews that were queued before a route change.
function restoreQueuedTitle(event) {
  let { queued_title: title, ...properties } = event.properties
  return title ? { ...event, properties: { ...properties, title } } : event
}

async function load() {
  try {
    let { default: posthog } = await import('posthog-js/dist/module.slim')

    posthog.init(token, {
      api_host: host,
      defaults: '2026-08-30',
      cookieless_mode: 'always',
      person_profiles: 'never',
      before_send: restoreQueuedTitle,

      // Pageviews are sent from useAnalytics, after Next has updated the title.
      capture_pageview: false,
      capture_pageleave: true,

      // Only the events in this repo: no autocapture, replay, surveys or flags.
      autocapture: false,
      rageclick: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_heatmaps: false,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
    })

    client = posthog
    queue.forEach((args) => client.capture(...args))
  } catch {
    // Blocked or offline: the site works the same without analytics.
    failed = true
  }
  queue = []
}

export function startAnalytics() {
  if (!analyticsEnabled || loading) return
  loading = true

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(load, { timeout: 3000 })
  } else {
    window.setTimeout(load, 1000)
  }
}

function capture(event, properties, options) {
  if (!analyticsEnabled || failed) return

  if (client) {
    client.capture(event, properties, options)
    return
  }

  // Keep the page and time the event happened on, not those of the later flush.
  queue.push([
    event,
    {
      $current_url: window.location.href,
      $pathname: window.location.pathname,
      queued_title: document.title,
      ...properties,
    },
    { ...options, timestamp: new Date() },
  ])
}

let lastPathname = null

export function trackPageview() {
  let { pathname } = window.location
  if (pathname === lastPathname) return
  lastPathname = pathname
  capture('$pageview')
}

export function trackArticleRead(properties) {
  capture('article_read', properties)
}

const siteHost = (hostname) => hostname.replace(/^www\./, '')

// One listener on the document covers every link, including those in MDX posts.
export function trackLinkClick(event) {
  // `auxclick` also fires for the right button; only the middle one opens links.
  if (event.type === 'auxclick' && event.button !== 1) return

  let link = event.target.closest?.('a[href]')
  if (!link) return

  // The click may unload the page, so send right away with a beacon.
  let options = { send_instantly: true, transport: 'sendBeacon' }

  if (link.protocol === 'mailto:') {
    capture('contact_clicked', { method: 'email' }, options)
  } else if (!/^https?:$/.test(link.protocol)) {
    return
  } else if (siteHost(link.hostname) !== siteHost(window.location.hostname)) {
    capture(
      'outbound_link_clicked',
      {
        url: link.href,
        domain: siteHost(link.hostname),
        text: link.textContent.trim().slice(0, 100),
      },
      options
    )
  } else if (link.pathname.endsWith('_cv.pdf')) {
    capture('cv_downloaded', {}, options)
  }
}
