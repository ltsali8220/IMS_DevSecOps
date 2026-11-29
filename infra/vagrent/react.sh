#!/bin/bash

sudo apt update

sudo apt install -y \
    git \
    curl

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -

sudo apt install -y nodejs