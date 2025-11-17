#!/bin/bash
set -e

if [ $# -lt 2 ]; then
    echo "Usage: $0 <repo-name> <azure-remote-url>"
    echo ""
    echo "Example:"
    echo "  $0 my-project https://dev.azure.com/org/project/_git/my-project"
    exit 1
fi

REPO_NAME=$1
REMOTE_URL=$2
REPOS_DIR=${GIT_REPOS_PATH:-./repos}

# Create repos directory if it doesn't exist
mkdir -p "$REPOS_DIR"

# Create bare repository
REPO_PATH="$REPOS_DIR/${REPO_NAME}.git"

if [ -d "$REPO_PATH" ]; then
    echo "Error: Repository $REPO_NAME already exists"
    exit 1
fi

echo "Creating bare repository: $REPO_NAME"
git init --bare "$REPO_PATH"

echo "Adding Azure remote: $REMOTE_URL"
cd "$REPO_PATH"
git remote add origin "$REMOTE_URL"

echo ""
echo "Repository created successfully!"
echo "Path: $REPO_PATH"
echo "Remote: $REMOTE_URL"
echo ""
echo "To clone this repository locally:"
echo "  git clone ssh://git@localhost:2222/git/repos/${REPO_NAME}.git"
echo ""
echo "The repository will be automatically synced with Azure DevOps."
