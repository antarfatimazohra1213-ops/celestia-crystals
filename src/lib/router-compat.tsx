import { forwardRef } from 'react';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useParams as useRouterParams, useRouter, useRouterState } from "@tanstack/react-router";

/*
 * Small adapter that keeps the storefront's original link/location API
 * (href strings with query text) on top of TanStack Router.
 */
type NavigateOptions = { replace?: boolean };

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; replace?: boolean };

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, replace = false, onClick, target, ...rest },
  ref,
) {
  const router = useRouter();
  return (
    <a
      {...rest}
      ref={ref}
      href={href}
      target={target}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !isPlainLeftClick(event) || (target !== undefined && target !== "_self")) {
          return;
        }
        event.preventDefault();
        void router.navigate({ href, replace });
      }}
    />
  );
});

export function useLocation(): [string, (to: string, options?: NavigateOptions) => void] {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = (to: string, options?: NavigateOptions): void => {
    void router.navigate({ href: to, replace: options?.replace ?? false });
  };
  return [pathname, navigate];
}

export function useSearch(): string {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  return searchStr.startsWith("?") ? searchStr.slice(1) : searchStr;
}

export function useParams(): Record<string, string | undefined> {
  return useRouterParams({ strict: false });
}
