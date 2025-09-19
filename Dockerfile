FROM node:20 AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install 
COPY . .
ENV VITE_API_URL="https://api.fastticket.am/v1"
ENV VITE_MEDIA_URL="https://api.fastticket.am/images"
ENV VITE_SEATS_IO_SECRET_KEY="6aa2a436-166d-4b93-a2e7-ad58a165cff4"
ENV VITE_SEATS_IO_PUBLIC_KEY="7067d9dd-1979-4029-b442-bac4637db021"
RUN yarn build

FROM nginx:alpine
WORKDIR /app
EXPOSE 80
COPY ./default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /app
CMD ["nginx", "-g", "daemon off;"]
