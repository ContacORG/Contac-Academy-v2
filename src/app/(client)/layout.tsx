import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/impersonation";
import { getSupportSettings } from "@/lib/support";
import { getNotifications } from "@/lib/notifications";
import { ClientShell } from "@/components/client/client-shell";
import { SupportWidget } from "@/components/support-widget";

export default async function ClientAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getEffectiveSession();
  const userId = session?.userId;

  const [support, user] = await Promise.all([
    getSupportSettings(),
    userId
      ? prisma.user.findUnique({
          where: { id: userId },
          select: { companyName: true, notificationsCheckedAt: true },
        })
      : null,
  ]);

  const notifications = userId
    ? await getNotifications(userId, user?.notificationsCheckedAt ?? null)
    : { items: [], unreadCount: 0 };

  return (
    <ClientShell
      userName={session?.name ?? "Cliente"}
      companyName={user?.companyName ?? null}
      notifications={notifications.items}
      unreadCount={notifications.unreadCount}
      isImpersonating={session?.isImpersonating ?? false}
      adminName={session?.adminName}
    >
      {children}
      <SupportWidget
        whatsappNumber={support.whatsappNumber}
        phoneNumber={support.phoneNumber}
        email={support.email}
        businessHours={support.businessHours}
        message={support.message}
      />
    </ClientShell>
  );
}
