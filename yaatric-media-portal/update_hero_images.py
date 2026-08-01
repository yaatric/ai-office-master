import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Determine default intake URL for this page
    if 'youtube' in filepath:
        default_url = '/intake?type=video&category=youtube&tier=yt_10m_20m'
    elif 'reels' in filepath:
        default_url = '/intake?type=video&category=reels&tier=reel_viral'
    elif 'commercial' in filepath:
        default_url = '/intake?type=video&category=commercial&tier=ad_30s'
    elif 'wedding' in filepath:
        default_url = '/intake?type=photo&category=wedding&tier=album_12x36'
    elif 'retouch' in filepath or 'portrait' in filepath:
        default_url = '/intake?type=photo&category=portrait&tier=photo_single'
    elif 'batch' in filepath:
        default_url = '/intake?type=photo&category=batch&tier=photo_batch_20'
    elif 'ecom' in filepath or 'ecommerce' in filepath:
        default_url = '/intake?type=photo&category=ecommerce&tier=photo_ecom'
    elif 'album' in filepath:
        default_url = '/intake?type=photo&category=wedding&tier=album_12x36'
    elif '/photo/' in filepath:
        default_url = '/intake?type=photo&category=portrait&tier=photo_single'
    else:
        default_url = '/intake?type=video&category=youtube&tier=yt_10m_20m'

    # Update generic /intake links to include category query params
    # 1. Update Reels links
    new_content = re.sub(
        r'href="/intake(?:\?[^"]*)?"([^>]*>[\s\S]*?(?:reels|shorts|tiktok)[\s\S]*?</a>)',
        r'href="/intake?type=video&category=reels&tier=reel_viral"\1',
        content,
        flags=re.IGNORECASE
    )

    # 2. Update Commercial links
    new_content = re.sub(
        r'href="/intake(?:\?[^"]*)?"([^>]*>[\s\S]*?(?:commercial|brand|ad)[\s\S]*?</a>)',
        r'href="/intake?type=video&category=commercial&tier=ad_30s"\1',
        new_content,
        flags=re.IGNORECASE
    )

    # 3. Update Wedding links
    new_content = re.sub(
        r'href="/intake(?:\?[^"]*)?"([^>]*>[\s\S]*?(?:wedding|album|lay-flat)[\s\S]*?</a>)',
        r'href="/intake?type=photo&category=wedding&tier=album_12x36"\1',
        new_content,
        flags=re.IGNORECASE
    )

    # 4. Update Portrait / Retouch links
    new_content = re.sub(
        r'href="/intake(?:\?[^"]*)?"([^>]*>[\s\S]*?(?:portrait|skin|retouch)[\s\S]*?</a>)',
        r'href="/intake?type=photo&category=portrait&tier=photo_single"\1',
        new_content,
        flags=re.IGNORECASE
    )

    # 5. Fallback generic /intake links to page default_url
    new_content = re.sub(
        r'href="/intake"',
        f'href="{default_url}"',
        new_content
    )

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print(f"✅ Updated explicit category query params in: {filepath}")

print(f"🎉 Done! Successfully updated category linkage across {count} static HTML landing page files.")
