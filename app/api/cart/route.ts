import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch user's cart items with product details
    const { data: cartItems, error } = await supabase
      .from("cart_items")
      .select(
        `
        id,
        quantity,
        product:product_id (
          id,
          name,
          price,
          image_url,
          stock_quantity
        )
        `,
      )
      .eq("user_id", user.id)

    if (error) throw error

    return NextResponse.json(cartItems, { status: 200 })
  } catch (error) {
    console.error("Error fetching cart:", error)
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { product_id, quantity } = await request.json()

    if (!product_id || !quantity || quantity < 1) {
      return NextResponse.json({ error: "Invalid product_id or quantity" }, { status: 400 })
    }

    // Upsert cart item (insert or update if already exists)
    const { data: cartItem, error } = await supabase
      .from("cart_items")
      .upsert(
        {
          user_id: user.id,
          product_id,
          quantity,
        },
        { onConflict: "user_id,product_id" },
      )
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(cartItem, { status: 200 })
  } catch (error) {
    console.error("Error adding to cart:", error)
    return NextResponse.json({ error: "Failed to add item to cart" }, { status: 500 })
  }
}
