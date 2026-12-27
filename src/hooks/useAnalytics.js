import { useEffect } from 'react'
import { useRouter } from 'next/router'

import {
  analyticsEnabled,
  startAnalytics,
  trackArticleRead,
  trackLinkClick,
  trackPageview,
} from '@/lib/analytics'

// Site-wide tracking, mounted once in _app.
export function useAnalytics() {
  let { asPath } = useRouter()

  // next/head sets document.title in a child effect. Effects in _app run after
  // it, so the pageview gets the new title; `routeChangeComplete` is too early.
  useEffect(() => {
    if (analyticsEnabled) trackPageview()
  }, [asPath])

  useEffect(() => {
    if (!analyticsEnabled) return

    startAnalytics()

    document.addEventListener('click', trackLinkClick, true)
    document.addEventListener('auxclick', trackLinkClick, true)

    return () => {
      document.removeEventListener('click', trackLinkClick, true)
      document.removeEventListener('auxclick', trackLinkClick, true)
    }
  }, [])
}

const WORDS_PER_MINUTE = 240
const MIN_READ_SECONDS = 10

// An article counts as read, once per visit to it, when the reader reached the
// end of the text and had the page visible for at least a quarter of its
// estimated reading time. That leaves out people who only scroll through.
export function useArticleRead({ proseRef, endRef, slug, section }) {
  useEffect(() => {
    if (!analyticsEnabled) return

    let words = proseRef.current.textContent.trim().split(/\s+/).length
    let readingSeconds = (words / WORDS_PER_MINUTE) * 60
    let requiredSeconds = Math.max(MIN_READ_SECONDS, readingSeconds / 4)

    let visibleSeconds = 0
    let reachedEnd = false

    let observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      reachedEnd = true
      observer.disconnect()
      check()
    })
    observer.observe(endRef.current)

    let timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      visibleSeconds += 1
      check()
    }, 1000)

    function stop() {
      observer.disconnect()
      window.clearInterval(timer)
    }

    function check() {
      if (!reachedEnd || visibleSeconds < requiredSeconds) return
      stop()
      trackArticleRead({
        slug,
        section,
        word_count: words,
        seconds_visible: visibleSeconds,
      })
    }

    return stop
  }, [proseRef, endRef, slug, section])
}
