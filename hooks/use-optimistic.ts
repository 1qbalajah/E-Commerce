"use client"

import { useReducer, useCallback } from "react"

interface OptimisticState<T> {
  current: T
  pending: T | null
  isPending: boolean
}

type OptimisticAction<T> =
  | { type: "OPTIMISTIC_UPDATE"; payload: T }
  | { type: "SUCCESS" }
  | { type: "ERROR"; payload: T }

function optimisticReducer<T>(state: OptimisticState<T>, action: OptimisticAction<T>): OptimisticState<T> {
  switch (action.type) {
    case "OPTIMISTIC_UPDATE":
      return {
        current: state.current,
        pending: action.payload,
        isPending: true,
      }
    case "SUCCESS":
      return {
        current: state.pending || state.current,
        pending: null,
        isPending: false,
      }
    case "ERROR":
      return {
        current: action.payload,
        pending: null,
        isPending: false,
      }
    default:
      return state
  }
}

export function useOptimistic<T>(initialValue: T) {
  const [state, dispatch] = useReducer(optimisticReducer<T>, {
    current: initialValue,
    pending: null,
    isPending: false,
  })

  const optimisticUpdate = useCallback(
    (newValue: T, asyncAction: () => Promise<void>) => {
      dispatch({ type: "OPTIMISTIC_UPDATE", payload: newValue })

      asyncAction()
        .then(() => {
          dispatch({ type: "SUCCESS" })
        })
        .catch(() => {
          dispatch({ type: "ERROR", payload: state.current })
        })
    },
    [state.current],
  )

  return {
    value: state.pending !== null ? state.pending : state.current,
    isPending: state.isPending,
    optimisticUpdate,
  }
}
