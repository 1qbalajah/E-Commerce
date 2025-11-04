"use client"

import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import { useState } from "react"

interface ProductCardProps {
  product: Product
  onAddToCart: (productId: string, quantity: number) => Promise<void>
  isLoading?: boolean
}

export function ProductCard({ product, onAddToCart, isLoading }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)

  const handleAddToCart = async () => {
    setIsAdding(true)
    try {
      await onAddToCart(product.id, quantity)
      setQuantity(1)
    } finally {
      setIsAdding(false)
    }
  }

  const isOutOfStock = product.stock_quantity === 0

  return (
    <Card className="overflow-hidden flex flex-col h-full bg-card border border-border hover:shadow-lg transition-shadow">
      <div className="relative w-full h-64 bg-secondary">
        <Image src={product.image_url || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold text-lg">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-foreground line-clamp-2">{product.name}</h3>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{product.description}</p>
          <p className="text-xs text-muted-foreground mt-2 px-2 py-1 bg-muted w-fit rounded">{product.category}</p>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <div className="mb-4">
            <p className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">{product.stock_quantity} in stock</p>
          </div>

          {!isOutOfStock && (
            <div className="flex gap-2 items-center">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2 py-1 text-sm bg-secondary hover:bg-muted rounded"
                  disabled={isAdding}
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="px-2 py-1 text-sm bg-secondary hover:bg-muted rounded"
                  disabled={isAdding}
                >
                  +
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={isAdding || isLoading}
              >
                {isAdding ? "Adding..." : "Add to Cart"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
