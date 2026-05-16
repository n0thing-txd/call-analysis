# Docker 服务器部署流程

目标服务器：

```text
210.73.27.132
```

默认部署端口：

```text
http://210.73.27.132
```

本项目已包含：

- `Dockerfile`
- `compose.yaml`
- `.dockerignore`
- `.env.production.example`

## 1. 本地构建前检查

在本地项目目录执行：

```bash
npm install
npm run typecheck
npm run build
```

## 2. 登录服务器

```bash
ssh root@210.73.27.132
```

如果不是 root 用户：

```bash
ssh your_user@210.73.27.132
```

后续命令需要 `sudo`。

## 3. 安装 Docker 和 Compose 插件

以下命令适用于 Ubuntu 22.04/24.04 等系统：

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

验证：

```bash
sudo systemctl status docker
sudo docker run hello-world
docker compose version
```

可选：让当前用户免 sudo 使用 Docker：

```bash
sudo usermod -aG docker $USER
newgrp docker
```

## 4. 上传项目代码

推荐使用 Git：

```bash
sudo mkdir -p /opt/call-analysis-demo
sudo chown -R $USER:$USER /opt/call-analysis-demo
cd /opt/call-analysis-demo
git clone <你的仓库地址> .
```

如果暂时没有 Git 仓库，可以从本地上传：

```bash
scp -r D:/workspace/ch_agent root@210.73.27.132:/opt/call-analysis-demo
```

Windows PowerShell 中也可以使用：

```powershell
scp -r D:\workspace\ch_agent root@210.73.27.132:/opt/call-analysis-demo
```

## 5. 配置生产环境变量

进入服务器项目目录：

```bash
cd /opt/call-analysis-demo
cp .env.production.example .env.production
nano .env.production
```

填写：

```env
DASHSCOPE_API_KEY=你的DashScope API Key
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_MODEL=qwen3-max

DISTILL_API_KEY=
DISTILL_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DISTILL_MODEL=qwen-plus
```

说明：

- `DASHSCOPE_API_KEY` 只在容器服务端读取，不会暴露给浏览器。
- `DISTILL_API_KEY` 可以为空，系统会复用 `DASHSCOPE_API_KEY`。

## 6. 构建并启动容器

```bash
cd /opt/call-analysis-demo
docker compose up -d --build
```

查看状态：

```bash
docker compose ps
docker compose logs -f
```

访问：

```text
http://210.73.27.132
```

## 7. 防火墙和云安全组

如果服务器使用 `ufw`：

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw reload
sudo ufw status
```

如果是云服务器，还需要在云厂商安全组中放行：

- TCP 22：SSH
- TCP 80：Web 访问

## 8. 常用运维命令

查看容器：

```bash
docker compose ps
```

看日志：

```bash
docker compose logs -f call-analysis-demo
```

重启：

```bash
docker compose restart
```

停止：

```bash
docker compose down
```

更新代码后重新部署：

```bash
cd /opt/call-analysis-demo
git pull
docker compose up -d --build
```

检查健康状态：

```bash
docker inspect --format='{{json .State.Health}}' call-analysis-demo
```

进入容器：

```bash
docker exec -it call-analysis-demo sh
```

## 9. 端口冲突处理

当前 `compose.yaml` 映射：

```yaml
ports:
  - "80:3000"
```

如果服务器 80 端口已被占用，可改成：

```yaml
ports:
  - "3000:3000"
```

然后访问：

```text
http://210.73.27.132:3000
```

## 10. 简单回滚

如果新版本有问题：

```bash
git log --oneline
git checkout <上一个可用commit>
docker compose up -d --build
```

如果没有 Git，需要保留上一版目录，例如：

```bash
/opt/call-analysis-demo-v1
/opt/call-analysis-demo-v2
```

通过切换目录重新 `docker compose up -d --build` 回滚。

## 11. 可选：域名和 HTTPS

如果后续有域名，例如：

```text
call.example.com
```

建议使用 Nginx 或 Caddy 做反向代理，并配置 HTTPS。只有 IP 地址时，浏览器可信 HTTPS 证书通常不好签发，建议先用 HTTP 完成内网或测试部署。
