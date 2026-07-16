# Whatserino

Whatserino is a desktop Communication Operations Workspace built with Electron. It manages multiple isolated WhatsApp Chrome profiles from a polished, premium UI.

## Development

Install dependencies:

```bash
npm install
```

Start the app in development:

```bash
npm start
```

## Build installer

This project uses `electron-builder` to generate a Windows installer.

```bash
npm run dist
```

The installer will be created in the `dist/` directory, for example:

- `dist/Whatserino Setup 1.0.0.exe`

## Notes

- The Electron app is packaged using the `build` section in `package.json`.
- `electron-builder` will create both the unpacked app and the NSIS installer.
- To add a custom icon, place `.ico` and `.icns` assets in an `assets/` folder and update the `build.icon` path.

## Packaging configuration

Current `package.json` settings:

- `appId`: `com.whatserino.app`
- `productName`: `Whatserino`
- `win.target`: `nsis`
- `nsis.oneClick`: `false`
- `nsis.perMachine`: `false`
- `nsis.allowElevation`: `true`
- `nsis.allowToChangeInstallationDirectory`: `true`

## Troubleshooting

If the build fails because of missing native modules, run:

```bash
npm rebuild
```

For packaging with a custom icon, update `package.json` and add `assets/icon.ico`.
