"use client"

import { useReducer, useCallback, useMemo } from "react"
import type { CartItem } from "@/lib/types"

interface CartState {
  items: CartItem[]
  isLoading: boolean
  error: string | null
}

type CartAction =
  | { type: "SET_ITEMS"; payload: CartItem[] }
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_CART" }

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "SET_ITEMS":
      return { ...state, items: action.payload, error: null }
    case "ADD_ITEM":
      return {
        ...state,
        items: [...state.items, action.payload],
        error: null,
      }
    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, quantity: action.payload.quantity } : item,
        ),
      }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      }
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_ERROR":
      return { ...state, error: action.payload }
    case "CLEAR_CART":
      return { ...state, items: [] }
    default:
      return state
  }
}

export function useCart() {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    isLoading: false,
    error: null,
  })

  const fetchCart = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true })
    try {
      const response = await fetch("/api/cart")
      if (response.status === 401) {
        dispatch({ type: "SET_ITEMS", payload: [] })
        return
      }
      if (!response.ok) throw new Error("Failed to fetch cart")
      const data = await response.json()
      dispatch({ type: "SET_ITEMS", payload: data })
    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload: error instanceof Error ? error.message : "An error occurred",
      })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }, [])

  const addToCart = useCallback(async (productId: string, quantity: number) => {
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, quantity }),
      })

      if (response.status === 401) {
        throw new Error("Please log in to add items to cart")
      }

      if (!response.ok) throw new Error("Failed to add to cart")
      const data = await response.json()
      dispatch({ type: "ADD_ITEM", payload: data })
    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload: error instanceof Error ? error.message : "An error occurred",
      })
    }
  }, [])

  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/cart/${cartItemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      })

      if (!response.ok) throw new Error("Failed to update quantity")
      dispatch({
        type: "UPDATE_QUANTITY",
        payload: { id: cartItemId, quantity },
      })
    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload: error instanceof Error ? error.message : "An error occurred",
      })
    }
  }, [])

  const removeFromCart = useCallback(async (cartItemId: string) => {
    try {
      const response = await fetch(`/api/cart/${cartItemId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to remove item")
      dispatch({ type: "REMOVE_ITEM", payload: cartItemId })
    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload: error instanceof Error ? error.message : "An error occurred",
      })
    }
  }, [])

  const total = useMemo(() => {
    return state.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity
    }, 0)
  }, [state.items])

  const itemCount = useMemo(() => {
    return state.items.reduce((sum, item) => sum + item.quantity, 0)
  }, [state.items])

  return {
    items: state.items,
    total,
    itemCount,
    isLoading: state.isLoading,
    error: state.error,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart: () => dispatch({ type: "CLEAR_CART" }),
  }
}
