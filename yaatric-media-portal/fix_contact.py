with open('/home/ubuntu/agency_portal/public/contact.html', 'r', encoding='utf-8') as f:
    html = f.read()

target = '<h3 style="color:var(--text-primary);margin-bottom:12px">Direct Contact</h3>'
replacement = '<h3 style="color:var(--text-primary);margin-bottom:12px">Direct Contact</h3>\n                <p style="color:var(--text-secondary);margin-bottom:8px">✉️ <strong>Email:</strong> yaatric@gmail.com</p>'

if target in html:
    new_html = html.replace(target, replacement)
    with open('/home/ubuntu/agency_portal/public/contact.html', 'w', encoding='utf-8') as f:
        f.write(new_html)
    print("✅ Successfully updated contact.html with email: yaatric@gmail.com and zero phone number.")
