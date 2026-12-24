# Vocab Wrist — RemNote plugin 1.0.2

Vocab Wrist synchronizes vocabulary flashcards from the owner's English → Toeic → Study4 folder to a personal Telegram spaced-repetition bot. Documents whose titles contain `(done)` are excluded. The plugin uses the official RemNote Plugin SDK and requests read access limited to descendants of the selected folder ID in its manifest. It is unlisted and intended for personal use.

## Data privacy

This plugin sends user data to a third-party service: the user's configured AWS HTTPS endpoint. The JSON request contains the source folder identifier, flashcard IDs, document IDs and titles, English prompts, and answers (including translations and examples). The request uses an authentication key configured in Plugin Settings. The endpoint and key have empty defaults. No synchronization occurs until both are set. The AWS service stores flashcards and review progress and sends study notifications through the owner's Telegram bot. The plugin does not modify RemNote content or review history.

The plugin checks for changes every two minutes while RemNote is open, after its initial sync completes. A manual sync is available through the **Vocab Wrist: Đồng bộ ngay** command. The plugin uses the same folder ID that was specified in the submitted 1.0.1 manifest. No flashcard contents or credentials are included in this repository.

Version 1.0.2 is a resubmission of 1.0.1 with the same TypeScript source and build configuration, an updated manifest version and published source documentation.

## Build from source

Requirements: Node.js, npm, and Windows PowerShell.

```powershell
npm ci
npm run check
npm run build
```

The resulting `PluginZip.zip` contains the manifest, HTML entrypoint, bundled `index.js` and `index-sandbox.js`, and this README. Upload the ZIP in RemNote under Settings → Plugins → Build → Upload plugin. The TypeScript source is `remnote/index.ts`. Package versions are pinned in `package-lock.json`.

## Configuration

Open Settings → Plugins → Vocab Wrist. Enter your own AWS endpoint and synchronization key. The command **Vocab Wrist: Đồng bộ ngay** triggers a sync immediately.

The hosted Telegram bot is a separate private service. This repository contains the complete source and build configuration for the RemNote plugin submitted for review.
