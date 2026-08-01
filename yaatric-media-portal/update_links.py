import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace all portal.html links to /intake or /orders
    new_content = re.sub(r'(\.\./)*portal\.html(\?[^\"]*)?', '/intake', content)
    new_content = re.sub(r'(\.\./)*admin\.html', '/admin', new_content)

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print(f"✅ Updated links in: {filepath}")

print(f"🎉 Done! Successfully updated {count} static HTML landing page files.")
