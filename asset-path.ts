export const basePath =
  process.env.NODE_ENV === "production" ? "/Cloud-kitchen" : "";

export function assetPath(path: string): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;

  const asset = `/${path.replace(/^\/+/, "")}`;
  if (
    !basePath ||
    asset === basePath ||
    asset.startsWith(`${basePath}/`)
  ) {
    return asset;
  }

  return `${basePath}${asset}`;
}
