// A badge's image from the private "badges" bucket, through a short-lived
// link. While there is no image yet (still being made, or offline), a soft
// dashed circle shows instead, as "In progress" (PRD v2 FR-6.4).

import { useEffect, useState } from 'react';
import { badgeImageUrl } from '../remote/chapters';

// Links already fetched in this session, so each image is asked for once.
const urls = new Map<string, string>();

export function BadgeImage({ path, alt, size }: { path: string | null; alt: string; size: number }) {
  const [url, setUrl] = useState(path ? urls.get(path) ?? null : null);

  useEffect(() => {
    if (path && !urls.has(path)) {
      badgeImageUrl(path).then((link) => {
        if (link) {
          urls.set(path, link);
          setUrl(link);
        }
      });
    }
  }, [path]);

  return url ? (
    <img className="badge-image" src={url} alt={alt} width={size} height={size} />
  ) : (
    <span className="badge-image badge-image-pending" style={{ width: size, height: size }} aria-label={alt} />
  );
}
