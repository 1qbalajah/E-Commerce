import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch user's orders with order items
    const { data: orders, error } = await supabase
      .from("orders")
      .select(
        `
        id,
        total_amount,
        status,
        created_at,
        order_items (
          id,
          product_id,
          quantity,
          price_at_purchase,
          product:product_id (
            name,
            image_url
          )
        )
        `,
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json(orders, { status: 200 })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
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

    const { cart_items, total_amount } = await request.json()

    if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
      return NextResponse.json({ error: "Cart items are required" }, { status: 400 })
    }

    if (!total_amount || total_amount < 0) {
      return NextResponse.json({ error: "Invalid total amount" }, { status: 400 })
    }

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total_amount,
        status: "completed",
      })
      .select()
      .single()

    if (orderError) throw orderError

    // Create order items from cart items
    const orderItemsData = cart_items.map(
      (item: {
        product_id: string
        quantity: number
        product: { price: number }
      }) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: item.product.price,
      }),
    )

    const { error: itemsError } = await supabase.from("order_items").insert(orderItemsData)

    if (itemsError) throw itemsError

    // Clear user's cart after successful order
    const { error: clearError } = await supabase.from("cart_items").delete().eq("user_id", user.id)

    if (clearError) throw clearError

    // Return the created order with items
    const { data: completedOrder, error: fetchError } = await supabase
      .from("orders")
      .select(
        `
        id,
        total_amount,
        status,
        created_at,
        order_items (
          id,
          product_id,
          quantity,
          price_at_purchase
        )
        `,
      )
      .eq("id", order.id)
      .single()

    if (fetchError) throw fetchError

    return NextResponse.json(completedOrder, { status: 201 })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
