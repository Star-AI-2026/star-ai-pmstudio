# Star-AI Windows desktop release distribution

This public repository is the download and release distribution endpoint for Star-AI desktop installers.

## Public release assets

Keep application source code in its existing private repositories. Publish only signed/verified end-user installer binaries and their release notes here.

The smart Windows Setup in the private `star-ai-desktop` repository reads public GitHub Releases from this repository and selects the first matching setup asset:

- Main edition: `Star-AI-Setup-<version>[-Beta].exe` (existing release convention)
- Lite edition: `Star-AI-Lite-Setup-<version>[-Beta].exe`
- Lite+ edition: `Star-AI-Lite-Plus-Setup-<version>[-Beta].exe`

Lite and Lite+ releases must be published to this repository (not their private source repositories), otherwise public users and the smart installer cannot download them.

## Security and release checklist

- Do not publish source archives, source maps, environment files, API keys, signing credentials, or private build artifacts.
- Do not put a GitHub Personal Access Token in an installer or client application.
- Verify each installer on a clean Windows machine before publishing.
- Confirm the asset name matches the edition-specific pattern above.
- Publish the release only after its assets are uploaded and verified.
- Keep the existing main edition updater assets and release process working.

The public release feed is:
`https://api.github.com/repos/Star-AI-2026/star-ai-pmstudio/releases?per_page=20`
