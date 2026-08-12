FROM node:18-alpine

WORKDIR /app

# Install serve globally
RUN npm install -g serve

# Copy all frontend files
COPY . .

EXPOSE 3000

CMD ["serve", "-l", "3000", "-c", "serve.json"]
