# Dockerfile
FROM node:20

WORKDIR /app

# Salin semua file termasuk package.json
COPY . .

# Install dependensi (termasuk tar)
RUN npm install -g nodemon && npm install
RUN apt-get update && apt-get install -y zlib1g
CMD ["nodemon", "index.js"]
