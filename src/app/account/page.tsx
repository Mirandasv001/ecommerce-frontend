import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AccountPage } from "./AccountPage";
import { serverApiFetch } from "@/lib/api";
import { AUTH_COOKIE_NAME } from "@/types/auth";
import type { User } from "@/types/auth";
import type { Order } from "@/types/order";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description: "Gestiona tu cuenta, pedidos, direcciones y preferencias.",
};

async function fetchAccountData(): Promise<{ user: User | null; orders: Order[] }> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    redirect("/login?callbackUrl=/account");
  }

  try {
    const [userResult, ordersResult] = await Promise.all([
      serverApiFetch<{ user: User }>("/me", {
        cookies: `auth_token=${token}`,
        headers: { Authorization: `Bearer ${token}` },
      }),
      serverApiFetch<{ data: Order[] }>("/orders", {
        cookies: `auth_token=${token}`,
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    return {
      user: userResult.user,
      orders: ordersResult.data || [],
    };
  } catch {
    return { user: null, orders: [] };
  }
}

export default async function AccountPageRoute(): Promise<React.ReactNode> {
  const { user, orders } = await fetchAccountData();

  return (
    <AccountPage initialUser={user} initialOrders={orders} />
  );
}
