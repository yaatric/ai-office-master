export interface StudioTarget {
  route: string
  label: string
  fallback: boolean
}

/**
 * Single source of truth resolver mapping (orderId, type, category) -> Studio Workspace URL.
 * NEVER returns null, NEVER throws exception, ALWAYS returns valid StudioTarget object.
 */
export function resolveStudioTarget(
  orderId: string,
  type: string,
  category: string
): StudioTarget {
  const normCategory = (category || '').toLowerCase().trim()
  const normType = (type || '').toLowerCase().trim()

  // 1. VIDEO TYPE RESOLUTION
  if (normType === 'video') {
    const sceneBasedCategories = ['film', 'documentary', 'wedding_film', 'narrative', 'short_film']
    const simpleVideoCategories = ['youtube', 'reels', 'commercial', 'podcast', 'corporate', 'tutorial', 'vlog', 'music_video']

    if (sceneBasedCategories.includes(normCategory)) {
      return {
        route: `/project/${orderId}/scene/s1/upload`,
        label: 'Video — Scene Upload',
        fallback: false,
      }
    }

    const isKnownSimple = simpleVideoCategories.includes(normCategory)
    return {
      route: `/project/${orderId}/upload`,
      label: 'Video',
      fallback: !isKnownSimple,
    }
  }

  // 2. PHOTO TYPE RESOLUTION
  if (normType === 'photo') {
    const explicitAlbumCats = ['album', 'wedding', 'pre_wedding', 'album_scan']
    const explicitFlexCats = ['flex', 'flex-design', 'ecommerce', 'real_estate', 'food', 'product']
    const explicitRetouchCats = ['portrait', 'retouch', 'fashion', 'passport', 'family', 'travel', 'social_media']

    if (explicitAlbumCats.includes(normCategory)) {
      return {
        route: `/photo/workspace/album?orderId=${orderId}`,
        label: 'Photo',
        fallback: false,
      }
    }

    if (explicitFlexCats.includes(normCategory)) {
      return {
        route: `/photo/workspace/flex?orderId=${orderId}`,
        label: 'Photo',
        fallback: false,
      }
    }

    const isExplicitRetouch = explicitRetouchCats.includes(normCategory)
    return {
      route: `/photo/workspace/retouch?orderId=${orderId}`,
      label: 'Photo',
      fallback: !isExplicitRetouch,
    }
  }

  // 3. GLOBAL UNKNOWN TYPE SAFETY FALLBACK
  return {
    route: `/orders`,
    label: 'Dashboard',
    fallback: true,
  }
}
