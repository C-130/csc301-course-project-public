# Stage 1: Build the application
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci


COPY . .
RUN npm run build


# Stage 2: Create the production image
FROM node:20-alpine
WORKDIR /app

# Install Pandoc and LaTeX for PDF generation
RUN apk add --no-cache pandoc texlive-xetex

COPY package*.json ./
RUN npm ci --production


COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/.env .env

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]