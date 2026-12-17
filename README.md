# 晴空远征 · Sky Expedition

V0.23 · 晴空遗迹。高位俯视的单人 3D 生存游戏。直接打开 `index.html`，所有资源内嵌，无需安装依赖。也可以运行 `python3 -m http.server 8080` 后访问 http://localhost:8080。

手机在战场空白处按下并滑动移动，剑刃风暴默认自动释放，冷却完成且范围内有能打到的敌人时发动。点技能旁的「自动」切到「手动」。暂停菜单也可切换，浏览器允许时自动保存选择。桌面使用 WASD 或方向键移动，空格发动技能。暂停可选俯角、检查本局数值或打开角色图鉴。

Mac 上支持中文输入法下的 WASD、方向键和鼠标拖动。3D 绘制失败时自动转为 2D。如需跳过 WebGL，可在地址后加 `?render=2d`。

支持 WebGL 2 的浏览器可用新版角色、场景和图鉴。其他设备使用 2D 兼容画面，战士、三种哥布林及首领使用新版模型预渲染的动画帧。平衡参数集中在 DEFAULT_CONFIG 中。

- [游戏规则](docs/design.md)
- [美术说明](docs/art-direction.md)
- [版本记录](docs/changelog.md)
- [战士建模与动作导出脚本](forge.py) 在空目录用 Blender 4.3 执行 `blender -b -t 4 --python forge.py`，生成 .blend、动作、图集和网格。游戏中已包含导出数据，不依赖 Blender。
