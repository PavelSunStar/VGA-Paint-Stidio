# VGA Paint Studio 1.0.0

Графическая мастерская для VGA_esp32s3. Перенос оригинальных редакторов VGA_Studio 3.26.0 в самостоятельный проект.

**[Открыть редактор в браузере](https://pavelsunstar.github.io/VGA-Paint-Stidio/)** · [Самодостаточный HTML](VGA_Studio.html) · [Руководство](docs/GRAPHICS.md) · [Rig Studio](docs/RIG.md)

## Инструменты

| Редактор | Назначение |
|---|---|
| Pixel Editor Pro + Layer Studio | Создание и редактирование изображений, пиксельная графика, слои, кисти, симметрия, выделение, PNG |
| Sprite Map | Разметка и нарезка атласов; pivot, trim, hitbox, hurtbox |
| Animation Pro | Покадровая анимация, группы, длительность, onion skin, зеркала |
| **Rig Studio** | Костная анимация 2D и 2.5D, IK, ракурсы 360°, Mesh, ключи, State Machine, запекание кадров |
| Palette Studio Pro | RGB332/RGB565/Indexed8, банки палитр, палитровые циклы, импорт/экспорт |
| Tile Map Pro + Animated Tiles | Тайлы, многослойные карты, кисти, автотайлы, коллизии, параллакс, анимация, Tiled |
| Scene Studio | Визуальная композиция и движущиеся декорации |
| FX Studio | Частицы и графические эффекты |
| Asset Manager | Каталог графических ресурсов, теги и папки |
| Build Studio / Оптимизация | C/C++ ресурсы, VGAP, подбор памяти, сжатие, Arduino/runtime |

## Как начать

Откройте веб-страницу (для GitHub Pages: Settings → Pages → Deploy from a branch → main / root) либо локальный `VGA_Studio.html`. Сервер и установка редактора не нужны. Импортируйте собственное изображение или создайте холст, выберите нужный формат, сохраните проект в `.vgaproject`, экспортируйте графику в `.h`, PNG, BIN или другие поддерживаемые форматы.

Чтобы перенести старые рабочие материалы, сохраните `.vgaproject` из VGA_Studio и откройте его здесь. Автосохранение новой программы использует отдельную базу IndexedDB. Исходный репозиторий не изменён.

## Три самостоятельных проекта

- [VGA-Paint-Stidio](https://github.com/PavelSunStar/VGA-Paint-Stidio) — создание графики и анимаций.
- [VGA-Game-Constructor](https://github.com/PavelSunStar/VGA-Game-Constructor) — игровая логика и сборка игр.
- [VGA-NES-Studio](https://github.com/PavelSunStar/VGA-NES-Studio) — исследования NES, ROM, анализ, учебник.

### Границы первой графической сборки

Графические редакторы перенесены из исходного [VGA_Studio](https://github.com/PavelSunStar/VGA-Paint-Stidio/tree/archive/vga-studio-3.26.0), а не реализованы заново. Встроенное ядро запуска NES удалено, входы в редакторы NES, звука, MIDI, Tracker и игровой логики скрыты и заблокированы. Общие структуры, валидаторы, совместимые данные старых проектов и экспортный runtime пока сохранены; старые `.vgaproject` могут содержать такие данные. Это не полностью независимое переписывание всех внутренних модулей.

Выгрузка исходного формата VGA сохранена: RGB332/RGB565 sprite container с little-endian offsets, Indexed8 с тегом 0x81 и сопутствующей RGB565-палитрой. Для Indexed8 и VGAP требуется соответствующий декодер. `.vgaproject` и проекты игрового конструктора не являются одним форматом; прямой адаптер между проектами — будущая задача.

## Проверки

`node tests/test_runtime.cjs` — проверка экспортного runtime, нативной сборки C/C++, запекания Rig и сериализации. В CI также запускаются браузерные регрессии Pixel, Layer, Animation, Palette, Tile, Scene, Asset Manager, Rig, RU/EN.

MIT · Автор [PavelSunStar](https://github.com/PavelSunStar). Исходное авторство сохранено.

## VGA Link 1.0

Единая экосистема Paint / Game / NES: файл `.vgalink.json`, локальная передача и обмен ресурсами. [Руководство](docs/VGA-LINK.md).

## Единая экосистема
[Состав трёх студий и архивы оригиналов](docs/CONSOLIDATION.md).

## Единая стратегия и roadmap

[Общая концепция, этапы E00–E15 и критерии готовности](docs/ECOSYSTEM-ROADMAP.md) · [Интерактивный учебник](https://pavelsunstar.github.io/VGA-NES-Studio/book.html) · [VGA Link](docs/VGA-LINK.md).

Цель: создавать оригинальные самостоятельные игры для ESP32-S3 с нуля или на основе разрешённого исследования, свободно редактировать миры, графику, персонажей, механику, музыку и звуки. Исходный ROM и эмулятор не нужны конечной игре.

## Учебный проект: Робот-исследователь

[Графический пакет .vgalink.json](examples/robot-explorer-graphics.vgalink.json) · [Руководство](examples/ROBOT-EXPLORER.md). Откройте через VGA Link и нарисуйте свою версию героя.
