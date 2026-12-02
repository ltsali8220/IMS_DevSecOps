#!/bin/bash

# Update Ubuntu repositories to HTTPS
if [ -f /etc/apt/sources.list ]; then
    cp /etc/apt/sources.list /etc/apt/sources.list.bak

    sed -i 's|http://archive.ubuntu.com|https://archive.ubuntu.com|g' /etc/apt/sources.list
    sed -i 's|http://security.ubuntu.com|https://security.ubuntu.com|g' /etc/apt/sources.list
fi

# Update packages
apt-get update -y

# Install Nginx
apt-get install -y nginx

# Configure reverse proxy
cat > /etc/nginx/sites-available/IMS_DevSecOps <<EOF
server {
    listen 80;
    server_name uat-nginx.local;

    location / {
        proxy_pass http://192.168.56.102:5173;
    }

    location /api/ {
        proxy_pass http://192.168.56.103:8000;
    }

    location /admin/ {
        proxy_pass http://192.168.56.103:8000;
    }

    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}EOF

# Enable site
rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/IMS_DevSecOps \
       /etc/nginx/sites-enabled/IMS_DevSecOps

# Test configuration
nginx -t

# Enable and restart nginx
systemctl enable nginx
systemctl restart nginx

echo "IMS_DevSecOps Nginx reverse proxy configured successfully."



