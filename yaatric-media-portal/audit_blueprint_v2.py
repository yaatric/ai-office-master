import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content

    # 1. Update Header 'Client Portal' button link to /orders
    # Matches <div class="nav-actions"> ... <a href="..." ...>Client Portal</a>
    new_content = re.sub(
        r'(<div[^>]*class="[^"]*nav-actions[^"]*"[^>]*>\s*<a\s+href=")[^"]*(">[^<]*Client Portal</a>)',
        r'\1/orders\2',
        new_content,
        flags=re.IGNORECASE
    )

    # Backup pattern match for any Client Portal nav action link
    new_content = re.sub(
        r'<a\s+href="[^"]*intake[^"]*"([^>]*class="[^"]*btn[^"]*"[^>]*>\s*Client Portal\s*</a>)',
        r'<a href="/orders"\1',
        new_content,
        flags=re.IGNORECASE
    )

    # 2. Verify footer Admin / Staff Login link points to /admin
    if '/admin' not in new_content:
        admin_link_html = ' · <a href="/admin" style="color:var(--text-secondary,#71717a);text-decoration:none;opacity:0.6;">Admin / Staff Login</a>'
        new_content = re.sub(
            r'(©\s*2026\s*Yaatric\s*Media[^<]*)',
            r'\1' + admin_link_html,
            new_content,
            flags=re.IGNORECASE
        )

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print(f"✅ Blueprint v2.0 Applied to: {filepath}")

print(f"🎉 Done! Successfully updated navigation links across {count} static HTML files.")
