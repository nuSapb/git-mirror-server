#!/bin/bash
set -e

# Set up authorized keys if provided
if [ -f /home/git/.ssh/authorized_keys ]; then
    chown git:git /home/git/.ssh/authorized_keys
    chmod 600 /home/git/.ssh/authorized_keys
fi

# Ensure proper permissions on repos directory
chown -R git:git /git/repos
chmod 755 /git/repos

# Initialize any bare repositories if needed
for dir in /git/repos/*/; do
    if [ -d "$dir" ]; then
        chown -R git:git "$dir"
    fi
done

echo "Git SSH Server starting..."
exec /usr/sbin/sshd -D -e
