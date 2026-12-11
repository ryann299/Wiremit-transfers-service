FROM node:24-alpine
WORKDIR /app
COPY package.json *.js *.html *.css *.sql ./
RUN mkdir -p /app/data && chown node:node /app/data
USER node
ENV HOST=0.0.0.0
EXPOSE 3000
CMD ["node", "server.js"]
