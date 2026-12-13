# Học tiếng Anh cơ bản

Web app học tiếng Anh cho người Việt: 32 chủ điểm ngữ pháp, khoảng 230 câu giao tiếp và mẫu câu có giọng đọc, 9 trò chơi. Cài được ra màn hình chính điện thoại và dùng được khi offline.

## Cấu trúc

```
site/                 # toàn bộ website, deploy nguyên thư mục này
  index.html          # app (HTML + CSS + JS trong một file)
  sw.js               # service worker cho chế độ offline
  manifest.webmanifest
  icons/
scripts/check.py      # kiểm tra trước khi deploy
wrangler.toml         # cấu hình Cloudflare Workers
.github/workflows/deploy.yml
```

## Deploy tự động

Mỗi lần push lên nhánh `main`:

1. **Kiểm tra**: đủ file, manifest hợp lệ, JavaScript không lỗi cú pháp. Lỗi thì dừng, không deploy.
2. **GitHub Pages**: đẩy thư mục `site/` lên nhánh `gh-pages`, web có ở `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
3. **Cloudflare Workers** (tùy chọn): chỉ chạy khi đã cài khóa Cloudflare.

Pull request chỉ chạy bước kiểm tra.

### Bật GitHub Pages (một lần)

Settings → Pages → Build and deployment → Source: **Deploy from a branch**, Branch: **gh-pages** / **(root)** → Save.

### Bật Cloudflare (tùy chọn, một lần)

1. Cloudflare → My Profile → API Tokens → Create Token → mẫu **Edit Cloudflare Workers**.
2. Lấy Account ID ở trang Workers & Pages (cột bên phải).
3. GitHub repo → Settings → Secrets and variables → Actions → thêm:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. Chạy lại workflow (Actions → Kiểm tra và deploy → Run workflow). Web sẽ có ở `https://hoc-tieng-anh.<subdomain>.workers.dev`.

## Chạy thử trên máy

```
python3 -m http.server -d site 8080
```

Mở http://localhost:8080
