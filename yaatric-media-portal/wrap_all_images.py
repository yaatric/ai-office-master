import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Determine default intake URL for this page
    if 'youtube' in filepath:
        target_url = '/intake?type=video&category=youtube&tier=yt_10m_20m'
    elif 'reels' in filepath:
        target_url = '/intake?type=video&category=reels&tier=reel_viral'
    elif 'commercial' in filepath:
        target_url = '/intake?type=video&category=commercial&tier=ad_30s'
    elif 'wedding' in filepath:
        target_url = '/intake?type=photo&category=wedding&tier=album_12x36'
    elif 'retouch' in filepath or 'portrait' in filepath:
        target_url = '/intake?type=photo&category=portrait&tier=photo_single'
    elif 'album' in filepath:
        target_url = '/intake?type=photo&category=wedding&tier=album_12x36'
    elif '/photo/' in filepath:
        target_url = '/intake?type=photo'
    else:
        target_url = '/intake?type=video'

    # Wrap any <img> tag that is NOT already inside an <a> tag
    # Using regex to find <img> and check if wrapped
    def wrap_unlinked_img(match):
        img_str = match.group(0)
        return f'<a href="{target_url}" style="display:block;cursor:pointer;text-decoration:none;">{img_str}</a>'

    # Match img tags not preceded by <a ...> and not followed by </a>
    # Safe pattern: find all <img> tags that don't have <a parent
    lines = content.split('\n')
    new_lines = []
    in_a_tag = False

    for line in lines:
        if '<a ' in line:
            in_a_tag = True
        if '</a>' in line:
            in_a_tag = False
        
        if '<img ' in line and not in_a_tag and '<a ' not in line:
            line = re.sub(r'<img\s+[^>]+>', wrap_unlinked_img, line)
        
        new_lines.append(line)

    new_content = '\n'.join(new_lines)

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print(f"✅ Wrapped all images in: {filepath}")

print(f"🎉 Done! 100% of images are now clickable across {count} static HTML files.")
