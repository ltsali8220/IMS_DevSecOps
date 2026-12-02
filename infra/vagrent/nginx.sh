#!/bin/bash

apt-get update -y

apt-get install -y nginx

cat > /etc/nginx/sites-available/IMS_DevSecOps <<EOF
server {
    listen 80;
    server_name uat-nginx.local;

    location / {
        proxy_pass http://192.168.56.102:5173;

        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /api/ {
        proxy_pass http://192.168.56.103:8000;

        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /admin/ {
        proxy_pass http://192.168.56.103:8000;

        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

rm -f /etc/nginx/sites-enabled/default

ln -sf /etc/nginx/sites-available/IMS_DevSecOps \
       /etc/nginx/sites-enabled/IMS_DevSecOps

nginx -t

systemctl enable nginx
systemctl restart nginx

echo "IMS_DevSecOps Nginx reverse proxy configured successfully."
