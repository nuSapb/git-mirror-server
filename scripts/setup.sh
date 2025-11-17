#!/bin/bash
set -e

echo "Git Mirror Server Setup Script"
echo "==============================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "Error: Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "Please edit .env file with your configuration before starting."
fi

# Create SSH key for client access if not exists
if [ ! -f ./keys/id_rsa ]; then
    echo "Generating SSH key pair for Git access..."
    mkdir -p ./keys
    ssh-keygen -t rsa -b 4096 -f ./keys/id_rsa -N "" -C "git-mirror-client"
    echo "SSH key pair generated in ./keys/"
fi

# Setup authorized_keys
echo "Setting up authorized keys..."
mkdir -p ./git-server/keys
if [ -f ./keys/id_rsa.pub ]; then
    cp ./keys/id_rsa.pub ./git-server/keys/authorized_keys
    echo "Added client public key to authorized_keys"
fi

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your Azure DevOps configuration"
echo "2. Run 'docker-compose build' to build the containers"
echo "3. Run 'docker-compose up -d' to start the services"
echo "4. Access the UI at http://localhost:3000"
echo "5. Clone repositories via: git clone ssh://git@localhost:2222/git/repos/<repo-name>.git"
echo ""
