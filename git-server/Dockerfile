FROM alpine:3.18

RUN apk add --no-cache \
    openssh \
    git \
    bash \
    shadow

# Create git user
RUN adduser -D -s /usr/bin/git-shell git && \
    passwd -u git && \
    mkdir -p /home/git/.ssh && \
    chmod 700 /home/git/.ssh && \
    chown -R git:git /home/git/.ssh

# Create git repositories directory
RUN mkdir -p /git/repos && \
    chown -R git:git /git/repos

# Configure SSH
RUN ssh-keygen -A && \
    mkdir -p /run/sshd

COPY sshd_config /etc/ssh/sshd_config
COPY entrypoint.sh /entrypoint.sh

RUN chmod +x /entrypoint.sh

EXPOSE 22

VOLUME ["/git/repos", "/home/git/.ssh"]

ENTRYPOINT ["/entrypoint.sh"]
