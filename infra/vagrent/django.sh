#!/bin/bash

set -e

echo "Updating packages..."

apt-get update

apt-get install -y \
    git \
    python3 \
    python3-pip \
    python3-venv \
    python3-dev \
    build-essential \
    pkg-config \
    default-libmysqlclient-dev \
    mysql-client

echo "Cloning application..."

cd /home/vagrant

if [ ! -d "IMS_DevSecOps" ]; then
    git clone https://github.com/ltsali8220/IMS_DevSecOps.git
fi

cd /home/vagrant/IMS_DevSecOps/backend

echo "Creating virtual environment..."

python3 -m venv venv

source venv/bin/activate

echo "Installing Python dependencies..."

pip install --upgrade pip

pip install -r requirements.txt

pip install gunicorn

echo "Configuring environment..."

if [ ! -f ".env" ]; then
    cp .env.example .env || true
fi

echo "Running Django checks..."

python manage.py migrate

python manage.py collectstatic --noinput

python manage.py check

echo "Creating Gunicorn service..."

cat > /etc/systemd/system/ims_django.service <<EOF
[Unit]
Description=IMS DevSecOps Django Application
After=network.target

[Service]
User=vagrant
Group=vagrant

WorkingDirectory=/home/vagrant/IMS_DevSecOps/backend

Environment="PATH=/home/vagrant/IMS_DevSecOps/backend/venv/bin"

ExecStart=/home/vagrant/IMS_DevSecOps/backend/venv/bin/gunicorn \
    --workers 3 \
    --bind 0.0.0.0:8000 \
    config.wsgi:application

Restart=always

[Install]
WantedBy=multi-user.target
EOF

echo "Starting Django service..."

systemctl daemon-reload

systemctl enable ims_django

systemctl restart ims_django

systemctl status ims_django --no-pager

echo "IMS_DevSecOps Django server configured successfully."