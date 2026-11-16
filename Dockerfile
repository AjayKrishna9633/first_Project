FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app

# Install dependencies first so this layer is cached until package files change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node . .

USER node

# Overridable at runtime via PORT in the env file
ENV PORT=5000
EXPOSE 5000

CMD ["node", "app.js"]
