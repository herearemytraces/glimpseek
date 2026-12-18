### Website and update channel · 0.12.1

The Windows app now checks for updates in the public glimpseek release repository. If an earlier installation cannot find this release, [download the installer](https://glimpseek.com/downloads/glimpseek-Setup.exe), exit glimpseek from the tray and run setup. Keep your existing library.

The Docker image contains compiled Python modules. Existing Compose installations keep their image address and library volumes.

**Windows 10 and 11, x64**

Free for personal, non-commercial use only. Read the [license](https://glimpseek.com/license.html) before installing or using glimpseek.

- Download **glimpseek-Setup.exe** to install for your Windows account. Open glimpseek from Start. Setup can download Microsoft Edge WebView2 if missing.
- For a portable copy, extract **glimpseek-Portable-x64.zip** to a writable folder and run **glimpseek.exe**. Keep the entire folder together. Both editions require .NET Framework 4.8 and WebView2. Python and the local search engine are included.
- These builds are unsigned. Windows may show an unknown publisher warning. Check the SHA-256 of your download against **SHA256SUMS.txt**.

Choose a library location, then select folders or drives to scan. The library stores previews, the index and originals moved into cases. **Exit glimpseek** from the tray before copying your library or disconnecting its drive. Back up the entire library, including **Cases**. Desktop uses its own library and does not migrate a Docker installation.

[Setup](https://glimpseek.com/#install) · [Cases](https://glimpseek.com/#cases) · [Docker instructions](https://glimpseek.com/#docker)
