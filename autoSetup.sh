#!/bin/bash

set -euo pipefail

FRONTEND_DIR="frontend"
BACKEND_DIR="backend"

echo "======================================"
echo "        Project Auto Setup"
echo "======================================"

check_requirements() {
    echo ""
    echo "Checking requirements..."

    command -v node >/dev/null 2>&1 || {
        echo "ERROR: Node.js is not installed."
        exit 1
    }

    command -v npm >/dev/null 2>&1 || {
        echo "ERROR: npm is not installed."
        exit 1
    }

    echo "Node.js: $(node --version)"
    echo "npm: $(npm --version)"
}

install_frontend() {
    echo ""
    echo "Installing frontend dependencies..."

    (
        cd "$FRONTEND_DIR"
        npm install
    )

    echo "Frontend: DONE"
}

install_backend() {
    echo ""
    echo "Installing backend dependencies..."

    (
        cd "$BACKEND_DIR"
        npm install
    )

    echo "Backend: DONE"
}

create_env() {
    echo ""
    echo "Creating $BACKEND_DIR/.env..."

    if [ -f "$BACKEND_DIR/.env" ]; then
        echo "$BACKEND_DIR/.env already exists. Skipping."
        return 0
    fi

    touch "$BACKEND_DIR/.env"

    echo "$BACKEND_DIR/.env: CREATED"
}

generate_prisma() {
    echo ""
    echo "Generating Prisma Client..."

    (
        cd "$BACKEND_DIR"
        npx prisma generate
    )

    echo "Prisma: DONE"
}

main() {
    check_requirements
    install_frontend
    install_backend
    create_env
    generate_prisma

    echo ""
    echo "======================================"
    echo "IMPORTANT:"
    echo "Please open backend/.env and add the required environment variables."
    echo "======================================"

    echo ""
    echo "======================================"
    echo "        Setup completed!"
    echo "======================================"
}

main