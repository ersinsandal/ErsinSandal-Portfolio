import ftplib
import os
import sys

server = os.environ.get('FTP_SERVER', 'ftp.ersinsandal.com')
user = os.environ.get('FTP_USERNAME')
passwd = os.environ.get('FTP_PASSWORD')

if not user or not passwd:
    print("Error: Missing FTP_USERNAME or FTP_PASSWORD")
    sys.exit(1)

print(f"Connecting to {server} as {user}...")
ftp = ftplib.FTP(server, timeout=30)
ftp.login(user, passwd)
ftp.cwd('/public_html')

def upload_dir(local_dir):
    # Publish assets before HTML, and enable routing only after pages exist.
    def upload_order(item):
        if item == '.htaccess':
            return (4, item)
        if item == 'static' and os.path.isdir(os.path.join(local_dir, item)):
            return (0, item)
        if os.path.isdir(os.path.join(local_dir, item)):
            return (1, item)
        return (3 if item.endswith('.html') else 2, item)

    for item in sorted(os.listdir(local_dir), key=upload_order):
        local_path = os.path.join(local_dir, item)
        if os.path.isdir(local_path):
            try:
                ftp.mkd(item)
            except Exception:
                pass
            ftp.cwd(item)
            upload_dir(local_path)
            ftp.cwd('..')
        else:
            with open(local_path, 'rb') as f:
                ftp.storbinary(f'STOR {item}', f)
                print(f"Uploaded: {item} ({os.path.getsize(local_path)} bytes)")

upload_dir('dist')
ftp.quit()
print("[SUCCESS] Deploy completed successfully!")
