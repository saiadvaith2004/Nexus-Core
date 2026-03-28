FROM nginx:alpine
COPY nginx.conf /etc/nginx/nginx.conf
# We can copy a dummy UI or wait for real UI build
RUN mkdir -p /usr/share/nginx/html
RUN echo "<h1>System Gateway - Please run the UI separately or build and mount here.</h1>" > /usr/share/nginx/html/index.html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
