FROM ghcr.io/foundry-rs/foundry:v1.11.0

USER root

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        bash \
        ca-certificates \
        curl \
        git \
        jq \
        xz-utils \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g pnpm \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . /app

RUN node scripts/fetch-sources.ts
RUN forge build
RUN cd /app/.forge-fhevm && forge soldeer install && forge build

ENTRYPOINT ["node", "scripts/start-local.ts"]
