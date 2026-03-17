@echo off
REM Windows双击启动脚本
cd /d %~dp0
echo 🚀 启动市场扫描报告服务...
echo 📊 访问地址: http://localhost:8080
echo ⌨️  按 Ctrl+C 停止服务
echo.
python -m http.server 8080
pause
