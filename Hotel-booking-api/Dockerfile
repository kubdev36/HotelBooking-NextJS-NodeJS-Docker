# Sử dụng Node.js image chính thức (phiên bản 18 LTS)
FROM node:18

# Thiết lập thư mục làm việc bên trong container
WORKDIR /usr/src/app

# Sao chép package.json và package-lock.json trước để tận dụng cache của Docker
COPY package*.json ./

# Cài đặt dependencies
RUN npm install

# Sao chép toàn bộ mã nguồn còn lại
COPY . .

# Mở port 3000 (Hãy đảm bảo ứng dụng của bạn listen ở port này hoặc sửa lại cho khớp)
EXPOSE 3000

# Lệnh khởi chạy ứng dụng
CMD ["npm", "start"]