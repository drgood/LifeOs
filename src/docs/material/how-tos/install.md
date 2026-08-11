# Installation

## Web Application

The simplest way to use LifeOS is by using the [web
application](https://get-thriving.com/).If this is the first time you're
visiting you'll be prompted to create an account.

By using the web application you will be running in[global hosted
mode](../concepts/hosting-options.md). You can access the web app in self hosted
mode too.

## Desktop App, Mobile Apps, PWA

You can download the desktop app, mobile apps, or install a PWA for desktop
(MacOS) andmobile (iOS and Android) too.

## MacOS Dmg Local

For MacOS, a simple way of installing the LifeOS CLI is via a `dmg` archive
publishedtogether with a release. You can check them[in the release
page](https://github.com/drgood/LifeOs/releases).

![Releases](../assets/install-release.png)

You can then download and install it into your `Applications` folder by dragging
and dropping itlike any other application.

Invoking this is a bit tricky however:

```bash
mkdir my-lifeos-work-dir # A dir where you manage local LifeOS data.
cd my-lifeos-work-dir
/Applications/LifeOS.app/Contents/MacOS/lifeos init --help
```

You can of course add an alias to your shell about it.

By using this approach you will be running in [local
mode](../concepts/hosting-options.md).

## Self-Hosting

If you want to run LifeOS in self hosted mode, check out the [self hosting
guide](self-hosting.md).
