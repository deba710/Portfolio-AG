import { useCallback, useEffect, useState } from 'react'
import { VERIFIED_LOCAL_REPOS, type ObservatoryRepo } from '../data/projects'
import {
  fetchBuildObservatoryRepos,
  type ObservatoryFeedResult,
  type ObservatorySource,
} from '../services/githubProjects'

interface SharedObservatoryState {
  source: ObservatorySource
  repos: ObservatoryRepo[]
  errorReason: string | null
  rateLimited: boolean
}

let sharedState: SharedObservatoryState = {
  source: 'loading',
  repos: VERIFIED_LOCAL_REPOS,
  errorReason: null,
  rateLimited: false,
}

let inFlightPromise: Promise<ObservatoryFeedResult> | null = null
const listeners = new Set<(next: SharedObservatoryState) => void>()

function publishState(next: SharedObservatoryState) {
  sharedState = next
  listeners.forEach((cb) => cb(next))
}

async function loadSharedFeed(forceRefresh = false) {
  if (forceRefresh) {
    publishState({
      ...sharedState,
      source: 'loading',
      errorReason: null,
      rateLimited: false,
    })
  }

  if (!inFlightPromise || forceRefresh) {
    inFlightPromise = fetchBuildObservatoryRepos({ forceRefresh }).finally(() => {
      inFlightPromise = null
    })
  }

  const result = await inFlightPromise
  publishState({
    source: result.source,
    repos: result.repos,
    errorReason: result.errorReason,
    rateLimited: result.rateLimited,
  })
}

/**
 * Shared React hook synchronizing live GitHub repository data (and loading / fallback /
 * empty states) across both the Projects section and Developer Universe World 03.
 */
export function useBuildObservatory() {
  const [state, setState] = useState<SharedObservatoryState>(sharedState)

  useEffect(() => {
    listeners.add(setState)
    if (sharedState.source === 'loading' && !inFlightPromise) {
      void loadSharedFeed(false)
    } else {
      queueMicrotask(() => setState((prev) => (prev === sharedState ? prev : sharedState)))
    }
    return () => {
      listeners.delete(setState)
    }
  }, [])

  const refresh = useCallback(() => {
    void loadSharedFeed(true)
  }, [])

  return {
    ...state,
    refresh,
  }
}
