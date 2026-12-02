#!/bin/bash

sudo apt update

sudo apt install -y mysql-server

sudo systemctl enable mysql
sudo systemctl start mysql

sudo mysql -e "CREATE DATABASE IF NOT EXISTS crmdb;"

sudo mysql -e "CREATE USER IF NOT EXISTS 'crmuser'@'%' IDENTIFIED BY 'Password@123';"

sudo mysql -e "GRANT ALL PRIVILEGES ON crmdb.* TO 'crmuser'@'%';"

sudo mysql -e "FLUSH PRIVILEGES;"

echo "MySQL setup completed successfully."