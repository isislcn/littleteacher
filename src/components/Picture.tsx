import { Icon } from './Icon';

/**
 * A topic picture. "picture" in content is either an icon id ("bread") or a file under
 * public/pictures ("bakery/bun.png"). Files are served from this site only.
 */
export function Picture({ id, size = 64, color = 'currentColor', label }: { id: string; size?: number; color?: string; label?: string }) {
  if (/[./]/.test(id)) {
    return <img src={`${import.meta.env.BASE_URL}pictures/${id}`} width={size} height={size} alt={label ?? ''} style={{ objectFit: 'contain' }} />;
  }
  return <Icon name={id} size={size} color={color} label={label} />;
}
