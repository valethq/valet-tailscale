export interface TailscaleConfig {
  /** "serve" (tailnet only) or "funnel" (public internet). Default "serve". */
  mode?: "serve" | "funnel";
  /** Tailnet-side HTTPS port. Default 443. */
  httpsPort?: number;
  /** Upstream to serve: a port, host:port, URL or unix: socket. Nothing is served until it is set. */
  target?: string;
  /** CLI command, may include args (e.g. "sudo tailscale"). Default "tailscale". */
  command?: string;
}

export interface Resolved {
  mode: "serve" | "funnel";
  httpsPort: number;
  target: string | undefined;
  command: string[];
}

// Settings are config (12.1): core fills in the manifest's defaults; these fallbacks only matter without it.

export function normalizeTarget(target: string): string {
  if (/^\d+$/.test(target)) return `http://127.0.0.1:${target}`;
  if (target.startsWith("unix:") || target.includes("://")) return target;
  return `http://${target}`;
}

export function resolve(config: TailscaleConfig | undefined): Resolved {
  const target = config?.target?.trim();
  return {
    mode: config?.mode ?? "serve",
    httpsPort: config?.httpsPort ?? 443,
    target: target ? normalizeTarget(target) : undefined,
    command: (config?.command ?? "tailscale").split(/\s+/).filter(Boolean),
  };
}

export function same(a: Resolved, b: Resolved): boolean {
  return (
    a.mode === b.mode &&
    a.httpsPort === b.httpsPort &&
    a.target === b.target &&
    a.command.join(" ") === b.command.join(" ")
  );
}
