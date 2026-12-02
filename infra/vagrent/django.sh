#!/bin/bash

set -e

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

cd /home/vagrant

if [ ! -d "IMS_DevSecOps" ]; then
    git clone https://github.com/ltsali8220/IMS_DevSecOps.git
fi

cd IMS_DevSecOps/backend

python3 -m venv venv

source venv/bin/activate

pip install --upgrade pip

pip install -r requirements.txt

# Create env file if required
if [ ! -f .env ]; then
    cp .env.example .env || true
fi

python manage.py migrate

python manage.py collectstatic --noinput

python manage.py check