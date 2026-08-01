import glob
import re

files = glob.glob('/home/ubuntu/agency_portal/public/**/*.html', recursive=True)
count = 0

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content

    # 1. Update email address to yaatric@gmail.com
    new_content = re.sub(
        r'support@yaatricmedia\.com',
        'yaatric@gmail.com',
        new_content,
        flags=re.IGNORECASE
    )

    # 2. Remove phone / WhatsApp number lines completely
    new_content = re.sub(
        r'<p[^>]*>.*?WhatsApp.*?\+91\s*98765\s*43210.*?</p>',
        '',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    new_content = re.sub(
        r'<li[^>]*>.*?WhatsApp.*?\+91\s*98765\s*43210.*?</li>',
        '',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    new_content = re.sub(
        r'<div[^>]*class="[^"]*contact[^"]*"[^>]*>.*?WhatsApp.*?\+91\s*98765\s*43210.*?</div>',
        '',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    new_content = re.sub(
        r'💬\s*WhatsApp Inquiry:\s*\+91\s*98765\s*43210',
        '',
        new_content,
        flags=re.IGNORECASE
    )

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print(f"✅ Updated contact info in: {filepath}")

print(f"🎉 Successfully updated contact details across {count} static HTML files.")
