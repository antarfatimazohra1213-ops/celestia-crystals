import { useEffect, useRef } from "react";
import type { CustomerOrderStatusValue } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";

export function useOrderStatusNotice(
  reference: string | undefined,
  status: CustomerOrderStatusValue | undefined,
): void  {
  const previous = useRef<{ reference: string; status: CustomerOrderStatusValue } | null>(null);
  const { toast } = useToast();
  const { t } = useI18n();

  useEffect((): void  => {
    if (!((reference) !== undefined && (reference) !== "") || !status) {return;}
    if (previous.current?.reference === reference && previous.current.status !== status) {
      toast({
        title: `${t.orders.orderReference}: ${reference}`,
        description: `${t.orders.updateStatus}: ${t.orders[status]}`,
      });
    }
    previous.current = { reference, status };
  }, [reference, status, t, toast]);
}
