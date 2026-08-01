import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if '/admin' not in content:
        # Append low-contrast admin login link inside <footer>
        admin_link_html = ' · <a href="/admin" style="color:var(--text-secondary,#71717a);text-decoration:none;opacity:0.6;">Admin / Staff Login</a>'
        
        new_content = re.sub(
            r'(©\s*2026\s*Yaatric\s*Media[^<]*)',
            r'\1' + admin_link_html,
            content,
            flags=re.IGNORECASE
        )

        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            count += 1
            print(f"✅ Added Admin / Staff Login footer link in: {filepath}")

print(f"🎉 Done! Successfully added footer links across {count} static HTML files.")
