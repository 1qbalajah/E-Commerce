"use client"

import { useEffect, useReducer, useCallback } from "react"

interface State<T> {
  data: T | null
  isLoading: boolean
  error: Error | null
}

type Action<T> = { type: "LOADING" } | { type: "SUCCESS"; payload: T } | { type: "ERROR"; payload: Error }

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case "LOADING":
      return { ...state, isLoading: true, error: null }
    case "SUCCESS":
      return { data: action.payload, isLoading: false, error: null }
    case "ERROR":
      return { ...state, isLoading: false, error: action.payload }
    default:
      return state
  }
}

interface UseFetchAdvancedOptions {
  immediate?: boolean
  dependencies?: unknown[]
}

export function useFetchAdvanced<T>(url: string, options: UseFetchAdvancedOptions = {}) {
  const { immediate = true, dependencies = [url] } = options

  const [state, dispatch] = useReducer(reducer<T>, {
    data: null,
    isLoading: immediate,
    error: null,
  })

  const execute = useCallback(async () => {
    dispatch({ type: "LOADING" })
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      dispatch({ type: "SUCCESS", payload: data })
    } catch (error) {
      dispatch({
        type: "ERROR",
        payload: error instanceof Error ? error : new Error("Unknown error"),
      })
    }
  }, [url])

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, dependencies)

  return {
    data: state.data,
    isLoading: state.isLoading,
    error: state.error,
    refetch: execute,
  }
}
